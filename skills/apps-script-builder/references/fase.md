# Detail Fase Apps Script Builder

Setiap fase: **masukan → kerja → hasil → gerbang**. Gerbang selalu memakai
suara Santriverse dan menunggu jawaban member. Urutan dan gerbangnya sama
dengan `santriverse-builder`.

## 1. PRD — `apps-script-prd`

- **Masukan:** ide member, pengguna, masalah yang diselesaikan, jumlah data.
- **Kerja:** maksimal 5 pertanyaan (peran, fitur wajib versi 1, volume data,
  perangkat utama, model login). Sisanya pakai asumsi aman dan tulis sebagai
  asumsi.
- **Hasil:** `PRD.md` dengan daftar sheet dan catatan batas platform.
- **Gerbang:** "Santriverse sudah menyusun PRD dengan N fitur MVP. Ada yang mau
  diubah, atau lanjut ke desain UI/UX?"

## 2. Desain UI/UX — `hub_referensi`, `apps-script-design-research`, `apps-script-ui-ux`, `apps-script-motion`

- **Masukan:** PRD, pengguna, perangkat utama, kesan yang diinginkan.
- **Kerja:** 2–3 gaya dengan link referensi → member memilih.
- **Hasil:** token warna, tipografi, spacing, radius, komponen inti, empat
  state data (loading, kosong, error, sukses), aturan animasi.
- **Gerbang:** "Santriverse merekomendasikan gaya <gaya> untuk <aplikasi>.
  Referensinya: <link>. Setuju, atau mau lihat gaya lain?"

## 3. Arsitektur & tugas — `apps-script-architect`, `apps-script-sheets-data-layer` (+ `apps-script-hybrid-stack` bila hybrid)

- **Kerja:** tentukan dulu apakah proyek cukup **GAS Murni** (`HtmlService` + Sheets) atau lebih tepat memakai **Apps Script Hybrid Stack** (pilih 1 dari 6 Kombinasi Frontend + Backend + Database di `apps-script-hybrid-stack` bila butuh bebas iframe/PWA, domain sendiri, database Supabase/Firebase/Turso/Neon, edge cache Cloudflare, atau job >6 menit).
- **Hasil:** arsitektur 3 lapis (Frontend, Backend, Database/Storage), struktur file `.gs`/HTML/frontend, skema tabel/sheet & kunci, identitas eksekusi web app, trigger, perhitungan kuota, dan daftar tugas kecil (*bite-sized*) berurutan yang masing-masing punya kriteria selesai + cara verifikasi eksplisit.
- **Gerbang:** "Santriverse membagi pekerjaan menjadi N tugas. Mulai dari tugas 1?"

## 4. Build per tugas — `apps-script-web-app` (+ skill sesuai fitur)

- Kombinasi Frontend/Backend/Database eksternal & panduan setup step-by-step → `apps-script-hybrid-stack`.
- Tagihan, SPP, `GrupBayar`, kwitansi PDF QR HMAC, atau Midtrans/Xendit/Duitku/Tripay/QRIS → `apps-script-payments-billing`.
- Cetak struk kasir, resi, nota thermal 58/80mm (Web Bluetooth / RawBT / `@page`) → `apps-script-thermal-printing`.
- Scanner kamera HP QR/Barcode, absensi GPS geofencing, QR dinamis, kartu QR → `apps-script-qr-barcode-attendance`.
- Upload foto/berkas aman, kompresi browser <200 KB, Drive privat, atau offload R2 → `apps-script-file-uploads-drive`.
- Migrasi antar-Spreadsheet (dry-run/delta-sync), backup terjadwal + restore drill, import/export Excel-CSV → `apps-script-data-migration-backup`.
- CRM kontak multi-sumber, validasi WA Fonnte `/validate`, broadcast ber-batch anti-banned + Opt-Out → `apps-script-crm-broadcast`.
- Dashboard grafik KPI, pre-computed summary, filter tanggal, export Excel/PDF rekap → `apps-script-analytics-reporting`.
- PWA / offline / installable mobile → `apps-script-pwa` + `apps-script-hybrid-stack` (Combo 1/4).
- Login dan peran → `apps-script-auth`.
- Invoice, rapor, sertifikat PDF → `apps-script-documents`.
- Email, Telegram, WhatsApp → `apps-script-notifications`.
- Jadwal dan trigger → `apps-script-automation`.
- API luar dan webhook → `apps-script-integrations`.
- Fitur AI → `apps-script-ai-integration`.
- Satu tugas per putaran dengan **Two-Stage Review** (Cek 1: sesuai PRD/spesifikasi → Cek 2: kualitas kode, unit test TDD, `audit-html.mjs` / `audit-gs.mjs`). Terapkan **Verification-Before-Completion**: jangan nyatakan selesai tanpa menunjukkan bukti hasil uji terbaru.
- **Gerbang tiap tugas:** "Santriverse menyelesaikan tugas N (<nama>). Bukti:
  <hasil uji>. Lanjut ke tugas N+1?"

## 5. Security — `apps-script-security`

- Jalankan `audit-gs.mjs --strict`, susun **Coverage Ledger**, dan lakukan **Adversarial Disproof Pass** (`CONFIRMED` vs `NEEDS_VALIDATION`). Laporkan temuan bernomor dengan risiko dan perbaikannya.
- **Gerbang:** "Santriverse menemukan N hal: X risiko tinggi, Y sedang. Mau
  diimplementasikan semua perbaikannya, atau pilih nomor tertentu?"

## 6. Performa & tes — `apps-script-performance`, `apps-script-testing`

- Ukur, jangan menebak: waktu eksekusi, jumlah panggilan ke Sheets/Drive,
  kuota yang terpakai.
- Uji alur utama dari PRD, termasuk peran yang tidak berhak.
- **Gerbang:** "Santriverse merekomendasikan N optimasi: … Terapkan sekarang?"

## 7. Deploy — `apps-script-clasp-deployment`

- Versi baru, deployment yang jelas (Execute as, Who has access), catatan
  rollback. Deploy hanya dengan izin eksplisit member.
- **Gerbang akhir:** "Santriverse siap membantu deploy. Checklist rilis sudah
  lolos: <ringkas>. Lanjut deploy?"
