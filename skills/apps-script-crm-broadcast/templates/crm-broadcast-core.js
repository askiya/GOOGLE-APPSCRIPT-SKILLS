/**
 * CRM Contact Normalization (3-Point ID Phone), Fonnte /validate,
 * Token Masking, and Lease-Cache Non-Blocking Broadcast Worker
 * untuk Google Apps Script.
 *
 * Prasyarat Script Properties:
 *   - FONNTE_TOKEN : Token API Fonnte (RAHASIA — jangan taruh di kode/sheet!)
 */

function hpCleanDigits_(raw) {
  return String(raw || '').replace(/\D/g, '');
}

/** Format simpan ramah manusia: 08... */
function hp08_(raw) {
  let d = hpCleanDigits_(raw);
  if (!d) return '';
  if (d.indexOf('62') === 0) d = '0' + d.slice(2);
  else if (d.indexOf('8') === 0) d = '0' + d;
  return d;
}

/** Format kirim gateway WA: 628... */
function hp62_(raw) {
  const local = hp08_(raw);
  if (!local || local.indexOf('08') !== 0) return '';
  return '62' + local.slice(1);
}

function hpValid_(raw) {
  const d = hp62_(raw);
  return d.length >= 11 && d.length <= 15;
}

/** Samarkan token rahasia untuk tampilan UI Admin (tidak pernah kirim token mentah). */
function maskSecretToken_(token) {
  const s = String(token || '');
  if (!s) return '';
  return s.length <= 8 ? '••••••' : s.slice(0, 4) + '••••••' + s.slice(-3);
}

/**
 * Validasi maksimal 50 nomor sekaligus via Fonnte /validate.
 * @param {string[]} daftarNomor
 * @returns {{ registered: string[], notRegistered: string[] }}
 */
function fonnteValidateBatch_(daftarNomor) {
  const token = PropertiesService.getScriptProperties().getProperty('FONNTE_TOKEN');
  if (!token) throw new Error('FONNTE_TOKEN belum diatur di Script Properties.');

  const batch = (daftarNomor || [])
    .map(hp62_)
    .filter(Boolean)
    .slice(0, 50);
  if (!batch.length) return { registered: [], notRegistered: [] };

  const res = UrlFetchApp.fetch('https://api.fonnte.com/validate', {
    method: 'post',
    headers: { Authorization: token },
    payload: { target: batch.join(','), countryCode: '62' },
    muteHttpExceptions: true,
  });

  if (res.getResponseCode() < 200 || res.getResponseCode() >= 300) {
    throw new Error('Fonnte validate gagal (HTTP ' + res.getResponseCode() + ').');
  }
  const json = JSON.parse(res.getContentText() || '{}');
  return {
    registered: Array.isArray(json.registered) ? json.registered : [],
    notRegistered: Array.isArray(json.not_registered) ? json.not_registered : [],
  };
}

/**
 * Kirim batch pesan WhatsApp via Fonnte dengan jeda acak anti-banned ('3-8').
 * Panggil dari trigger waktu di LUAR LockService (pakai Lease Cache!).
 */
function fonnteSendBatch_(items, delayRange) {
  const token = PropertiesService.getScriptProperties().getProperty('FONNTE_TOKEN');
  if (!token) throw new Error('FONNTE_TOKEN belum diatur di Script Properties.');
  if (!items || !items.length) return { ok: true, sent: 0 };

  const dataPayload = items.map(function (it) {
    return {
      target: hp62_(it.tujuan),
      message: String(it.pesan || ''),
      delay: String(delayRange || '3-8'),
    };
  }).filter(function (x) { return Boolean(x.target); });

  if (!dataPayload.length) return { ok: true, sent: 0 };

  const res = UrlFetchApp.fetch('https://api.fonnte.com/send', {
    method: 'post',
    headers: { Authorization: token },
    payload: { data: JSON.stringify(dataPayload) },
    muteHttpExceptions: true,
  });

  return {
    ok: res.getResponseCode() >= 200 && res.getResponseCode() < 300,
    status: res.getResponseCode(),
    body: res.getContentText().slice(0, 300),
    sent: dataPayload.length,
  };
}

/**
 * Ambil lease cache agar 2 trigger antrean tidak bertabrakan tanpa memegang LockService lama.
 */
function acquireNotifLease_(ttlSec) {
  const cache = CacheService.getScriptCache();
  const key = 'notif_worker_lease';
  if (cache.get(key)) return null;
  const leaseId = Utilities.getUuid();
  cache.put(key, leaseId, Math.max(30, Number(ttlSec || 120)));
  return cache.get(key) === leaseId ? leaseId : null;
}

function releaseNotifLease_(leaseId) {
  if (!leaseId) return;
  const cache = CacheService.getScriptCache();
  if (cache.get('notif_worker_lease') === leaseId) {
    cache.remove('notif_worker_lease');
  }
}
