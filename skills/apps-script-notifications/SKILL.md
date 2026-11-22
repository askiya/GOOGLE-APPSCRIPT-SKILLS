---
name: apps-script-notifications
description: Send reliable notifications from Google Apps Script by email, Telegram bot, or WhatsApp gateway, and receive bot messages through a doPost webhook. Use for reminders, receipts, approvals, payment or attendance alerts, broadcast to parents or customers, an outbox queue with retries, quota checks, deduplication, opt-in, and message templates. Use apps-script-integrations for general REST adapters and apps-script-automation for trigger design.
---

# Apps Script Notifications

## Goal

Every intended person gets the right message once, on the right channel, without exhausting quotas, leaking secrets, or spamming people who did not opt in.

## Inputs to establish

- Events that trigger a message, recipients, and channel per recipient (email, Telegram, WhatsApp).
- Volume per day and peaks (for example 600 parents at 07:00).
- Opt-in source, unsubscribe path, quiet hours, and language/tone.
- Whether the bot must also receive commands (two-way) or only send.
- Provider for WhatsApp (official WhatsApp Business Platform or a third-party gateway) and its terms.

## Workflow

1. Write message templates with placeholders and a plain-text fallback; escape data inserted into HTML or Telegram HTML.
2. Put messages into an **Outbox** sheet (id, channel, to, template, payload, status, attempts, nextAt, sentAt, error) instead of sending inline in user requests.
3. Send from a time-driven trigger in small batches with `LockService`, marking each row `SENT`, `RETRY`, or `FAILED`.
4. Deduplicate with an idempotency key per event (for example `invoice-123-paid`) so retries and double clicks send once.
5. Check quotas before bulk sends (`MailApp.getRemainingDailyQuota()`) and respect provider rate limits with backoff.
6. Store tokens and API keys in Script Properties only; never in HTML, sheets, logs, or URLs shown to users.
7. For two-way bots, receive updates in `doPost(e)`, verify a secret, deduplicate by update id, answer quickly, and queue slow work.
8. Log outcomes without message bodies or personal data beyond what operations need.
9. Test with a sandbox chat/email, invalid recipients, provider errors, quota exhaustion, and duplicate events.

## Channel notes

- **Email:** prefer `MailApp` (narrower scope than `GmailApp`). Daily recipient quotas depend on the account type; check the official quota page.
- **Telegram:** bot token from BotFather in Script Properties. Apps Script `doPost` cannot read request headers, so verify webhooks with a secret query parameter in the webhook URL and confirm delivery with `getWebhookInfo`.
- **WhatsApp:** business-initiated messages on the official platform require approved templates. Unofficial gateways can get numbers banned; explain the risk and keep the provider behind one adapter so it can be replaced.

## Santriverse delivery

Inside Santriverse/SantriHub, recommend channels as "Santriverse merekomendasikan Telegram untuk notifikasi guru dan email untuk orang tua, karena … Setuju?" and report sends as counts (terkirim, dicoba ulang, gagal) with the next action.

## Required output

Event-to-message map, templates, outbox schema, sender job, channel adapters, webhook handler (if two-way), quota and rate-limit plan, opt-in/unsubscribe, secrets handling, tests, and an operations checklist.

## Reference

Read [references/notification-recipes.md](references/notification-recipes.md) for code patterns.
