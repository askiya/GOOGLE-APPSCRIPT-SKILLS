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

## 3. Arsitektur & tugas — `apps-script-architect`, `apps-script-sheets-data-layer`

- **Hasil:** struktur file `.gs`/HTML, sheet sebagai tabel (skema, kunci,
  indeks), identitas eksekusi web app, trigger, kuota, dan daftar tugas kecil
  berurutan yang masing-masing bisa diuji.
- **Gerbang:** "Santriverse membagi pekerjaan menjadi N tugas. Mulai dari tugas 1?"

## 4. Build per tugas — `apps-script-web-app` (+ skill sesuai fitur)

- Login dan peran → `apps-script-auth`.
- Invoice, rapor, sertifikat PDF → `apps-script-documents`.
- Email, Telegram, WhatsApp → `apps-script-notifications`.
- Jadwal dan trigger → `apps-script-automation`.
- API luar dan webhook → `apps-script-integrations`.
- Fitur AI → `apps-script-ai-integration`.
- Satu tugas per putaran. Setelah tiap tugas: uji (unit test atau langkah uji
  manual yang jelas), tunjukkan hasilnya, centang tugasnya.
- **Gerbang tiap tugas:** "Santriverse menyelesaikan tugas N (<nama>). Bukti:
  <hasil uji>. Lanjut ke tugas N+1?"

## 5. Security — `apps-script-security`

- Laporkan temuan bernomor dengan risiko dan perbaikannya.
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
