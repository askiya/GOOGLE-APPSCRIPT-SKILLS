---
name: apps-script-builder
version: 1.5.1
description: Opening skill for every new Google Apps Script project built with Santriverse ("buatkan aplikasi", "bikin web app sekolah/toko", "mulai proyek Apps Script"). Confirms Apps Script is the right fit, then guides seven gated phases (PRD, UI/UX with design references, architecture, build, security, performance and tests, deploy), loading the right apps-script-* skill per phase and speaking as Santriverse. Same flow as santriverse-builder in MONOREPO-SKILLS.
---

# Apps Script Builder

Skill pembuka untuk setiap proyek Apps Script member Santriverse. Mendukung **dua jalur kerja** agar cocok untuk semua level member:

- **⚡ Mode Cepat (Awam / Non-IT):** tanya-jawab 3–4 pilihan singkat → auto-desain & bangun → cek keamanan senyap → bantu online via `clasp` sampai terima link web app. Detail: [references/mode-cepat.md](references/mode-cepat.md).
- **🏗️ Mode Pro (7 Fase Produksi):** alur lengkap bergerbang (`PRD → Desain UI/UX → Arsitektur → Build per tugas → Security → Performa & Tes → Deploy`), sama persis dengan `santriverse-builder`. Detail: [references/fase.md](references/fase.md).

## Kapan Dipakai

- Member minta membuat web app, sistem, atau aplikasi baru di atas Google
  Sheets / Apps Script.
- Member punya ide tapi belum punya PRD.
- Member bilang "mulai proyek", "buatkan aplikasi", "bikin web app".

Jika di folder proyek sudah ada `PRD.md`, `DESIGN.md`, atau `ARCHITECTURE.md` (misalnya dibuat dari **Santri Code — Tab Studio**), baca dokumen tersebut sebagai sumber kebenaran dan langsung lanjut ke fase berikutnya tanpa mengulang wawancara dari awal.

## Langkah 0 — Pastikan jenis proyek & mode kerja (wajib)

1. **Cek mode aktif dari SantriHub / Santri Code:** Jika MCP `santrihub` / `santri-skills` tersedia, panggil `hub_status` (atau `hub_mulai_proyek`) untuk membaca preferensi mode (`fast` = Mode Cepat, `pro` = Mode Pro) serta bundle skill yang dicentang member.
2. **Jika jenis proyek belum jelas**, tanyakan dengan gaya Santriverse:

> **Santriverse perlu tahu dulu: proyek ini mau dibangun dengan apa?**
> 1. **Apps Script** — bisa **Murni** (Google Sheets + HTML Service, gratis, cepat jadi) atau **Hybrid Stack** (kombinasi Frontend GitHub/Cloudflare Pages/Next.js + Backend GAS REST API + Database Supabase/Firebase/Turso/Neon/Sheets, tetap $0 free-tier).
> 2. **Monorepo** — aplikasi modern penuh (Next.js + database sungguhan), siap banyak pengguna, web + aplikasi dalam satu repo.
>
> **Dan pilih gaya kerjanya:**
> - **⚡ Mode Cepat (Awam / Non-IT):** cukup jawab 3–4 pilihan singkat, langsung bangun & bantu online sampai dapat link web app.
> - **🏗️ Mode Pro (7 Fase Penuh):** bertahap & detail dari PRD, riset UI/UX, arsitektur, build per tugas, audit security, tes, sampai deploy.

Jika member sudah memilih **⚡ Mode Cepat** di Santri Code / SantriHub (atau menjawab Mode Cepat), langsung ikuti [references/mode-cepat.md](references/mode-cepat.md) dan **jangan** memaksa member melewati 7 gerbang teknis.

Jika jawabannya Monorepo, pindah ke skill `santriverse-builder`. Jika member ingin Apps Script dengan frontend terpisah (tanpa iframe / PWA / custom domain), database eksternal (Supabase/Firebase/Turso/Neon), trafik tinggi (Cloudflare Worker/R2), atau job >6 menit (Upstash QStash), aktifkan `apps-script-hybrid-stack` di Fase 3 dan Fase 4 untuk memilih 1 dari 6 Kombinasi 3-Lapis lengkap dengan panduan setup langkah-demi-langkahnya. Jika ide jelas membutuhkan backend server penuh di luar Apps Script, katakan: "Santriverse merekomendasikan Monorepo atau `apps-script-hybrid-stack` untuk skala ini, karena … Mau pakai yang mana?"

## Workflow Mode Pro — tujuh fase bergerbang

Kerjakan berurutan. Setiap fase diakhiri **gerbang**: ringkas hasilnya, beri
rekomendasi Santriverse, lalu tanya apakah lanjut. Jangan lompat fase tanpa
persetujuan member. Muat skill hanya saat fasenya tiba.

| Fase | Skill | Hasil | Gerbang |
|---|---|---|---|
| 1. PRD | `apps-script-prd` | `PRD.md`: peran, fitur MVP, daftar sheet, catatan batas platform | "Santriverse sudah menyusun PRD dengan N fitur MVP. Ada yang mau diubah, atau lanjut ke desain UI/UX?" |
| 2. Desain UI/UX | `hub_referensi` (jenis=appscript), `apps-script-design-research`, `apps-script-ui-ux`, `apps-script-motion` | gaya dan pola terpilih, token Tailwind, komponen, 4 state data, logika animasi (Tailwind, Motion, GSAP) | "Santriverse merekomendasikan gaya <gaya> (referensi: <link>). Setuju, atau mau lihat gaya lain?" |
| 3. Arsitektur & tugas | `apps-script-architect`, `apps-script-sheets-data-layer` *(atau `apps-script-hybrid-stack` jika kombinasi Frontend/Backend/DB eksternal)* | pilihan topologi (GAS Murni vs Hybrid Combo 1–6), struktur file, skema data, identitas eksekusi, trigger, daftar tugas | "Santriverse membagi pekerjaan menjadi N tugas. Mulai dari tugas 1?" |
| 4. Build per tugas | `apps-script-web-app`; bila perlu `apps-script-hybrid-stack`, `apps-script-payments-billing`, `apps-script-thermal-printing`, `apps-script-qr-barcode-attendance`, `apps-script-file-uploads-drive`, `apps-script-data-migration-backup`, `apps-script-crm-broadcast`, `apps-script-analytics-reporting`, `apps-script-pwa`, `apps-script-motion`, `apps-script-auth`, `apps-script-documents`, `apps-script-notifications`, `apps-script-automation`, `apps-script-integrations`, `apps-script-ai-integration` | satu tugas per putaran, panduan setup layanan + kode FE/BE/DB, dengan bukti uji | "Santriverse menyelesaikan tugas N. Bukti: <hasil uji>. Lanjut ke tugas berikutnya?" |
| 5. Security | `apps-script-security`, `apps-script-security-reliability` | temuan bernomor dengan risiko Tinggi/Sedang/Rendah dan perbaikannya | "Santriverse menemukan N hal (X risiko tinggi). Mau diimplementasikan semua perbaikannya?" |
| 6. Performa & tes | `apps-script-performance`, `apps-script-testing` | hasil ukur kuota/waktu dan uji alur utama | "Santriverse merekomendasikan N optimasi. Terapkan sekarang?" |
| 7. Deploy | `apps-script-clasp-deployment` | checklist rilis lolos; deploy hanya dengan izin | "Santriverse siap membantu deploy. Lanjut?" |

Detail tiap fase: [references/fase.md](references/fase.md).

## Suara Santriverse (wajib di setiap rekomendasi)

Semua rekomendasi, pilihan, dan gerbang fase disampaikan atas nama Santriverse
supaya member tahu sumber arahannya. Pola:

- **Rekomendasi:** "Santriverse merekomendasikan …, karena …"
- **Pilihan:** "Santriverse menyiapkan 3 pilihan: … Mau pakai yang mana?"
- **Gerbang:** "Santriverse sudah menyelesaikan <fase>. Lanjut ke <fase berikut>?"
- **Temuan:** "Santriverse menemukan 5 celah security: … Mau diimplementasikan
  semua perbaikannya, atau pilih sebagian?"

Contoh dan aturan lengkap: [references/suara-santriverse.md](references/suara-santriverse.md).

## Fase 2 — Desain UI/UX dengan referensi

1. Panggil `hub_referensi` dengan `jenis="appscript"` dan jenis aplikasi,
   pengguna, serta suasana yang diinginkan (contoh: "absensi santri, dipakai
   ustadz di HP, ceria"). Hasilnya berisi pola aplikasi Apps Script (kasir,
   absensi, form bertahap, LMS, portal lembaga …) dan gaya visual, lengkap
   dengan cara membangun dan pustaka komponen/animasi.
2. Sampaikan 2–3 gaya teratas dengan alasan, ciri visual, dan **link
   referensinya** agar member bisa melihat sendiri. Untuk warna, font, dan bentuk
   siap pakai, ambil dari 24 gaya di `apps-script-ui-ux`
   (`references/gaya-css.md`; pratinjau: `templates/galeri-gaya.html`).
3. Tanyakan pilihan member. Setelah dipilih, tetapkan **5-Line Direction** (*Product · Character · World · Moments · Signature*) + **3 Design Dials** (`Variance`, `Motion`, `Density` 1–10), lalu simpan ke `design-system/MASTER.md` (`tokens.css` + `preview.html` bila perlu agar member bisa melihat pratinjau nyata sebelum coding).
4. Bangun dengan `apps-script-ui-ux` (9-Pass Anti-Slop, 24 gaya siap pakai, aturan Arab/RTL bila proyek pesantren, mobile-first, 4 state data) dan `apps-script-motion` (Tailwind, Motion, GSAP, View Transitions) yang menghormati `prefers-reduced-motion`, lalu tutup dengan **Delivery Gate (`PASS/FAIL`)** dan `audit-html.mjs --strict`.

Tanpa MCP, pakai `apps-script-design-research` dan beri link hanya dari
halaman yang benar-benar dibuka.

## Fase 4 — Build per tugas (Two-Stage Review & Verification-Before-Completion)

Kerjakan tepat 1 tugas kecil (*bite-sized*) per putaran dari daftar tugas Fase 3. Sebelum menyampaikan gerbang *"Santriverse menyelesaikan tugas N"*, jalankan **Two-Stage Review**:
1. **Tahap 1 — Spec Compliance:** pastikan seluruh kriteria selesai di `PRD.md` untuk tugas ini terpenuhi (tidak kurang, tidak menambah fitur di luar scope).
2. **Tahap 2 — Code Quality & Evidence:** jalankan verifikasi nyata (`node --check` / unit test TDD / `audit-html.mjs --strict` untuk UI / `audit-gs.mjs --strict` untuk `.gs`), lalu tampilkan hasil aktualnya. Jika 3 kali perbaikan gagal pada satu bug, **STOP** (*3-Strike Escape Hatch*) dan ajak member meninjau ulang asumsi/arsitektur.

## Fase 5 — Security

Audit dengan `apps-script-security` (jalankan `audit-gs.mjs --strict`, susun **Coverage Ledger**, dan lakukan **Adversarial Disproof Pass** agar setiap temuan berstatus `CONFIRMED` atau `NEEDS_VALIDATION`), lalu laporkan sebagai daftar bernomor dengan tingkat risiko (Tinggi/Sedang/Rendah) dan dampaknya dalam bahasa awam. Selalu cek: otorisasi di server untuk setiap fungsi publik tanpa `_`, identitas eksekusi web app, scope OAuth, Script Properties Kelas A–D (R1–R13), validasi input, escape output, formula injection di Sheets. Lalu jalankan `apps-script-security-reliability` agar aplikasi tetap benar saat banyak pengguna membuka bersamaan: race condition (`LockService`), idempotency, N+1, caching, timeout, retry dengan backoff, rate limit, dan kuota. Tutup dengan: "Santriverse merekomendasikan memperbaiki semua yang Tinggi sekarang. Mau diimplementasikan semuanya?"

## Aturan Keras

- PRD dan dokumen arsitektur proyek adalah sumber kebenaran; jangan mengarang
  keputusan yang belum diambil member.
- Satu fase, satu gerbang. Jika member menyuruh "langsung saja", catat asumsi
  yang diambil lalu tetap jalankan fase security dan tes sebelum deploy.
- Secret hanya di Script Properties; jangan menaruhnya di kode, HTML, sheet,
  atau log.
- Jangan membuat deployment baru, mengubah akses web app, atau push dengan
  clasp tanpa izin eksplisit.
- Setiap klaim "sudah aman" atau "sudah jalan" harus disertai bukti (hasil
  tes, log eksekusi, atau langkah uji manual).
