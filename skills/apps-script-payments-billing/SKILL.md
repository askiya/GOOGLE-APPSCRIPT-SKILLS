---
name: apps-script-payments-billing
description: Build complete billing, tuition (SPP), installment, receipt, and Indonesian payment gateway workflows for Google Apps Script (Sheets or Hybrid Supabase/Firestore). Supports monthly bulk billing (1 row per subject per period), one-off fees, 1 transfer proof paying multiple bills (GrupBayar), atomic 1-click verification, scholarships/discounts, client-side jsPDF receipts with HMAC QR verification, H-3/H-0 reminders, and Midtrans/Xendit/Duitku/Tripay/QRIS webhooks with idempotency. Do not use for thermal POS receipts (use apps-script-thermal-printing) or generic CRUD schemas.
---

# Apps Script Payments & Billing

## Goal

Bangun modul **tagihan, pembayaran, verifikasi bendahara, kwitansi PDF ber-QR HMAC, reminder jatuh tempo, dan Payment Gateway Indonesia** yang akurat secara akuntansi, anti-duplikasi, dan aman untuk aplikasi Google Apps Script (baik GAS Murni maupun Hybrid Stack).

## Inputs to establish

1. **Subjek tagihan:** siswa/santri, penghuni kos, anggota, atau pelanggan; apakah ada pembagian unit/kelas/asrama/gender.
2. **Jenis tagihan:** bulanan rutin (SPP/iuran), sekali bayar (uang pangkal, seragam, event), atau keduanya.
3. **Metode bayar:** transfer manual (unggah bukti + verifikasi bendahara), **Payment Gateway otomatis** (Midtrans, Xendit, Duitku, Tripay, QRIS), atau gabungan keduanya.
4. **Aturan potongan:** apakah ada beasiswa/potongan (persen, nominal, gratis) dan cicilan/kelebihan bayar.
5. **Penyimpanan & kwitansi:** Google Sheets atau Supabase/Firestore (Hybrid), apakah kwitansi dicetak PDF langsung di browser (`jsPDF`) dengan QR verifikasi publik HMAC.

## Workflow

1. **Tetapkan 4 tabel inti & kunci unik** dari [references/billing-schema-and-rules.md](references/billing-schema-and-rules.md): `Tagihan` (`SubjekID|KodeTagihan`), `Pembayaran` (`GrupBayar`, `BuktiID`, `NoKwitansi`), `PotonganTagihan`, dan `ReminderLog` (`H3|<TagihanID>` / `H0|<TagihanID>`).
2. **Implementasikan penerbitan tagihan idempoten:** terbit multi-bulan sekali klik tetap membuat **1 baris terpisah per bulan**, menerapkan potongan aktif saat terbit, dan menyimpan jejak nominal (`JumlahAsal`, `Potongan`, `Jumlah`, `AlasanPotongan`).
3. **Implementasikan alur pembayaran manual (`GrupBayar`)** atau **otomatis (Payment Gateway):**
   - **Manual:** 1 bukti transfer melunasi 1 atau banyak tagihan lewat satu `BuktiID` & `GrupBayar`; bendahara verifikasi/tolak secara atomik (semua-atau-tidak) di bawah `LockService`.
   - **Payment Gateway:** baca [references/payment-gateway-id.md](references/payment-gateway-id.md) untuk membuat invoice/QRIS via `UrlFetchApp` dan menerima webhook `doPost` secara idempoten (verifikasi signature/callback token, cek nominal, jangan percaya redirect browser).
4. **Pasang penerbitan kwitansi PDF di browser (`jsPDF`) + QR HMAC:** 0 beban kuota Google Drive, nomor kwitansi tahunan unik dari server, dan halaman verifikasi publik HMAC-SHA256.
5. **Pasang trigger pengingat otomatis H-3 & H-0** dengan deduplikasi `ReminderLog` dan notifikasi terkonsolidasi (1 pesan per subjek per aksi, bukan spam per bulan).
6. **Uji semua skenario kritis:** terbit ganda (harus skip), 1 bukti untuk 3 bulan lalu tolak (semua kembali `Belum Bayar`), kelebihan bayar, batal terbit tagihan lunas (harus ditolak), webhook duplikat (harus idempoten), dan akses lintas peran.

## Aturan Non-Negotiable

1. **1 Baris = 1 Subjek × 1 Kode:** Tagihan bulanan pakai `KodeTagihan = yyyy-MM`; sekali bayar pakai kode unik (`UP-2026`). Terbit banyak bulan sekali klik tidak pernah menggabungkan baris.
2. **Verifikasi Atomik per `GrupBayar`:** Menyetujui atau menolak 1 bukti memproses seluruh baris dalam grup tersebut di dalam `LockService` dan menghasilkan tepat 1 `NoKwitansi` tahunan.
3. **Batal Terbit Hanya yang Belum Aktif:** Tagihan berstatus `Menunggu Verifikasi` atau `Lunas` tidak boleh dihapus/dibatalkan; gunakan mekanisme koreksi/refund tercatat.
4. **Uang Integer Rupiah & Jejak Audit:** Simpan nominal sebagai integer Rupiah (tanpa floating point) beserta `JumlahAsal`, `Potongan`, `Jumlah`, dan `AlasanPotongan`.
5. **Jangan Pernah Percaya Status Redirect Browser (Payment Gateway):** Status `Lunas` hanya boleh ditulis dari webhook server-to-server terverifikasi atau panggilan server-side ke endpoint *Check Transaction Status* gateway.
6. **Semua Rahasia di Script Properties:** `PAYMENT_SERVER_KEY`, `WEBHOOK_CALLBACK_TOKEN`, dan `RECEIPT_HMAC_SECRET` wajib disimpan di `PropertiesService.getScriptProperties()`.
7. **Popup Bukti Transfer di Root `<body>`:** Tampilkan lightbox pratinjau bukti langsung di `<body>` (bukan nested di dalam modal) agar tidak terperangkap `backdrop-filter` / z-index.

## Template Kode (`templates/`)

- `templates/billing-core.js` — Generator tagihan multi-bulan idempoten, submit `GrupBayar`, verifikasi atomik, penomoran kwitansi tahunan, dan tanda tangan QR HMAC-SHA256.

## Required output

1. Skema 4 tabel (`Tagihan`, `Pembayaran`, `PotonganTagihan`, `ReminderLog`) lengkap dengan kolom & kunci unik.
2. Alur penerbitan, potongan, pembayaran (`GrupBayar` / Payment Gateway), dan pembatalan aman.
3. Implementasi server (`Kode.gs` / `Tagihan.gs`) + client kwitansi `jsPDF` + endpoint verifikasi publik QR HMAC.
4. Pengaturan trigger reminder H-3/H-0 (terhubung dengan `apps-script-notifications`) dan checklist pengujian rekonsiliasi.

## Handoff

- `apps-script-file-uploads-drive` — kompresi & unggah bukti transfer aman sebelum memanggil endpoint bayar.
- `apps-script-notifications` — kirim notifikasi WA/Email terkonsolidasi untuk tagihan baru, lunas, dan reminder H-3/H-0.
- `apps-script-auth` & `apps-script-security` — pembatasan peran bendahara vs wali/siswa dan audit webhook.
- `apps-script-hybrid-stack` — bila data pembayaran disimpan di Supabase PostgreSQL (Combo 2) dengan transaksi SQL.

## References

- [references/billing-schema-and-rules.md](references/billing-schema-and-rules.md) — 13 prinsip utama, skema 4 tabel, alur `GrupBayar`, kwitansi `jsPDF` + QR HMAC, dan reminder H-3/H-0.
- [references/payment-gateway-id.md](references/payment-gateway-id.md) — panduan step-by-step integrasi Midtrans, Xendit, Duitku, Tripay & QRIS dari GAS + penanganan keterbatasan header webhook `doPost`.

## Santriverse delivery

Di dalam Santriverse/SantriHub, ikuti alur `apps-script-builder`: rekomendasikan alur bayar sesuai kebutuhan (*"Santriverse merekomendasikan metode transfer manual + verifikasi `GrupBayar` / Payment Gateway …, karena …"*), sebutkan risiko akuntansi/keamanan secara bernomor, dan tutup dengan pertanyaan pilihan singkat.
