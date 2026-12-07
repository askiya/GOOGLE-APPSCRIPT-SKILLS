---
name: apps-script-hybrid-stack
description: Design and build 3-layer hybrid architectures for Google Apps Script combining Frontend (GitHub/Cloudflare Pages, Vercel, Next.js/Vite/Astro), Backend (GAS Pure REST API via ContentService, Cloudflare Workers, Upstash QStash), and Database/Storage (Sheets, Supabase, Firebase Firestore, Turso, Neon, MongoDB, Upstash Redis, Cloudflare R2, Drive). Includes 6 $0 free-tier combinations with Indonesian step-by-step setup guides, CORS-safe fetch templates, RLS/Rules, migration, and quota monitoring. Do not use for pure Workspace-only scripts.
---

# Apps Script Hybrid Stack

## Goal

Jadikan Google Apps Script mampu membangun aplikasi web modern berskala besar dengan **kombinasi 3 lapis (Frontend + Backend + Database/Storage)** pada tier gratis ($0), lengkap dengan **panduan langkah-demi-langkah** cara setup setiap layanan, cara menghubungkannya, template kode siap pakai, migrasi data, dan pemantauan kuota.

## Inputs to establish

1. **Pola saat ini:** proyek baru, GAS murni (`HtmlService` + Sheets), atau sudah hybrid.
2. **Kebutuhan Frontend:** cukup `HtmlService` internal, atau butuh domain kustom, tanpa iframe, cepat di HP / PWA, atau framework modern (Next.js/Vite/Astro)?
3. **Profil Data:** estimasi jumlah baris/dokumen, butuh relasi SQL (JOIN/agregasi), butuh live realtime (`onSnapshot`), atau multi-tenant?
4. **Skala & Aset:** estimasi pengguna aktif harian, jenis file (gambar publik vs PDF/dokumen privat di Drive).
5. **Beban Proses:** apakah ada job berat mendekati/melebihi batas 6 menit GAS?
6. **Anggaran & Kendala:** wajib Rp 0 ($0 free-tier) atau boleh naik ke tier berbayar bila tumbuh; apakah proyek komersial (penting untuk syarat lisensi Vercel Hobby).

## Mode Satu File (dari ekstensi Santri Skills)

Bila prompt menyebut **MODE SATU FILE**, baca [references/mode-satu-file-database-gs.md](references/mode-satu-file-database-gs.md) dan hasilkan hanya `Database.gs`. Abaikan *Workflow* dan *Required output* di bawah.

## Workflow

1. **Identifikasi bottleneck atau target kombinasi:** apakah yang perlu di-offload adalah **Frontend** (tanpa iframe/PWA/CDN), **Database** (skala/SQL/realtime), **Edge Proxy & Cache** (sembunyikan `/exec`, kurangi call GAS), **Storage** (gambar publik zero-egress), atau **Antrean Job** (>6 menit)?
2. **Pilih 1 dari 6 Kombinasi 3-Lapis** pada tabel di bawah — buka [references/panduan-kombinasi-frontend-backend-db.md](references/panduan-kombinasi-frontend-backend-db.md) untuk decision tree lengkap dan perbandingan arsitektur.
3. **Verifikasi kuota free-tier & hitung headroom:** cek [references/free-tier-quota-matrix.md](references/free-tier-quota-matrix.md), lalu hitung `kuota ÷ pemakaian per user = estimasi max user/hari`. Selalu ingatkan member untuk cek dokumentasi resmi penyedia jika kuota berubah.
4. **Muat panduan step-by-step Combo yang dipilih** (berbahasa Indonesia, klik menu per menu, lengkap contoh kode FE + BE + DB + tes koneksi) dari bagian *Panduan Step-by-Step per Kombinasi* di bawah.
5. **Terapkan arsitektur & template kode:**
   - Pasang kontrak API backend (`templates/gas-rest-router.js`) + adapter database yang sesuai (`templates/*.js`).
   - Pasang client frontend CORS-safe (`templates/frontend-gas-client.js`) atau proxy edge (`templates/cloudflare-worker-proxy.js`).
6. **Validasi keamanan batas layanan:** kunci rahasia hanya di `Script Properties`, browser hanya boleh **baca** lewat RLS/Security Rules (semua **tulis** bisnis vital lewat GAS), dan verifikasi token/secret di server.
7. **Rencanakan migrasi & monitoring:** gunakan [references/migration-checklist.md](references/migration-checklist.md) jika pindah dari Sheets lama, dan [references/quota-monitor-template.md](references/quota-monitor-template.md) untuk peringatan dini di 70% / 90% / 100%.

## 6 Kombinasi 3-Lapis Siap Pakai (Frontend + Backend + Database)

| Combo | Frontend | Backend & Edge | Database & Storage | Cocok Untuk | Panduan Step-by-Step |
|:---|:---|:---|:---|:---|:---|
| **Combo 1 — GAS Decoupled PWA** | GitHub Pages / Cloudflare Pages (HTML/CSS/JS + PWA) | GAS Pure REST API (`doGet`/`doPost` + `ContentService`) | Google Sheets + Google Drive | Pemula, bebas iframe GAS, installable PWA, domain sendiri, Rp 0 | [panduan-combo-1-decoupled-sheets.md](references/panduan-combo-1-decoupled-sheets.md) |
| **Combo 2 — GAS + Supabase Relational** | Cloudflare Pages / GitHub Pages / Vercel (baca langsung via RLS) | GAS REST API (tulis aman via `service_role`, PDF, WA/Email, keep-alive) | Supabase PostgreSQL + Supabase Storage / Drive | Sekolah, kasir, tagihan, ERP, data relasional SQL & Auth | [panduan-combo-2-supabase-hybrid.md](references/panduan-combo-2-supabase-hybrid.md) |
| **Combo 3 — GAS + Firebase Realtime** | Cloudflare Pages / GitHub Pages (baca live `onSnapshot`) | GAS REST API (tulis via Service Account JWT, validasi, Drive/PDF) | Cloud Firestore (Spark) + Google Drive | Antrean, absensi live, katalog, dashboard realtime | [panduan-combo-3-firebase-hybrid.md](references/panduan-combo-3-firebase-hybrid.md) |
| **Combo 4 — Cloudflare Edge Turbo** | Cloudflare Pages (CDN global) | Cloudflare Worker + KV Cache (proxy, hide `/exec`, CORS, rate limit) + GAS | Supabase / Firestore / Sheets + **Cloudflare R2** (aset zero-egress) | Katalog publik, trafik tinggi (~10K user/hari), banyak gambar | [panduan-combo-4-cloudflare-turbo.md](references/panduan-combo-4-cloudflare-turbo.md) |
| **Combo 5 — Multi-Tenant & Heavy Job** | Cloudflare Pages | GAS + **Upstash Redis** (cache/session) + **Upstash QStash** (job >6 menit) | **Turso** (500 DB SQLite) atau **Neon PostgreSQL** / Supabase RLS | SaaS multi-tenant (laundry/toko/cabang), blast massal / rapor massal | [panduan-combo-5-6-scale-modern.md](references/panduan-combo-5-6-scale-modern.md) |
| **Combo 6 — Modern FE + GAS Backend** | **Next.js / Vite / Astro** (Cloudflare Pages / Vercel) | GAS REST API (+ optional Pages Functions / Route Handler BFF) | Neon PostgreSQL / Supabase / Sheets + Drive | UI modern React/Tailwind/shadcn, jembatan bertahap ke Monorepo | [panduan-combo-5-6-scale-modern.md](references/panduan-combo-5-6-scale-modern.md) |

> **Catatan pola komponen tunggal (Pattern A–H):** Jika hanya perlu menukar 1 layanan backend (Firestore, Supabase, Cloudflare, Turso, Upstash, MongoDB Atlas, Neon, Vercel), rujuk [references/hybrid-architecture-patterns.md](references/hybrid-architecture-patterns.md).

## Aturan Non-Negotiable Hybrid GAS

1. **CORS-Safe `fetch()` ke GAS:** Kirim `POST` dari browser memakai `Content-Type: text/plain;charset=utf-8` (body tetap `JSON.stringify(...)`) dan `redirect: 'follow'` agar browser tidak mengirim preflight `OPTIONS` yang ditolak GAS.
2. **GAS Tidak Bisa Baca HTTP Request Header:** `doGet(e)` dan `doPost(e)` tidak mengekspos header HTTP (seperti `Authorization` atau `X-API-Key`). Kirim token sesi atau shared proxy secret melalui body JSON (`_token`, `_proxySecret`) atau query parameter untuk `GET`, lalu validasi di server dengan perbandingan waktu-konstan.
3. **Pola Baca-Langsung, Tulis-Lewat-GAS (Combo 2 & 3):** Browser hanya boleh `SELECT`/baca langsung ke Supabase (RLS) atau Firestore (`allow write: if false`). Semua operasi tulis bisnis vital (`INSERT`/`UPDATE`/`DELETE`), unggah Drive, cetak PDF, dan notifikasi WA/Email wajib lewat GAS dengan kredensial server.
4. **Zero Literal Secrets:** Simpan semua `SUPABASE_SERVICE_KEY`, private key Firebase, `TURSO_AUTH_TOKEN`, `UPSTASH_REDIS_REST_TOKEN`, `PROXY_SECRET`, dan `SESSION_SECRET` hanya di `PropertiesService.getScriptProperties()`. Jangan pernah taruh di frontend, Sheets, atau Git.
5. **Adapter Berbasis Domain:** Setiap layanan eksternal dibungkus modul adapter tersendiri (`getSiswa`, `simpanTransaksi`), bukan memanggil `UrlFetchApp` langsung di handler. Gunakan `muteHttpExceptions: true`, cek status HTTP eksplisit, dan retry dengan *capped exponential backoff*.
6. **Idempoten & Terukur:** Gunakan stable ID / upsert untuk semua penulisan, catat metrik kuota, dan jadwalkan trigger ping 6 hari sekali khusus untuk Supabase free-tier agar proyek tidak auto-pause.

## Template Kode Siap Pakai (`templates/`)

- `templates/gas-rest-router.js` — Router `doGet`/`doPost` Pure REST API (`ContentService`) + envelope `{ ok, data, error, meta }` + cek `_proxySecret` + pemisahan adapter.
- `templates/frontend-gas-client.js` — Helper `fetch()` CORS-safe (`text/plain` + `redirect: 'follow'`), timeout, retry, dan cache lokal SWR untuk frontend statis / PWA / Vite / Next.js.
- `templates/cloudflare-worker-proxy.js` — Cloudflare Worker reverse proxy + KV cache + rate limit + CORS + kirim `_proxySecret` secara kompatibel dengan GAS (query/body, bukan header).
- `templates/firebase-adapter.js` — Firestore REST API via Service Account JWT.
- `templates/supabase-adapter.js` — Supabase PostgREST (`anon` / `service_role`).
- `templates/turso-adapter.js` — Turso libSQL HTTP API.
- `templates/upstash-adapter.js` — Upstash Redis REST + QStash job queue.
- `templates/mongodb-adapter.js` — MongoDB Atlas Data API.
- `templates/neon-adapter.js` — Neon serverless SQL-over-HTTP driver.
- `templates/vercel-edge-proxy.js` — Vercel Edge Function proxy (khusus non-komersial di Hobby plan).

## Required output

Setiap kali merekomendasikan atau merancang Hybrid Stack, berikan:
1. **Kombinasi 3-lapis terpilih (Frontend + Backend + Database/Storage)** beserta alasan dan alternatif yang ditolak.
2. **Diagram alur data** (mana alur baca, mana alur tulis, di mana letak kredensial).
3. **Panduan setup langkah-demi-langkah** yang operasional (menu yang diklik, kunci yang diambil, cara pasang di Script Properties & config frontend, dan cara tes koneksi).
4. **Kode implementasi** (router GAS, adapter DB, client frontend / worker proxy) yang mengikuti aturan di atas.
5. **Perhitungan headroom kuota free-tier** + setup monitoring ambang 70% / 90% / 100%.
6. **Rencana migrasi** (jika upgrade dari Sheets lama) dan **jalur naik kelas** (upgrade tier atau pindah ke Monorepo saat skala melampaui batas).

## Handoff

- `apps-script-web-app` — detail routing, kontrak `doGet`/`doPost`, dan state UI klien.
- `apps-script-pwa` — audit kelayakan PWA, `manifest.json`, dan service worker.
- `apps-script-auth` — autentikasi HMAC session, peran (RBAC), dan kepemilikan record.
- `apps-script-security` — audit keamanan menyeluruh (RLS, secrets, XSS, webhook).
- `apps-script-performance` — batching, caching berlapis, dan profil latensi.
- `apps-script-clasp-deployment` — rilis GAS via `clasp` dan checklist deployment.

## References

- [references/mode-satu-file-database-gs.md](references/mode-satu-file-database-gs.md) — pindah Sheets ke Supabase lewat ekstensi Santri Skills, hasilnya satu file `Database.gs`.
- [references/panduan-kombinasi-frontend-backend-db.md](references/panduan-kombinasi-frontend-backend-db.md) — peta pemilihan 6 kombinasi 3-lapis & aturan teknis GAS REST.
- [references/panduan-combo-1-decoupled-sheets.md](references/panduan-combo-1-decoupled-sheets.md) — tutorial step-by-step Combo 1 (GitHub/Cloudflare Pages + GAS REST + Sheets).
- [references/panduan-combo-2-supabase-hybrid.md](references/panduan-combo-2-supabase-hybrid.md) — tutorial step-by-step Combo 2 (Frontend + GAS + Supabase PostgreSQL RLS).
- [references/panduan-combo-3-firebase-hybrid.md](references/panduan-combo-3-firebase-hybrid.md) — tutorial step-by-step Combo 3 (Frontend + GAS + Firebase Firestore Realtime).
- [references/panduan-combo-4-cloudflare-turbo.md](references/panduan-combo-4-cloudflare-turbo.md) — tutorial step-by-step Combo 4 (Cloudflare Pages + Worker/KV + GAS + R2).
- [references/panduan-combo-5-6-scale-modern.md](references/panduan-combo-5-6-scale-modern.md) — tutorial step-by-step Combo 5 (Upstash + Turso/Neon) & Combo 6 (Next.js/Vite/Astro + GAS).
- [references/hybrid-architecture-patterns.md](references/hybrid-architecture-patterns.md) — katalog teknis Pattern A–H & komposisi.
- [references/free-tier-quota-matrix.md](references/free-tier-quota-matrix.md) — matriks batas kuota free-tier & rumus headroom.
- [references/migration-checklist.md](references/migration-checklist.md) — panduan migrasi aman dari Sheets ke DB eksternal.
- [references/quota-monitor-template.md](references/quota-monitor-template.md) — template monitor kuota 70% / 90% / 100%.

## Santriverse delivery

Di dalam Santriverse/SantriHub, ikuti alur `apps-script-builder`: sampaikan rekomendasi sebagai *"Santriverse merekomendasikan Combo X (Frontend … + Backend … + Database …) untuk …, karena …"*, jelaskan konsekuensi dan batas gratisnya dalam Bahasa Indonesia yang mudah dipahami, lalu tutup dengan *"Santriverse menyiapkan 2–3 pilihan kombinasi ini: … Mau pakai yang mana?"*
