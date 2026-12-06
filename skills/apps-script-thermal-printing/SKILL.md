---
name: apps-script-thermal-printing
description: Build thermal receipt, shipping label (resi), laundry/service ticket, and queue slip printing for 58mm and 80mm printers in Google Apps Script web apps and decoupled frontends. Supports Web Bluetooth ESC/POS direct printing, RawBT Android SPP fallback, browser @page print dialog, live Owner directive template editor ([C], [LR], [B], [QR], [BAR], {{KEY}}), Code128 barcodes, HMAC QR authenticity verification, PNG export, and WhatsApp text sharing. Do not use for A4 PDF documents/certificates (use apps-script-documents) or jsPDF tuition receipts (use apps-script-payments-billing).
---

# Apps Script Thermal Printing (58mm & 80mm)

## Goal

Pasang mesin cetak struk penjualan, resi pengiriman, nota laundry/servis, dan tiket antrean untuk **printer thermal 58 mm (32 kolom) dan 80 mm (48 kolom)** yang 100% merender di sisi browser klien (0 beban kuota GAS), mendukung Web Bluetooth ESC/POS, RawBT Android, dan dialog cetak browser, lengkap dengan editor template teks yang bisa diubah sendiri oleh Owner tanpa coding ulang.

## Inputs to establish

1. **Jenis cetakan:** struk kasir POS, resi ekspedisi, nota laundry/servis, atau tiket antrean.
2. **Ukuran kertas & perangkat kasir:** 58 mm (32 kolom) atau 80 mm (48 kolom); dipakai di HP Android, tablet, atau PC kasir USB/LAN.
3. **Koneksi printer:** Bluetooth BLE (Web Bluetooth Chrome/Edge), Bluetooth klasik SPP (RawBT Android), atau USB/LAN berdriver (dialog cetak browser).
4. **Kebutuhan ekstra:** logo toko, barcode Code128 nomor nota/resi, QR verifikasi keaslian HMAC, auto-cut (`[CUT]`), rangkap 1–3, atau kirim struk via WhatsApp/PNG.

## Workflow

1. **Tetapkan kontrak kamus data datar** dari transaksi aplikasi induk (`TOKO_NAMA`, `NOTA`, `TANGGAL`, `KASIR`, `ITEM[]`, `SUBTOTAL`, `DISKON`, `TOTAL`, `METODE`, `DITERIMA`, `KEMBALI`, `STATUS`, `URL_VERIFIKASI`).
2. **Rancang 1 pipeline render terpusat** di browser ([references/thermal-directives-and-drivers.md](references/thermal-directives-and-drivers.md)): template direktif (`[C]`, `[LR]`, `[B]`, `[2]`, `[BOX]`, `[QR]`, `[BAR]`, `{{#ITEM}}...{{/ITEM}}`, filter `|rp`, `|tgl`, `|kosong0`) dirender menjadi baris terstruktur lalu diekspor ke 4 output identik:
   - Pratinjau HTML 1:1 (skala 58/80mm)
   - Byte ESC/POS untuk Web Bluetooth & RawBT Android
   - Gambar PNG (Canvas) & teks rapi untuk kirim WhatsApp
   - Halaman cetak `@media print` (`@page { size: 58mm auto; margin: 0; }`)
3. **Pasang driver cetak 3 lapis dengan fallback otomatis** menggunakan [`templates/thermal-escpos-client.js`](templates/thermal-escpos-client.js):
   - Prioritas 1: **Web Bluetooth** (chunking 128–200 byte per paket BLE agar buffer printer tidak meluap).
   - Prioritas 2: **RawBT Android** (`rawbt:base64,...` intent URL untuk printer Bluetooth klasik).
   - Prioritas 3: **Dialog Cetak Browser** (`window.print()` dengan CSS `@page` tanpa margin).
4. **Pasang penyimpanan template aditif di GAS (`ST_Template`)**: Owner bisa mengedit template direktif + pratinjau live dan menyimpan riwayat 10 versi di Google Sheets tanpa redeploy script.
5. **Tambahkan QR verifikasi keaslian (opsional):** gunakan HMAC-SHA256 di server untuk menandatangani nomor nota + total, sehingga pembeli/auditor bisa memindai QR struk untuk memastikan struk asli dan tidak dimanipulasi.
6. **Uji di perangkat nyata:** tes cetak 58mm dan 80mm, tes nama barang panjang (wrapping rapi di `[LR]`), tes fallback saat Bluetooth dimatikan, dan tes karakter non-ASCII (konversi ke ASCII aman ESC/POS).

## 7 Prinsip Portabilitas (Non-Negotiable)

1. **Render di Perangkat Klien:** Penyusunan baris cetak, byte ESC/POS, dan PNG terjadi di browser — tidak membebani kuota eksekusi Apps Script.
2. **Template = Teks Direktif, Bukan Kode:** Owner menyunting tata letak lewat direktif sederhana tanpa redeploy GAS.
3. **Satu Render untuk Semua Output:** Pratinjau HTML, ESC/POS, PNG, dan teks WhatsApp wajib berasal dari hasil render baris yang sama.
4. **Konfigurasi Bertingkat:** Bawaan modul → Default Toko (server) → Preferensi perangkat kasir (`localStorage`) → Opsi sesaat di dialog cetak (rangkap, hemat kertas).
5. **Fallback Otomatis Anti-Gagal:** Jika Web Bluetooth tidak didukung (iOS Safari / HTTP non-HTTPS) atau koneksi terputus, otomatis tawarkan RawBT (Android) atau dialog cetak browser.
6. **Chunking BLE Wajib:** Kirim byte ESC/POS via Web Bluetooth dalam potongan kecil (maks 180 byte + jeda 20–40 ms) agar printer murah (58mm Panda/Eppos/VSC/RPP02N) tidak mencetak teks korup.
7. **Pola Aditif:** Cukup tambah sheet `ST_Template` dan rute `struk.*`/`printer.*` tanpa mengubah struktur tabel transaksi aplikasi induk.

## Template Kode (`templates/`)

- `templates/thermal-escpos-client.js` — Parser direktif dasar (`[C]`, `[LR]`, `[B]`, `[-]`, `[=]`, `[CUT]`), generator byte ESC/POS, pengirim Web Bluetooth ber-chunking, RawBT intent, dan formatter teks WhatsApp.

## Required output

1. Kamus data transaksi (`dataStruk`) + template direktif default 58mm & 80mm.
2. Mesin render & driver 3 lapis (Web Bluetooth + RawBT + `@page` print CSS) + tombol kirim WA/PNG.
3. Rute backend GAS (`struk.list`, `struk.simpan`, `printer.get`, `printer.simpan`, `verifikasi`) + sheet `ST_Template`.
4. Panduan pemasangan & uji cetak di HP Android dan PC kasir untuk Owner/Kasir.

## Handoff

- `apps-script-web-app` & `apps-script-hybrid-stack` — catatan penting: **Web Bluetooth membutuhkan HTTPS top-level**; di iframe `HtmlService` Google beberapa browser membatasi Web Bluetooth — rekomendasikan Combo 1 (GitHub/Cloudflare Pages + GAS REST API) untuk kasir Bluetooth yang mulus!
- `apps-script-payments-billing` — untuk kwitansi SPP/tagihan A4 via `jsPDF`.
- `apps-script-qr-barcode-attendance` — untuk pemindaian balik QR/Barcode nota atau SKU barang di kasir.

## References

- [references/thermal-directives-and-drivers.md](references/thermal-directives-and-drivers.md) — kamus lengkap direktif template, modifier (`|rp`, `|tgl`, `|terbilang`), protokol Web Bluetooth / RawBT / `@page`, serta panduan troubleshooting printer thermal Indonesia.

## Santriverse delivery

Di dalam Santriverse/SantriHub, ikuti alur `apps-script-builder`: rekomendasikan metode cetak berdasarkan perangkat kasir (*"Santriverse merekomendasikan cetak 58mm dengan Web Bluetooth + fallback RawBT Android (dan hosting frontend di Cloudflare/GitHub Pages agar Web Bluetooth tidak terblokir iframe Google), karena …"*), lalu tutup dengan pertanyaan konfirmasi ukuran kertas dan perangkat kasir.
