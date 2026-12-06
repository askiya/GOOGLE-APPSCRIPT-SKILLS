# Panduan Scanner Kamera HP, Absensi Anti-Titip (GPS + QR Dinamis HMAC) & Kartu QR

Panduan operasional membangun fitur QR/Barcode dan absensi yang tahan banting di perangkat Android & iOS untuk aplikasi Google Apps Script.

---

## 1. Kenapa Kamera & GPS Sering Gagal di GAS Murni (`HtmlService`)?

Browser modern menerapkan **Permissions Policy** ketat pada iframe lintas-origin (`googleusercontent.com` di dalam `script.google.com`):
- Di **iOS Safari** dan **WebView dalam aplikasi (WA/IG)**, permintaan kamera (`getUserMedia`) dan GPS (`navigator.geolocation`) di dalam iframe GAS sering ditolak diam-diam atau meminta izin berulang kali.
- **Solusi terbaik:** Gunakan frontend statis di **Cloudflare Pages / GitHub Pages (Combo 1 `apps-script-hybrid-stack`)** yang berjalan di HTTPS top-level domain sendiri, sementara data dikirim ke GAS Pure REST API.
- Jika terpaksa tetap memakai `HtmlService`, selalu tampilkan tombol fallback **"Buka di Chrome/Safari"** dan input kode manual.

---

## 2. Setup Scanner Kamera HP yang Ringan (`html5-qrcode`)

Muat pustaka ringan via CDN resmi:
```html
<script src="https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js"></script>
```

Pola inisialisasi aman dengan cooldown 2,5 detik, kamera belakang (`environment`), dan pembersihan track:
```javascript
let scannerInstance = null;
let lastCode = '';
let lastScanAt = 0;

async function mulaiScanner(elementId, onValidScan) {
  scannerInstance = new Html5Qrcode(elementId);
  await scannerInstance.start(
    { facingMode: 'environment' },
    { fps: 10, qrbox: { width: 240, height: 240 }, aspectRatio: 1.0 },
    async (decodedText) => {
      const now = Date.now();
      if (decodedText === lastCode && now - lastScanAt < 2500) return; // Anti double-scan
      lastCode = decodedText;
      lastScanAt = now;
      if (navigator.vibrate) navigator.vibrate(80);
      await onValidScan(decodedText);
    },
    () => { /* abaikan frame tanpa QR agar console bersih */ }
  );
}

async function hentikanScanner() {
  if (scannerInstance) {
    try { await scannerInstance.stop(); } catch {}
    scannerInstance.clear();
    scannerInstance = null;
  }
}
```
> **Penting:** Untuk scan **Barcode 1D SKU kasir** (EAN-13, Code128), set `formatsToSupport` ke `[Html5QrcodeSupportedFormats.QR_CODE, Html5QrcodeSupportedFormats.EAN_13, Html5QrcodeSupportedFormats.CODE_128]` dan gunakan `qrbox: { width: 280, height: 120 }` (persegi panjang horizontal) agar pembacaan garis barcode jauh lebih cepat!

---

## 3. Arsitektur Anti-Titip Absen (3 Lapis)

1. **Lapis 1 — QR Dinamis Berganti Tiap 30–60 Detik (Mode Kios/Layar Kelas):**
   - Layar tablet/PC di gerbang atau ruang kelas menampilkan QR yang di-refresh otomatis tiap 30 detik.
   - Isi QR: `LOC01|5982410|<hmac12>` di mana `5982410 = Math.floor(Date.now() / 30000)`.
   - Saat siswa/karyawan memindai, server mengecek apakah `slot` berada dalam toleransi `[currentSlot - 1, currentSlot]` (±60 detik) DAN HMAC cocok. Foto QR yang dikirim lewat WA langsung kedaluwarsa dalam 1 menit!
2. **Lapis 2 — Geofencing GPS Haversine di Server:**
   - Klien meminta posisi via `navigator.geolocation.getCurrentPosition(..., { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 })`.
   - Kirim `{ lat, lng, accuracy }` ke GAS.
   - Server menghitung jarak (meter) ke titik koordinat kantor/pesantren di tabel `LokasiGeofence`. Jika `jarak > radiusMeter`, tolak absen dan catat jaraknya di log audit.
   - Tandai (`flag`) jika `accuracy > 150` meter atau koordinat persis identik hingga 7 desimal berulang kali (indikasi mock GPS).
3. **Lapis 3 — Jam Server & Kunci Unik Harian:**
   - Status `Tepat Waktu` vs `Terlambat` dihitung 100% dari `Utilities.formatDate(new Date(), 'Asia/Jakarta', 'HH:mm:ss')` di server.
   - Gunakan `LockService` + kunci `SubjekID|yyyy-MM-dd|Tipe(MASUK/PULANG)` agar tidak ada baris absen ganda.

---

## 4. Antrean Offline untuk Lokasi Minim Sinyal (Khusus Mode Petugas Scan Kartu)

1. Ketika petugas memindai kartu santri/siswa dan `fetch()` gagal (offline), simpan entri ke `localStorage` (`offline_absen_queue`):
   `{ clientScanId: crypto.randomUUID(), qrPayload, localTimeIso, lat, lng }`.
2. Tampilkan badge kuning **"5 scan tersimpan lokal — akan dikirim otomatis saat online"**.
3. Dengarkan event `window.addEventListener('online', sinkronkanAntrean)` + tombol **Sinkronkan Sekarang**.
4. Di server GAS, terima array batch dan deduplikasi memakai `clientScanId` (tandai catatan `OFFLINE_SYNC` agar tetap transparan diaudit).

---

## 5. Cetak Kartu Anggota/Santri Ber-QR Massal & Verifikasi Publik

- **Cetak Kartu Massal:** Buat tampilan HTML khusus `@media print` dengan grid 2×4 atau 2×5 ukuran standar ID card (`85.6mm × 54mm`, `break-inside: avoid`), render QR via `qrcode-generator` langsung di browser, lalu cetak ke PDF A4.
- **Isi QR Kartu:** `https://app.domainmu.com/?cek=SNT-0042&sig=<hmac12>` — bermanfaat ganda: bisa dipindai kamera scanner aplikasi internal (ambil `cek` & `sig`) sekaligus bisa dipindai kamera HP biasa untuk membuka halaman verifikasi publik!
- **Halaman Verifikasi Publik:** Hanya tampilkan **Status (Aktif/Sah)**, **Nama**, **Nomor Kartu/Unit**, dan **Masa Berlaku**. Jangan pernah tampilkan NIK, nomor HP wali, atau alamat rumah.
