# Notification recipes for Apps Script

Keep secrets in Script Properties: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`,
`WA_API_KEY`. Test with your own email/chat first.

## 1. Outbox: enqueue once

```js
function enqueue_(key, channel, to, template, payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActive().getSheetByName('Outbox');
    const keys = sheet.getRange(2, 1, Math.max(sheet.getLastRow() - 1, 1), 1).getValues().flat();
    if (keys.includes(key)) return false; // already queued: idempotent
    sheet.appendRow([key, channel, to, template, JSON.stringify(payload), 'PENDING', 0, new Date(), '', '']);
    return true;
  } finally {
    lock.releaseLock();
  }
}
```

For large outboxes, keep recent keys in `CacheService` or an index sheet
instead of reading the whole column.

## 2. Sender job (time-driven trigger, every 5–10 minutes)

```js
const MAX_PER_RUN = 50, MAX_ATTEMPTS = 5;

function sendOutbox() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return; // another run is active
  try {
    const sheet = SpreadsheetApp.getActive().getSheetByName('Outbox');
    const rows = sheet.getDataRange().getValues();
    let sent = 0;
    for (let i = 1; i < rows.length && sent < MAX_PER_RUN; i++) {
      const [key, channel, to, template, payload, status, attempts, nextAt] = rows[i];
      if (!['PENDING', 'RETRY'].includes(status) || new Date(nextAt) > new Date()) continue;
      try {
        SENDERS[channel](to, render_(template, JSON.parse(payload)));
        sheet.getRange(i + 1, 6, 1, 5).setValues([['SENT', attempts + 1, nextAt, new Date(), '']]);
        sent++;
      } catch (e) {
        const n = attempts + 1, wait = Math.min(60, 2 ** n) * 60 * 1000; // backoff in minutes
        sheet.getRange(i + 1, 6, 1, 5).setValues([[n >= MAX_ATTEMPTS ? 'FAILED' : 'RETRY', n, new Date(Date.now() + wait), '', String(e.message).slice(0, 200)]]);
      }
    }
  } finally {
    lock.releaseLock();
  }
}

const SENDERS = { email: sendEmail_, telegram: sendTelegram_, whatsapp: sendWhatsApp_ };
```

## 3. Templates with escaping

```js
const TEMPLATES = {
  absen_alpa: {
    subject: 'Info kehadiran {{nama}}',
    text: 'Assalamualaikum. {{nama}} tercatat tidak hadir pada {{tanggal}}.',
  },
};

function render_(id, data) {
  const t = TEMPLATES[id];
  if (!t) throw new Error('Template tidak dikenal: ' + id);
  const fill = (s, esc) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => esc(String(data[k] ?? '')));
  return { subject: t.subject && fill(t.subject, (v) => v), text: fill(t.text, (v) => v), html: fill(t.text, escapeHtml_) };
}

function escapeHtml_(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
```

## 4. Email

```js
function sendEmail_(to, msg) {
  if (MailApp.getRemainingDailyQuota() < 1) throw new Error('QUOTA_EXHAUSTED');
  MailApp.sendEmail({ to, subject: msg.subject || 'Notifikasi', body: msg.text, htmlBody: msg.html, name: 'Nama Aplikasi' });
}
```

## 5. Telegram: send

```js
function sendTelegram_(chatId, msg) {
  const token = PropertiesService.getScriptProperties().getProperty('TELEGRAM_BOT_TOKEN');
  const res = UrlFetchApp.fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ chat_id: chatId, text: msg.html, parse_mode: 'HTML' }),
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) throw new Error('TELEGRAM_' + res.getResponseCode()); // never log the URL: it contains the token
}
```

## 6. Telegram: receive (two-way bot)

Set the webhook once from the editor, with your own secret in the URL:

```js
function setTelegramWebhook() {
  const p = PropertiesService.getScriptProperties();
  const url = ScriptApp.getService().getUrl() + '?s=' + encodeURIComponent(p.getProperty('TELEGRAM_WEBHOOK_SECRET'));
  const res = UrlFetchApp.fetch(`https://api.telegram.org/bot${p.getProperty('TELEGRAM_BOT_TOKEN')}/setWebhook`, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify({ url }), muteHttpExceptions: true,
  });
  Logger.log(res.getResponseCode()); // then check getWebhookInfo for last_error_message
}

function doPost(e) {
  const p = PropertiesService.getScriptProperties();
  if (!e || !e.parameter || e.parameter.s !== p.getProperty('TELEGRAM_WEBHOOK_SECRET')) return ok_();
  let update;
  try { update = JSON.parse(e.postData.contents); } catch (err) { return ok_(); }
  const cache = CacheService.getScriptCache();
  if (cache.get('tg:' + update.update_id)) return ok_(); // Telegram retries: handle once
  cache.put('tg:' + update.update_id, '1', 6 * 60 * 60);
  const msg = update.message;
  if (msg && typeof msg.text === 'string') handleCommand_(msg.chat.id, msg.text.slice(0, 500)); // keep it fast; queue slow work
  return ok_();
}

const ok_ = () => ContentService.createTextOutput('ok');
```

Deploy the web app with access that Telegram can reach ("Anyone"), so the
secret parameter and the command handler are the only protection: authorize
each command by the chat id stored for that user.

## 7. WhatsApp adapter

```js
// One adapter per provider; the rest of the app only calls sendWhatsApp_.
function sendWhatsApp_(phone, msg) {
  const to = normalizePhone_(phone); // 08xx → 628xx
  const key = PropertiesService.getScriptProperties().getProperty('WA_API_KEY');
  // Fill in the provider's documented endpoint and payload here.
  throw new Error('WHATSAPP_PROVIDER_NOT_CONFIGURED');
}

function normalizePhone_(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  const n = digits.startsWith('0') ? '62' + digits.slice(1) : digits;
  if (!/^62\d{8,13}$/.test(n)) throw new Error('INVALID_PHONE');
  return n;
}
```

Use the provider's documentation for the real endpoint. On the official
WhatsApp Business Platform, messages you start must use approved templates.

## 8. Operations checklist

- Trigger for `sendOutbox` exists exactly once.
- Opt-in recorded per recipient; unsubscribe/stop command removes them.
- Quiet hours respected for bulk reminders.
- Failed rows reviewed daily; tokens rotated if leaked.
