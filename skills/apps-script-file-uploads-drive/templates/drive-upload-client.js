/**
 * Client-Side Image Compressor & Upload Preparation Helper
 * Mengecilkan foto kamera HP (4–12 MB) menjadi WebP/JPEG <200 KB sebelum dikirim ke GAS.
 */

/**
 * Kompres file gambar di browser menggunakan HTML5 Canvas.
 * @param {File} file
 * @param {{ maxWidth?: number, maxHeight?: number, quality?: number, preferWebp?: boolean }} [opts]
 * @returns {Promise<{ base64: string, mimeType: string, originalBytes: number, compressedBytes: number, width: number, height: number }>}
 */
async function compressImageForGas(file, opts = {}) {
  const maxWidth = opts.maxWidth || 1280;
  const maxHeight = opts.maxHeight || 1280;
  const quality = opts.quality || 0.78;
  const preferWebp = opts.preferWebp !== false;

  if (!file || !file.type || !file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar (JPG, PNG, atau WebP).');
  }

  const bitmap = await loadImageElement_(file);
  const ratio = Math.min(1, maxWidth / bitmap.width, maxHeight / bitmap.height);
  const targetW = Math.max(1, Math.round(bitmap.width * ratio));
  const targetH = Math.max(1, Math.round(bitmap.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(bitmap, 0, 0, targetW, targetH);

  let mimeType = preferWebp ? 'image/webp' : 'image/jpeg';
  let dataUrl = canvas.toDataURL(mimeType, quality);

  // Fallback ke JPEG jika browser tidak mendukung encode WebP
  if (preferWebp && !dataUrl.startsWith('data:image/webp')) {
    mimeType = 'image/jpeg';
    dataUrl = canvas.toDataURL(mimeType, quality);
  }

  const base64 = dataUrl.split(',')[1] || '';
  const compressedBytes = Math.floor((base64.length * 3) / 4);

  return {
    base64,
    mimeType,
    originalBytes: file.size,
    compressedBytes,
    width: targetW,
    height: targetH,
  };
}

/**
 * Siapkan file PDF atau gambar untuk dikirim ke GAS (otomatis kompres jika gambar).
 * @param {File} file
 * @param {{ maxPdfBytes?: number }} [opts]
 */
async function prepareUploadPayload(file, opts = {}) {
  const maxPdfBytes = opts.maxPdfBytes || 2.5 * 1024 * 1024;
  if (!file) throw new Error('Pilih file terlebih dahulu.');

  if (file.type && file.type.startsWith('image/')) {
    return compressImageForGas(file, opts);
  }

  if (file.type === 'application/pdf') {
    if (file.size > maxPdfBytes) {
      throw new Error('Ukuran PDF melebihi batas maksimum (' + Math.round(maxPdfBytes / 1024 / 1024 * 10) / 10 + ' MB).');
    }
    const base64 = await readFileAsBase64_(file);
    return {
      base64,
      mimeType: 'application/pdf',
      originalBytes: file.size,
      compressedBytes: file.size,
      width: 0,
      height: 0,
    };
  }

  throw new Error('Format file tidak didukung. Gunakan gambar (JPG/PNG/WebP) atau PDF.');
}

function loadImageElement_(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gagal membaca file gambar.')); };
    img.src = url;
  });
}

function readFileAsBase64_(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      resolve(res.includes(',') ? res.split(',')[1] : res);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file.'));
    reader.readAsDataURL(file);
  });
}

if (typeof window !== 'undefined') {
  window.compressImageForGas = compressImageForGas;
  window.prepareUploadPayload = prepareUploadPayload;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { compressImageForGas, prepareUploadPayload };
}
