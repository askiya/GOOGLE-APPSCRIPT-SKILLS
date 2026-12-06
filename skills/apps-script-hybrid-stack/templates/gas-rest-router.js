/**
 * GAS Pure REST API Router (ContentService)
 * Template Backend untuk Combo 1–6 (Decoupled Frontend + GAS + Sheets/Supabase/Firestore/Turso/Neon)
 *
 * Prasyarat Script Properties (Setelan Proyek -> Properti Skrip):
 *   - SESSION_SECRET        : string acak >= 32 karakter (jalankan setupHybridProperties() sekali)
 *   - SPREADSHEET_ID        : ID Spreadsheet (jika memakai Sheets)
 *   - PROXY_SECRET          : opsional, harus sama dengan API_SECRET di Cloudflare Worker / BFF
 *   - REQUIRE_PROXY_SECRET  : 'true' jika ingin memblokir akses langsung ke URL /exec
 */

var _PROP_MEMO = null;

function getProp_(key, fallback) {
  if (!_PROP_MEMO) {
    _PROP_MEMO = PropertiesService.getScriptProperties().getProperties();
  }
  return Object.prototype.hasOwnProperty.call(_PROP_MEMO, key)
    ? _PROP_MEMO[key]
    : (fallback !== undefined ? fallback : '');
}

/**
 * Jalankan sekali dari editor Apps Script untuk menyiapkan SESSION_SECRET secara aman.
 */
function setupHybridProperties() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SESSION_SECRET')) {
    const raw = Utilities.getUuid() + ':' + Date.now() + ':' + Utilities.getUuid();
    const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw);
    const secret = Utilities.base64EncodeWebSafe(digest);
    props.setProperty('SESSION_SECRET', secret);
  }
  Logger.log('Hybrid properties siap. Pastikan SPREADSHEET_ID / kredensial DB sudah diisi di Script Properties.');
}

// ─── HTTP Entry Points ──────────────────────────────────────────

function doGet(e) {
  const requestId = Utilities.getUuid();
  try {
    verifyProxySecret_(e);
    const params = (e && e.parameter) || {};
    const action = String(params.action || 'health').trim();
    const data = routeGet_(action, params);
    return jsonOk_(data, requestId);
  } catch (error) {
    return jsonError_(error, requestId);
  }
}

function doPost(e) {
  const requestId = Utilities.getUuid();
  try {
    verifyProxySecret_(e);
    const body = parseJsonBody_(e);
    const action = String(body.action || '').trim();
    if (!action) throw makeAppError_('INVALID_ACTION', 'Field action wajib diisi.');

    const payload = body.payload || {};
    const token = String(body._token || body.token || '').trim();
    const data = routePost_(action, payload, token);
    return jsonOk_(data, requestId);
  } catch (error) {
    return jsonError_(error, requestId);
  }
}

// ─── Action Routers (Sambungkan ke Domain Service & Adapter DB) ──

function routeGet_(action, params) {
  switch (action) {
    case 'health':
      return { status: 'ok', timestamp: new Date().toISOString() };
    case 'produk.list':
      return listProdukCached_(params);
    default:
      throw makeAppError_('NOT_FOUND', 'Action GET tidak dikenal: ' + action);
  }
}

function routePost_(action, payload, token) {
  switch (action) {
    case 'produk.create': {
      const actor = requireActor_(token, ['admin']);
      return createProdukDomain_(payload, actor);
    }
    default:
      throw makeAppError_('NOT_FOUND', 'Action POST tidak dikenal: ' + action);
  }
}

// ─── Contoh Domain Seam (Tukar Sheets <-> Supabase / Firestore / Turso) ──

function listProdukCached_(params) {
  const cache = CacheService.getScriptCache();
  const cacheKey = 'produk_list_v1';
  const hit = cache.get(cacheKey);
  if (hit && String(params.nocache || '') !== '1') {
    return JSON.parse(hit);
  }
  // Ganti pemanggilan repository ini saat migrasi ke Supabase/Firestore/Turso:
  const rows = repoListProduk_();
  cache.put(cacheKey, JSON.stringify(rows), 120);
  return rows;
}

function createProdukDomain_(payload, actor) {
  const nama = String(payload.nama || '').trim();
  const harga = Number(payload.harga);
  if (!nama || !isFinite(harga) || harga < 0) {
    throw makeAppError_('INVALID_INPUT', 'Nama produk dan harga (>= 0) wajib valid.');
  }
  const item = {
    id: 'PRD-' + Utilities.getUuid().slice(0, 8).toUpperCase(),
    nama: nama,
    harga: Math.round(harga),
    stok: Math.max(0, Math.round(Number(payload.stok || 0))),
    createdBy: actor.sub,
    updatedAt: new Date().toISOString(),
  };
  const saved = repoSaveProduk_(item);
  CacheService.getScriptCache().remove('produk_list_v1');
  return saved;
}

/**
 * Contoh repository default (Google Sheets).
 * Untuk Combo 2 (Supabase), ganti isi fungsi ini ke supabaseSelect / supabaseInsert.
 * Untuk Combo 3 (Firestore), ganti ke firestoreListDocuments / firestoreSetDocument.
 */
function repoListProduk_() {
  const ssId = getProp_('SPREADSHEET_ID');
  if (!ssId) return [];
  const sheet = SpreadsheetApp.openById(ssId).getSheetByName('Produk');
  if (!sheet || sheet.getLastRow() < 2) return [];
  const values = sheet.getDataRange().getValues();
  const headers = values[0].map(function (h) { return String(h).trim(); });
  return values.slice(1).map(function (row) {
    const obj = {};
    headers.forEach(function (h, i) { obj[h] = row[i]; });
    return obj;
  });
}

function repoSaveProduk_(item) {
  const ssId = getProp_('SPREADSHEET_ID');
  if (!ssId) throw makeAppError_('CONFIG_ERROR', 'SPREADSHEET_ID belum diatur di Script Properties.');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.openById(ssId).getSheetByName('Produk');
    if (!sheet) throw makeAppError_('CONFIG_ERROR', 'Sheet Produk tidak ditemukan.');
    sheet.appendRow([item.id, item.nama, item.harga, item.stok, 'AKTIF', item.updatedAt]);
    return item;
  } finally {
    lock.releaseLock();
  }
}

// ─── Security & Response Helpers ────────────────────────────────

function verifyProxySecret_(e) {
  if (getProp_('REQUIRE_PROXY_SECRET') !== 'true') return;
  const expected = getProp_('PROXY_SECRET');
  const actual = String((e && e.parameter && e.parameter._proxySecret) || '');
  if (!expected || !constantTimeEqual_(actual, expected)) {
    throw makeAppError_('FORBIDDEN', 'Akses langsung ditolak; gunakan endpoint resmi.');
  }
}

function requireActor_(token, allowedRoles) {
  // Sesuaikan dengan apps-script-auth (verifikasi HMAC-SHA256 stateless token atau CacheService).
  if (!token) throw makeAppError_('UNAUTHORIZED', 'Token sesi diperlukan.');
  const raw = CacheService.getScriptCache().get('sess_' + token);
  if (!raw) throw makeAppError_('UNAUTHORIZED', 'Sesi tidak valid atau sudah berakhir.');
  const actor = JSON.parse(raw);
  if (allowedRoles && allowedRoles.length && allowedRoles.indexOf(actor.role) === -1) {
    throw makeAppError_('FORBIDDEN', 'Peran Anda tidak diizinkan untuk aksi ini.');
  }
  return actor;
}

function parseJsonBody_(e) {
  const raw = e && e.postData && e.postData.contents;
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw makeAppError_('INVALID_JSON', 'Body request bukan JSON yang valid.');
  }
}

function constantTimeEqual_(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function makeAppError_(code, message) {
  const err = new Error(message);
  err.appCode = code;
  return err;
}

function jsonOk_(data, requestId) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, data: data, error: null, meta: { requestId: requestId } }))
    .setMimeType(ContentService.MimeType.JSON);
}

function jsonError_(error, requestId) {
  const code = (error && error.appCode) || 'INTERNAL_ERROR';
  const message = (error && error.appCode && error.message)
    ? error.message
    : 'Terjadi kesalahan server. Coba lagi beberapa saat.';
  console.error(JSON.stringify({ requestId: requestId, code: code, detail: String(error && error.message || error) }));
  return ContentService
    .createTextOutput(JSON.stringify({ ok: false, data: null, error: { code: code, message: message }, meta: { requestId: requestId } }))
    .setMimeType(ContentService.MimeType.JSON);
}
