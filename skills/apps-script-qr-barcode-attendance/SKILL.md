---
name: apps-script-qr-barcode-attendance
description: Build mobile camera QR and barcode scanning, anti-fraud GPS geofenced attendance, dynamic HMAC QR check-in, SKU/inventory scanning, bulk QR ID card printing, and public HMAC verification pages for Google Apps Script web apps. Covers camera HTTPS/iframe pitfalls, html5-qrcode/BarcodeDetector setup, Haversine geofence validation on the server, offline scan queuing, and anti-duplicate check-in locks. Do not use for thermal receipt printing (use apps-script-thermal-printing) or general Docs/PDF generation (use apps-script-documents).
---

# Apps Script QR, Barcode & Attendance

## Goal

Bangun sistem **pemindaian kamera QR/Barcode di HP, absensi anti-titip (GPS geofencing + QR dinamis ber-HMAC + jam server), scan SKU kasir/gudang, cetak kartu anggota/santri ber-QR, dan halaman verifikasi publik** yang mulus di HP Android/iOS tanpa terjebak bug izin kamera iframe atau manipulasi waktu/lokasi klien.

## Inputs to establish

1. **Kasus penggunaan utama:** absensi santri/siswa/karyawan, scan barcode SKU kasir/stok opname, atau verifikasi keaslian kartu/surat/sertifikat.
2. **Arah scan (untuk absensi):**
   - **Mode Petugas Scan Kartu:** ustadz/guru/satpam memindai kartu QR statis milik santri/siswa.
   - **Mode Mandiri (Self Check-in):** karyawan/mahasiswa memindai **QR dinamis** di layar/papan kelas yang berganti setiap 30–60 detik + validasi **Geofencing GPS** radius lokasi.
3. **Kondisi jaringan & perangkat:** apakah area absensi sering sinyal lemah (butuh antrean offline `localStorage` + batch sync) dan apakah memakai HP Android/iOS.
4. **Hosting Frontend:** apakah `HtmlService` (rawan blokir izin kamera/GPS di beberapa browser iOS/WebView) atau frontend terpisah di Cloudflare/GitHub Pages (Combo 1 `apps-script-hybrid-stack` — **sangat direkomendasikan untuk kamera & GPS!**).

## Workflow

1. **Tentukan arsitektur hosting kamera & GPS:** jelaskan secara jujur bahwa `getUserMedia` (kamera) dan `geolocation` (GPS) jauh lebih stabil di **HTTPS top-level** (Cloudflare/GitHub Pages + GAS REST API) dibanding di dalam iframe `HtmlService`.
2. **Rancang payload QR bertanda tangan HMAC** ([references/qr-camera-and-antifraud.md](references/qr-camera-and-antifraud.md)):
   - Kartu anggota/dokumen statis: `ID|v1|<hmac-12-hex>` agar tidak bisa dipalsukan cukup dengan mengetik ID.
   - Absensi mandiri (anti-foto/kirim via WA): QR dinamis ber-slot waktu `LOKASI|slot30s|HMAC(LOKASI|slot30s, QR_HMAC_SECRET)` yang hanya sah untuk slot saat ini dan 1 slot sebelumnya (`±60 detik`).
3. **Pasang scanner kamera HP ringan** (`html5-qrcode` / native `BarcodeDetector` + fallback input manual & beep/getar konfirmasi + cooldown 2–3 detik agar 1 kartu tidak terpindai ganda).
4. **Terapkan validasi anti-curang di server GAS (`templates/attendance-antifraud.js`):**
   - Jam absen **selalu memakai `new Date()` server** (abaikan jam HP klien).
   - Hitung jarak GPS dengan **rumus Haversine di server**; tolak jika di luar radius (`maxRadiusMeter`) atau `accuracy > 150m` mencurigakan.
   - Kunci unik absen harian (`SubjekID|yyyy-MM-dd|TipeMasukPulang`) di bawah `LockService` agar 2 klik/scan cepat tidak membuat baris ganda.
5. **Pasang antrean offline & batch sync (bila area minim sinyal):** simpan hasil scan di `localStorage` saat offline, tampilkan indikator jumlah tertunda, dan kirim batch ke GAS saat koneksi kembali (dengan `scanClientId` untuk deduplikasi).
6. **Siapkan cetak kartu QR massal & verifikasi publik:** layout `@media print` grid kartu (8–10 kartu per lembar A4) dan endpoint `action=verifikasi.publik` yang hanya menampilkan data ringkas non-sensitif.

## Aturan Non-Negotiable

1. **Server Authority untuk Waktu & Radius:** Jangan pernah menganggap jam atau status "dalam radius" yang dihitung browser sebagai kebenaran; kirim koordinat mentah `(lat, lng, accuracy)` dan hitung ulang jarak Haversine + timestamp di server GAS.
2. **Anti-Double Scan 2 Lapis:** Di klien (cooldown 2.5 detik per kode yang sama) DAN di server (`LockService` + kunci unik `SubjekID|Tanggal|Sesi`).
3. **QR Dinamis untuk Self Check-in:** Jika karyawan/siswa scan sendiri di HP masing-masing, wajib pakai token QR dinamis ber-TTL (30–60 detik) + geofencing agar QR tidak bisa difoto lalu dikirim lewat grup WA.
4. **Selalu Sediakan Fallback Manual:** Kamera bisa rusak/gelap/izin ditolak; selalu sediakan kolom ketik NIS/NIP/SKU atau tombol pilih dari daftar (dengan izin peran yang tepat).
5. **Privasi Halaman Verifikasi Publik:** Endpoint verifikasi QR publik tidak boleh membocorkan NIK, nomor HP, alamat rumah, atau nilai privat — tampilkan hanya status sah, nama/inisial, nomor dokumen/kartu, dan tanggal berlaku.
6. **Matikan Kamera Saat Pindah Layar:** Selalu panggil `scanner.stop()` / hentikan semua `MediaStreamTrack` saat menutup modal atau berpindah tab SPA agar baterai HP tidak terkuras dan kamera tidak macet.

## Template Kode (`templates/`)

- `templates/attendance-antifraud.js` — Generator & verifikator QR dinamis/statis ber-HMAC-SHA256, validasi radius GPS Haversine di server GAS, dan pencatatan absensi anti-duplikat dengan `LockService`.

## Required output

1. Pilihan mode scan (Petugas vs Self Check-in QR Dinamis + GPS) dan rekomendasi hosting frontend (HTTPS top-level vs iframe).
2. Implementasi scanner kamera HP (dengan cooldown, beep/vibrate, stop track, dan fallback manual) + antrean offline bila perlu.
3. Implementasi backend GAS (verifikasi HMAC, Haversine server-side, kunci anti-duplikat) + skema tabel `Absensi` & `LokasiGeofence`.
4. Template cetak kartu QR massal A4 dan/atau halaman verifikasi publik.

## Handoff

- `apps-script-hybrid-stack` (Combo 1 / Combo 2) — sangat disarankan agar izin kamera & GPS berjalan mulus di HTTPS top-level tanpa terblokir iframe Google.
- `apps-script-auth` — autentikasi perangkat petugas/karyawan sebelum mencatat absensi.
- `apps-script-notifications` — kirim notifikasi WA otomatis ke orang tua saat santri/siswa scan masuk atau terlambat.
- `apps-script-thermal-printing` — untuk mencetak barcode/QR ke kertas thermal.

## References

- [references/qr-camera-and-antifraud.md](references/qr-camera-and-antifraud.md) — panduan setup kamera HP (`html5-qrcode`), penanganan izin HTTPS/iOS, pola QR dinamis TOTP-style, geofencing GPS Haversine, offline queue, dan layout cetak kartu QR massal.

## Santriverse delivery

Di dalam Santriverse/SantriHub, ikuti alur `apps-script-builder`: rekomendasikan mode scan & hosting kamera secara jujur (*"Santriverse merekomendasikan hosting frontend di Cloudflare/GitHub Pages (Combo 1) + QR dinamis HMAC dengan geofencing GPS di server agar kamera HP lancar di Android/iOS dan tidak bisa titip absen via foto WA, karena …"*), lalu tutup dengan pertanyaan konfirmasi mode absensi dan radius lokasi.
