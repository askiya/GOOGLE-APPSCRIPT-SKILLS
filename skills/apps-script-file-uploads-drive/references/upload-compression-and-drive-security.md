# Panduan Kompresi Upload Browser, Keamanan Google Drive & Fix Link Gambar Broken

Panduan lengkap menangani unggah foto & dokumen di Google Apps Script agar cepat, hemat kuota, tidak timeout, dan tidak membocorkan data pribadi.

---

## 1. Kenapa Upload di GAS Sering Gagal?

1. **Foto kamera HP zaman sekarang berukuran 4–12 MB:** Saat diubah ke Base64 (+33%), payload membengkak menjadi 6–16 MB → `google.script.run` sering gagal diam-diam dan `doPost` lambat/timeout di koneksi HP.
2. **Link `drive.google.com/uc?export=view&id=...` sering broken di `<img>`:** Sejak kebijakan pihak ketiga & cookie Google Drive diperketat, URL `uc?export=view` sering mengembalikan error 403/CORB di browser modern (Chrome/Safari).
3. **Salah pasang izin `ANYONE_WITH_LINK` pada dokumen sensitif:** Banyak tutorial lama langsung membuka file bukti transfer / foto KTP menjadi publik supaya gampang tampil di `<img>`, padahal siapa pun yang punya tautannya bisa mengunduh data pribadi tersebut!

---

## 2. Matriks Keputusan Penyimpanan & Cara Tampil

| Jenis File | Contoh | Simpan Di | Izin Drive | Cara Menampilkan ke User |
|:---|:---|:---|:---|:---|
| **Privat / Sensitif** | Bukti transfer, KTP, KK, ijazah, slip gaji | **Google Drive** | **Private (Restricted)** | Endpoint GAS `file.preview` (cek login + peran!) mengembalikan Base64 data URI (<300 KB) untuk ditampilkan di `<img>` / lightbox `<body>` |
| **Publik Trafik Ringan (<500 view/hari)** | Logo sekolah, foto profil publik, lampiran berita | **Google Drive** | `ANYONE_WITH_LINK` (View only) | Gunakan `https://drive.google.com/thumbnail?id=<FILE_ID>&sz=w1000` atau `https://lh3.googleusercontent.com/d/<FILE_ID>=w1000` (simpan tetap `FILE_ID` di DB!) |
| **Publik Trafik Tinggi / Katalog Toko** | Foto ratusan produk UMKM, galeri acara | **Cloudflare R2** (Combo 4) | Public bucket `r2.dev` / `cdn.domainmu.com` | Langsung `<img src="https://cdn.domainmu.com/produk/PRD-01.webp" loading="lazy">` — cepat global, zero egress, tidak pernah kena limit Drive |

---

## 3. Batas Aman Ukuran File untuk GAS

| Tipe | Sebelum Kompresi | Target Setelah Kompresi (Browser) | Batas Maksimum Server GAS |
|:---|:---|:---|:---|
| Foto bukti bayar / KTP / absensi | 2–12 MB | **80–200 KB** (`maxWidth: 1280px`, `quality: 0.78`) | 600 KB (setelah decode) |
| Foto profil / avatar | 1–8 MB | **30–80 KB** (`maxWidth: 512px`, `quality: 0.75`) | 300 KB |
| Dokumen PDF (ijazah, surat) | — | Validasi ukuran sebelum baca Base64 | **2–3 MB** (di atas 3 MB sarankan upload terpisah/R2) |

---

## 4. Validasi Magic Bytes di Server GAS (Anti File Palsu)

Jangan hanya mengecek `fileName.endsWith('.jpg')` atau `mimeType` dari klien karena mudah dipalsukan. Periksa 4 byte pertama hasil `Utilities.base64Decode()`:
- **JPEG:** `[0xFF, 0xD8, 0xFF]`
- **PNG:** `[0x89, 0x50, 0x4E, 0x47]`
- **WebP:** `RIFF` di offset `0..3` dan `WEBP` di offset `8..11`
- **PDF:** `%PDF` (`[0x25, 0x50, 0x44, 0x46]`)

Template [`templates/drive-upload-service.js`](../templates/drive-upload-service.js) sudah menyediakan fungsi `detectFileSignature_()` siap pakai.

---

## 5. Struktur Folder Drive Rapi & Hemat Kuota

Atur 1 folder akar privat di Google Drive, lalu simpan ID-nya di **Script Properties** (`DRIVE_ROOT_FOLDER_ID`):
```text
App_Storage_Root/
├── bukti-bayar/
│   ├── 2026-07/
│   └── 2026-08/
├── berkas-ppdb/
│   └── 2026/
└── arsip-pdf/
```
Simpan ID subfolder `bukti-bayar/2026-07` ke `CacheService.getScriptCache()` (TTL 6 jam) agar upload berikutnya tidak perlu mencari ulang folder lewat Drive API.

---

## 6. Checklist UX Upload Mobile-Friendly

- [ ] Pakai `accept="image/*"` (atau `accept="image/*,application/pdf"`) agar HP langsung menawarkan pilihan Kamera & Galeri.
- [ ] Tampilkan pratinjau foto instan + teks kompresi (`Foto dikompres otomatis: 4,2 MB → 135 KB`).
- [ ] Nonaktifkan tombol **Kirim** saat proses upload berjalan dan tampilkan indikator loading.
- [ ] Jika memakai modal/lightbox untuk melihat bukti transfer, render popup langsung di `document.body` agar tidak terpotong di HP.
- [ ] Saat baris data dihapus atau bukti diganti, pindahkan file lama ke Trash (`DriveApp.getFileById(oldId).setTrashed(true)`) supaya kuota 15 GB tidak membengkak oleh file yatim (*orphan files*).
