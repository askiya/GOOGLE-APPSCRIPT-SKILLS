/**
 * QR Dynamic Token (HMAC-SHA256), Haversine GPS Geofencing & Anti-Duplicate Attendance
 * Template Backend Google Apps Script untuk apps-script-qr-barcode-attendance.
 *
 * Prasyarat Script Properties:
 *   - QR_HMAC_SECRET : string acak >= 32 karakter (jangan ditaruh di kode!)
 */

function qrHmacHex_(message, length) {
  const secret = PropertiesService.getScriptProperties().getProperty('QR_HMAC_SECRET');
  if (!secret) throw new Error('QR_HMAC_SECRET belum diatur di Script Properties.');
  const bytes = Utilities.computeHmacSha256Signature(String(message), secret);
  const hex = bytes
    .map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); })
    .join('');
  return length ? hex.slice(0, length) : hex;
}

function qrConstEqual_(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return diff === 0;
}

/**
 * Buat payload QR statis bertanda tangan untuk kartu anggota / dokumen.
 * Format: ID|v1|hmac12
 */
function generateSignedCardQr(entityId) {
  const cleanId = String(entityId || '').trim();
  const sig = qrHmacHex_(cleanId + '|v1', 12);
  return cleanId + '|v1|' + sig;
}

function verifySignedCardQr(qrPayload) {
  const parts = String(qrPayload || '').trim().split('|');
  if (parts.length !== 3 || parts[1] !== 'v1') return { valid: false, id: null };
  const expected = qrHmacHex_(parts[0] + '|v1', 12);
  return { valid: qrConstEqual_(parts[2], expected), id: parts[0] };
}

/**
 * Buat QR dinamis untuk layar absensi mandiri (berganti setiap stepSec detik, default 30 dtk).
 * Format: LOKASI|slot|hmac12
 */
function generateDynamicAttendanceQr(lokasiId, stepSec) {
  const step = Number(stepSec || 30);
  const slot = Math.floor(Date.now() / (step * 1000));
  const sig = qrHmacHex_(lokasiId + '|' + slot, 12);
  return {
    payload: lokasiId + '|' + slot + '|' + sig,
    slot: slot,
    expiresInSec: step - (Math.floor(Date.now() / 1000) % step),
  };
}

/**
 * Verifikasi QR dinamis (mengizinkan slot saat ini dan 1 slot sebelumnya untuk toleransi jaringan).
 */
function verifyDynamicAttendanceQr(qrPayload, stepSec) {
  const parts = String(qrPayload || '').trim().split('|');
  if (parts.length !== 3) return { valid: false, reason: 'FORMAT_INVALID' };
  const lokasiId = parts[0];
  const slot = Number(parts[1]);
  const sig = parts[2];
  const step = Number(stepSec || 30);
  const currentSlot = Math.floor(Date.now() / (step * 1000));

  if (!isFinite(slot) || slot < currentSlot - 1 || slot > currentSlot + 1) {
    return { valid: false, reason: 'QR_EXPIRED' };
  }
  const expected = qrHmacHex_(lokasiId + '|' + slot, 12);
  if (!qrConstEqual_(sig, expected)) {
    return { valid: false, reason: 'SIGNATURE_INVALID' };
  }
  return { valid: true, lokasiId: lokasiId, slot: slot };
}

/**
 * Hitung jarak dua titik GPS dalam meter (rumus Haversine).
 */
function haversineMeters_(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = function (deg) { return (deg * Math.PI) / 180; };
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/**
 * Validasi koordinat GPS pengguna terhadap titik lokasi geofence.
 */
function validateGeofence_(userLat, userLng, accuracyMeter, targetLat, targetLng, maxRadiusMeter) {
  const lat = Number(userLat);
  const lng = Number(userLng);
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return { ok: false, reason: 'GPS_INVALID', distanceMeter: null };
  }
  const distance = haversineMeters_(lat, lng, Number(targetLat), Number(targetLng));
  const acc = Number(accuracyMeter || 0);
  if (distance > Number(maxRadiusMeter)) {
    return { ok: false, reason: 'OUT_OF_RADIUS', distanceMeter: distance };
  }
  return {
    ok: true,
    distanceMeter: distance,
    lowAccuracyFlag: acc > 150,
  };
}
