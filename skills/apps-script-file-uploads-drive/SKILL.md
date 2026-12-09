---
name: apps-script-file-uploads-drive
description: Build fast, reliable, and secure file and photo uploads for Google Apps Script web apps using client-side Canvas image compression (WebP/JPEG under 200KB), structured Google Drive folders, safe MIME/size validation, private document proxy viewing (KTP, transfer proofs, PDFs without public links), broken Google Drive image URL fixes, and optional Cloudflare R2 offloading for public product images. Do not use for generating PDFs from Docs/Slides templates (use apps-script-documents) or Sheets schemas.
---

# Apps Script File Uploads & Drive Media

## Goal

Atasi sumber error nomor 1 di web app Google Apps Script — **upload foto/berkas yang lambat, timeout, rusak di `<img>`, atau membocorkan dokumen privat** — dengan kompresi gambar di browser, validasi ketat di server, manajemen folder Google Drive terstruktur, preview dokumen privat aman, serta opsi Cloudflare R2 untuk aset publik bertrafik tinggi.

## Inputs to establish

1. **Jenis file yang diunggah:** foto bukti transfer, foto KTP/KK/ijazah (privat/sensitif), foto produk katalog (publik), atau berkas PDF/dokumen.
2. **Sifat akses file:** **Privat/Sensitif** (hanya admin & pemilik) vs **Publik** (katalog toko/berita yang dilihat banyak orang).
3. **Ukuran & jumlah file:** estimasi ukuran rata-rata, apakah single upload atau multi-file, dan perangkat utama (kamera HP Android/iOS modern menghasilkan foto 4–12 MB mentah!).
4. **Target penyimpanan:** Google Drive (15 GB gratis, cocok untuk dokumen/bukti/arsip internal) atau **Cloudflare R2** (10 GB gratis, zero egress, cocok untuk ratusan/ribuan gambar publik).

## Workflow

1. **Klasifikasikan file menjadi Privat vs Publik** ([references/upload-compression-and-drive-security.md](references/upload-compression-and-drive-security.md)):
   - **Privat (KTP, KK, bukti transfer, berkas PPDB, ijazah):** simpan di **Google Drive** dengan izin tetap **Private (Restricted)** — JANGAN pernah di-set `ANYONE_WITH_LINK`! Sajikan preview lewat endpoint GAS terautentikasi (`file.preview` mengembalikan data URI terkompresi/base64 atau Drive preview bagi yang berhak).
   - **Publik (foto produk toko, banner portal, foto berita):** jika trafik ringan, simpan di Drive dan gunakan format thumbnail/proxy yang stabil; jika trafik tinggi (>500 view/hari), offload ke **Cloudflare R2** (Combo 4 `apps-script-hybrid-stack`).
2. **Kompres & resize foto di browser SEBELUM kirim (`templates/drive-upload-client.js`):**
   - Paksa foto kamera HP (4–12 MB) menjadi lebar maksimal `1280px` (`quality 0.78`, format `image/webp` atau `image/jpeg`) sehingga ukuran turun menjadi **80–200 KB** → upload ke GAS selesai dalam ~1–2 detik dan hemat ruang Drive 95%!
3. **Validasi ketat di klien DAN di server GAS (`templates/drive-upload-service.js`):**
   - Cek allowlist MIME (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`) dan batas ukuran byte maksimum setelah decode Base64 (misal 500 KB untuk foto terkompresi, 2–3 MB untuk PDF).
   - Cek **magic bytes** file di server (jangan hanya percaya ekstensi nama file!), lalu buat nama file aman berbasis ID (`BUKTI-202607-ABCD12.jpg`) tanpa karakter path berbahaya.
4. **Organisasi folder Drive otomatis & terstruktur:** simpan `DRIVE_ROOT_FOLDER_ID` di Script Properties, lalu otomatis buat/cari subfolder `Tahun/Bulan` atau `Unit/Kategori` (di-cache ID-nya di `CacheService` agar tidak memanggil `getFoldersByName` berulang kali).
5. **Terapkan format URL gambar yang tidak mudah broken:** hindari `drive.google.com/uc?export=view&id=...` yang sering gagal/terblokir CORB/cookie di `<img>`; gunakan pola preview Drive (`lh3.googleusercontent.com/d/<ID>=w1000` atau `drive.google.com/thumbnail?id=<ID>&sz=w1000` untuk file publik, atau proxy base64 terautentikasi untuk file privat, atau URL Cloudflare R2).
6. **Sediakan cleanup & lifecycle:** simpan `FileID` (bukan hanya URL) di database agar file lama dapat di-trash (`setTrashed(true)`) jika transaksi ditolak/dihapus atau diganti foto baru.

## Aturan Non-Negotiable

1. **Wajib Kompres Foto di Browser:** Jangan pernah mengirim foto kamera mentah (>1 MB) dalam bentuk Base64 ke `google.script.run` atau `doPost` — overhead Base64 (+33%) dan kuota eksekusi akan menyebabkan timeout dan galat payload.
2. **File Sensitif Dilarang `ANYONE_WITH_LINK`:** KTP, KK, slip gaji, rapor, dan bukti transfer milik siswa/pelanggan **wajib tetap privat** di Google Drive; tampilkan hanya kepada pemilik atau admin/bendahara yang lolos cek peran di server.
3. **Validasi Ukuran & Magic Bytes di Server:** Validasi di browser bisa dilewati; server GAS wajib memverifikasi ukuran byte hasil decode dan header biner (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF....WEBP`, PDF `%PDF-`) sebelum `folder.createFile(blob)`.
4. **Simpan `FileID`, Bukan Hanya URL:** URL format Google Drive bisa berubah sewaktu-waktu; menyimpan `FileID` stabil memungkinkan ganti format URL atau migrasi ke R2 tanpa merusak data lama.
5. **Gunakan Folder Terstruktur + Cache Folder ID:** Hindari menumpuk 10.000 file di satu folder root; pecah per `YYYY-MM` atau kategori dan cache ID folder di `CacheService`.
6. **Tunjukkan Progress & Cegah Double Upload:** Nonaktifkan tombol submit selama upload berjalan, tampilkan pratinjau lokal + ukuran sebelum/sesudah kompresi (`4.8 MB → 142 KB`), dan tangani error jaringan dengan pesan jelas.

## Template Kode (`templates/`)

- `templates/drive-upload-client.js` — Kompresor & resizer foto client-side memakai HTML5 Canvas (otomatis WebP/JPEG, baca ukuran hasil, validasi PDF/gambar, siap kirim ke GAS REST atau `google.script.run`).
- `templates/drive-upload-service.js` — Layanan upload Google Drive server-side GAS dengan cek magic bytes, batas ukuran, pembuatan subfolder otomatis ber-cache (`YYYY-MM`), dan helper preview aman untuk file privat.

## Required output

1. Klasifikasi file aplikasi (Privat di Drive vs Publik di Drive/R2) dan struktur hierarki folder.
2. Implementasi kompresor & preview client-side + batas ukuran/format.
3. Implementasi server GAS (validasi magic bytes, penyimpanan folder terstruktur, penyimpanan `FileID`, dan endpoint preview aman).
4. Solusi tampilan `<img>`/PDF yang stabil beserta rencana cleanup/migrasi ke R2 jika trafik membesar.

## Handoff

- `apps-script-payments-billing` — unggah bukti transfer privat untuk verifikasi bendahara (`GrupBayar`).
- `apps-script-hybrid-stack` (Combo 4) — offload gambar produk/media publik ke Cloudflare R2 (10 GB, zero egress).
- `apps-script-security` — audit privasi data pribadi (UU PDP), izin Drive, dan validasi upload.

## References

- [references/upload-compression-and-drive-security.md](references/upload-compression-and-drive-security.md) — panduan lengkap kompresi Canvas, batas payload GAS, fix link `<img>` Google Drive yang broken, pola preview file privat, dan migrasi aset publik ke Cloudflare R2.

## Santriverse delivery

Di dalam Santriverse/SantriHub, ikuti alur `apps-script-builder`: rekomendasikan strategi penyimpanan sesuai sensitivitas file (*"Santriverse merekomendasikan menyimpan bukti transfer/berkas KTP secara privat di Google Drive (tanpa public link) dengan kompresi otomatis di browser <200 KB, dan memakai Cloudflare R2 untuk foto produk publik, karena …"*), lalu tutup dengan pertanyaan singkat tentang jenis file yang diunggah.
