# Panduan Direktif Struk Thermal, Driver ESC/POS & Troubleshooting Printer 58/80mm

Panduan lengkap membangun sistem cetak struk, resi, dan tiket antrean yang stabil di printer thermal populer Indonesia (Eppos, Panda, VSC, BellaV, RPP02N, Epson TM-T82, Xprinter).

---

## 1. Kamus Bahasa Direktif Template (Untuk Editor Owner)

Lebar kolom standar: **58 mm = 32 karakter/baris**, **80 mm = 48 karakter/baris**.

| Direktif | Fungsi | Contoh |
|:---|:---|:---|
| `[C]`, `[L]`, `[R]` | Perataan Tengah, Kiri, Kanan | `[C][B]{{TOKO_NAMA}}` |
| `[B]` | Teks Tebal (Bold) | `[B]TOTAL` |
| `[2]` | Ukuran 2× lebar & tinggi (kolom jadi ½) | `[C][2]A-014` |
| `[H]` | Tinggi ganda saja | `[C][H]LUNAS` |
| `[LR]kiri\|\|kanan` | Rata kiri & kanan 1 baris (otomatis wrap) | `[LR]Total||{{TOTAL\|rp}}` |
| `[-]` / `[=]` | Garis putus-putus (`---`) / ganda (`===`) | `[-]` |
| `[BOX]` | Inverted putih-di-atas-hitam | `[C][BOX] {{STATUS}} ` |
| `[QR]isi` | Cetak QR code (default `{{URL_VERIFIKASI}}`) | `[C][QR]{{URL_VERIFIKASI}}` |
| `[BAR]isi` | Cetak Barcode Code128 (resi/nota) | `[C][BAR]{{NOTA}}` |
| `[LOGO]` | Cetak logo monokrom toko | `[C][LOGO]` |
| `[FEED]` / `[CUT]` | Tambah baris kosong / auto-cutter | `[FEED]` lalu `[CUT]` |
| `// teks` | Komentar (diabaikan saat cetak) | `// Bagian footer` |

### Penanda Variabel & Modifier Berantai
- Blok perulangan: `{{#ITEM}} ... {{/ITEM}}`
- Blok kondisional (tampil hanya jika bernilai truthy/tidak kosong): `{{?DISKON}} ... {{/DISKON}}`
- Modifier umum:
  - `{{TOTAL|rp}}` → `Rp 50.000`
  - `{{QTY|angka}}` → `1.250`
  - `{{TANGGAL|tgl}}` → `06 Des 2026`
  - `{{STATUS|kapital}}` / `{{STATUS|kecil}}`
  - `{{DISKON|kosong0|rp}}` → disembunyikan jika bernilai `0`

### Contoh Template Default Struk Kasir 58mm
```text
[C][B]{{TOKO_NAMA}}
[C]{{TOKO_ALAMAT}}
[C]WA: {{TOKO_WA}}
[=]
[LR]No: {{NOTA}}||{{TANGGAL}}
[LR]Kasir: {{KASIR}}||{{JAM}}
[LR]Plg: {{PELANGGAN}}||{{METODE}}
[-]
{{#ITEM}}
[L]{{NAMA}}
[LR]  {{QTY}}x {{HARGA|rp}}||{{SUB|rp}}
{{/ITEM}}
[-]
[LR]Subtotal||{{SUBTOTAL|rp}}
{{?DISKON}}[LR]Diskon||-{{DISKON|rp}}{{/DISKON}}
[LR][B]TOTAL||{{TOTAL|rp}}
[LR]Bayar||{{DITERIMA|rp}}
[LR]Kembali||{{KEMBALI|rp}}
[=]
[C][BOX] {{STATUS}} 
{{?URL_VERIFIKASI}}[C][QR]{{URL_VERIFIKASI}}{{/URL_VERIFIKASI}}
[C]Terima kasih atas kunjungan Anda!
[FEED]
[FEED]
[CUT]
```

---

## 2. Perbandingan 3 Metode Cetak & Kapan Dipakai

| Metode | Perangkat | Kelebihan | Syarat & Catatan Penting |
|:---|:---|:---|:---|
| **1. Web Bluetooth (ESC/POS)** | Android Chrome/Edge, Desktop Chrome/Edge | Langsung cetak tanpa install aplikasi tambahan | **Wajib HTTPS top-level** (hindari iframe `HtmlService`; gunakan frontend di GitHub/Cloudflare Pages — Combo 1!). Tidak didukung iOS Safari. |
| **2. RawBT Android** | HP/Tablet Android | Mendukung printer Bluetooth klasik (SPP) murah yang tidak punya BLE | Kasir cukup install aplikasi gratis **RawBT** dari Play Store, pasangkan printer sekali, lalu web app memanggil `window.location.href = 'rawbt:base64,' + escposBase64`. |
| **3. Dialog Cetak Browser (`@page`)** | PC/Laptop Kasir (USB/LAN) & iOS | Universal, bekerja bahkan di dalam iframe | Wajib CSS `@media print { @page { size: 58mm auto; margin: 0; } body { width: 58mm; margin: 0; } }` dan matikan header/footer di dialog print browser. |

---

## 3. Skema Sheet Aditif (`ST_Template`)

Tambahkan 1 sheet `ST_Template` tanpa mengubah sheet transaksi aplikasi induk:
`TemplateID | Jenis (STRUK/RESI/ANTREAN/LAUNDRY) | Nama | LebarMM (58/80) | IsiDirektif | Aktif | Versi | RiwayatJSON (maks 10 versi) | UpdatedBy | UpdatedAt`

Pengaturan default printer toko disimpan di `Script Properties` (`ST_PRINTER` JSON: `{ lebarMM: 58, metode: 'auto', rangkap: 1, potong: true, hematKertas: false }`), dan dapat ditimpa per perangkat kasir di `localStorage`.

---

## 4. Troubleshooting Printer Thermal di Lapangan

| Masalah | Penyebab | Solusi |
|:---|:---|:---|
| Tombol Bluetooth tidak muncul / error `Permissions policy` | Web app berjalan di dalam iframe `script.google.com` (`HtmlService`) | Pindahkan frontend ke GitHub Pages / Cloudflare Pages (Combo 1 `apps-script-hybrid-stack`) atau gunakan **RawBT** di Android |
| Hasil cetak terpotong / karakter acak di tengah struk | Paket BLE terlalu besar sehingga buffer printer 58mm penuh | Pecah pengiriman byte ESC/POS menjadi chunk `150–180` byte dengan jeda `30 ms` antar chunk |
| Printer Bluetooth tidak ditemukan di dialog Web Bluetooth | Printer hanya mendukung Bluetooth Classic (SPP), bukan BLE GATT | Gunakan metode **RawBT Android** (`rawbt:base64,...`) — 95% printer thermal murah bekerja mulus lewat RawBT |
| Tanda `Rp` atau huruf beraksen tercetak aneh | Printer thermal pakai codepage ASCII/CP437 | Bersihkan teks ke ASCII printable (`0x20–0x7E`) sebelum konversi ke byte ESC/POS |
| Margin cetak browser terlalu lebar / kertas keluar panjang | Margin default browser aktif atau `@page` belum diatur | Pasang `@page { size: 58mm auto; margin: 0; }` dan sembunyikan elemen non-struk dengan `.no-print { display: none !important; }` |
