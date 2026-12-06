/**
 * Secure Google Drive Upload & Private Preview Service untuk Google Apps Script
 * Fitur: Validasi ukuran & magic bytes (JPEG/PNG/WebP/PDF), folder terstruktur YYYY-MM ber-cache,
 * file privat (tanpa public link), dan preview base64 terautentikasi.
 *
 * Prasyarat Script Properties:
 *   - DRIVE_ROOT_FOLDER_ID : ID folder akar Google Drive (tetap Private/Restricted!)
 */

const UPLOAD_MAX_IMAGE_BYTES = 700 * 1024;      // 700 KB (foto sudah dikompres klien)
const UPLOAD_MAX_PDF_BYTES = 3 * 1024 * 1024;   // 3 MB

function detectFileSignature_(bytes) {
  if (!bytes || bytes.length < 12) return null;
  const u = function (i) { return (bytes[i] + 256) % 256; };

  if (u(0) === 0xff && u(1) === 0xd8 && u(2) === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  if (u(0) === 0x89 && u(1) === 0x50 && u(2) === 0x4e && u(3) === 0x47) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (u(0) === 0x52 && u(1) === 0x49 && u(2) === 0x46 && u(3) === 0x46 &&
      u(8) === 0x57 && u(9) === 0x45 && u(10) === 0x42 && u(11) === 0x50) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  if (u(0) === 0x25 && u(1) === 0x50 && u(2) === 0x44 && u(3) === 0x46) {
    return { mime: 'application/pdf', ext: 'pdf' };
  }
  return null;
}

function getOrCreateDatedSubfolder_(category) {
  const rootId = PropertiesService.getScriptProperties().getProperty('DRIVE_ROOT_FOLDER_ID');
  if (!rootId) throw new Error('DRIVE_ROOT_FOLDER_ID belum diatur di Script Properties.');

  const safeCat = String(category || 'umum').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'umum';
  const ym = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');
  const cacheKey = 'drv_fld_' + safeCat + '_' + ym;
  const cache = CacheService.getScriptCache();
  const cachedId = cache.get(cacheKey);
  if (cachedId) {
    try { return DriveApp.getFolderById(cachedId); } catch (e) { /* recreate below */ }
  }

  const root = DriveApp.getFolderById(rootId);
  const catFolder = findOrCreateChildFolder_(root, safeCat);
  const monthFolder = findOrCreateChildFolder_(catFolder, ym);
  cache.put(cacheKey, monthFolder.getId(), 21600); // 6 jam
  return monthFolder;
}

function findOrCreateChildFolder_(parent, name) {
  const iter = parent.getFoldersByName(name);
  return iter.hasNext() ? iter.next() : parent.createFolder(name);
}

/**
 * Simpan file tervalidasi ke Google Drive secara privat (TIDAK membuka ANYONE_WITH_LINK).
 * @param {{ base64: string, category?: string, prefix?: string, allowPdf?: boolean }} input
 * @returns {{ fileId: string, fileName: string, mimeType: string, sizeBytes: number }}
 */
function savePrivateUploadToDrive_(input) {
  const rawB64 = String(input && input.base64 || '').trim();
  if (!rawB64) throw new Error('Data file kosong.');

  const bytes = Utilities.base64Decode(rawB64);
  const sig = detectFileSignature_(bytes);
  if (!sig) throw new Error('Isi file tidak valid; hanya JPEG, PNG, WebP, atau PDF yang diizinkan.');
  if (sig.mime === 'application/pdf' && !input.allowPdf) {
    throw new Error('Endpoint ini hanya menerima gambar (JPEG, PNG, WebP).');
  }

  const maxBytes = sig.mime === 'application/pdf' ? UPLOAD_MAX_PDF_BYTES : UPLOAD_MAX_IMAGE_BYTES;
  if (bytes.length > maxBytes) {
    throw new Error('Ukuran file melebihi batas server.');
  }

  const prefix = String(input.prefix || 'FILE').replace(/[^A-Z0-9_-]/gi, '').slice(0, 16) || 'FILE';
  const fileName = prefix + '-' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd-HHmmss') + '-' + Utilities.getUuid().slice(0, 6).toUpperCase() + '.' + sig.ext;
  const blob = Utilities.newBlob(bytes, sig.mime, fileName);

  const folder = getOrCreateDatedSubfolder_(input.category || 'bukti');
  const file = folder.createFile(blob);

  return {
    fileId: file.getId(),
    fileName: fileName,
    mimeType: sig.mime,
    sizeBytes: bytes.length,
  };
}

/**
 * Baca file privat sebagai data URI aman (hanya panggil SETELAH cek auth & kepemilikan!).
 */
function getPrivatePreviewDataUri_(fileId) {
  const cleanId = String(fileId || '').trim();
  if (!/^[a-zA-Z0-9_-]{10,120}$/.test(cleanId)) throw new Error('FileID tidak valid.');
  const file = DriveApp.getFileById(cleanId);
  const blob = file.getBlob();
  const bytes = blob.getBytes();
  if (bytes.length > UPLOAD_MAX_PDF_BYTES) {
    throw new Error('File terlalu besar untuk preview inline.');
  }
  return {
    mimeType: blob.getContentType(),
    dataUri: 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(bytes),
    fileName: file.getName(),
  };
}
