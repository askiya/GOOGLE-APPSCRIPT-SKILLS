# Panduan Step-by-Step Combo 4 — Cloudflare Edge Turbo (Pages + Worker + KV Cache + R2 + GAS)

**Arsitektur:**
```text
Browser / HP User (https://app.domainmu.com)
  │
  ├── UI Statis ──────────────────► Cloudflare Pages (Global CDN, bandwidth unlimited)
  ├── Gambar / Aset Publik ───────► Cloudflare R2 (10 GB gratis, ZERO egress fee!)
  └── API (https://api.domainmu.com)
        ▼
  Cloudflare Worker (Reverse Proxy + CORS + Rate Limit + KV Cache 1 GB)
        │  Cache HIT (<50ms) -> langsung balik ke browser (0 call ke GAS!)
        │  Cache MISS / POST -> teruskan ke GAS + sisipkan _proxySecret di query/body
        ▼
  Google Apps Script (Kode.gs — verifikasi _proxySecret!)
        │
        ▼
  Database (Supabase / Firestore / Google Sheets) + Google Drive
```

**Kapan pilih Combo 4:** Trafik publik tinggi (bisa menampung ~10.000 user/hari dengan cache-hit 80%), ingin **menyembunyikan URL mentah `/exec` GAS** di balik domain `api.domainmu.com`, butuh CORS rapi + rate limit di edge, serta banyak gambar produk (zero egress via R2).

---

## Langkah 1 — Siapkan Akun Cloudflare & Wrangler CLI

1. Daftar/login gratis di [dash.cloudflare.com](https://dash.cloudflare.com).
2. Di komputer lokal (butuh Node.js LTS), login ke Wrangler:
   ```bash
   npx wrangler login
   ```
   Browser akan terbuka untuk konfirmasi izin Cloudflare.

---

## Langkah 2 — Buat KV Namespace (Edge Cache) & R2 Bucket (Opsional untuk Gambar)

1. Buat KV Namespace lewat terminal:
   ```bash
   npx wrangler kv namespace create CACHE
   ```
   Catat nilai `id` yang dicetak di terminal.
2. *(Opsional untuk gambar publik)* Di dashboard Cloudflare → menu **R2 Object Storage → Create bucket** (misal `aset-toko`):
   - Buka tab **Settings** bucket → aktifkan **Public Development URL** (`r2.dev`) atau sambungkan **Custom Domain** (misal `cdn.domainmu.com`).
   - File yang diunggah ke R2 dapat diakses publik lewat HTTPS dengan **biaya egress $0**.

---

## Langkah 3 — Siapkan & Deploy Cloudflare Worker Proxy

1. Buat folder `worker/` lalu salin kode dari [`templates/cloudflare-worker-proxy.js`](../templates/cloudflare-worker-proxy.js) menjadi `worker/src/index.js`.
2. Buat file `worker/wrangler.toml`:
   ```toml
   name = "gas-api-proxy"
   main = "src/index.js"
   compatibility_date = "2026-01-01"

   [[kv_namespaces]]
   binding = "CACHE"
   id = "TEMPEL_ID_KV_DARI_LANGKAH_2"
   ```
3. **Simpan rahasia di Cloudflare Secret (jangan ditulis di `wrangler.toml`!):**
   ```bash
   cd worker
   npx wrangler secret put GAS_WEB_APP_URL
   # Tempel URL https://script.google.com/macros/s/.../exec milikmu

   npx wrangler secret put API_SECRET
   # Tempel secret acak 32+ karakter (HARUS sama dengan PROXY_SECRET di GAS!)
   ```
4. **Deploy Worker:**
   ```bash
   npx wrangler deploy
   ```
   Catat URL Worker yang muncul (misal `https://gas-api-proxy.<subdomain>.workers.dev`), atau sambungkan ke custom domain `api.domainmu.com` di menu **Workers & Pages → Settings → Domains & Routes**.

---

## Langkah 4 — Verifikasi `_proxySecret` di Backend GAS

> **PENTING (Perbedaan Kunci di GAS):** Apps Script `doGet(e)` dan `doPost(e)` **tidak bisa membaca HTTP request header**! Karena itu, `templates/cloudflare-worker-proxy.js` mengirimkan secret secara aman via parameter query `_proxySecret` (dari Worker server-side ke GAS — **tidak pernah terekspos ke browser**).

1. Di editor Apps Script → **⚙️ Setelan Proyek → Properti Skrip**, tambahkan:
   - `PROXY_SECRET` = *(nilai acak yang SAMA PERSIS dengan `API_SECRET` di Worker)*
   - `REQUIRE_PROXY_SECRET` = `true`
2. Di [`templates/gas-rest-router.js`](../templates/gas-rest-router.js), mekanisme `verifyProxySecret_(e)` sudah siap pakai menggunakan perbandingan waktu-konstan (`constantTimeEqual_`):
   - Request langsung ke URL `/exec` tanpa `_proxySecret` yang cocok otomatis ditolak (`403 FORBIDDEN`).
   - Request yang lewat Cloudflare Worker lolos otomatis.
3. **Deploy ulang GAS dengan Versi Baru** (`Execute as: Me`, `Who has access: Anyone`).

---

## Langkah 5 — Sambungkan Frontend di Cloudflare Pages ke Worker

1. Di `config.js` frontend, arahkan `GAS_API_URL` ke **URL Cloudflare Worker**, bukan ke `script.google.com`:
   ```javascript
   window.APP_CONFIG = {
     GAS_API_URL: 'https://gas-api-proxy.subdomain-anda.workers.dev',
   };
   ```
2. Karena Worker sudah mengembalikan header CORS lengkap (termasuk preflight `OPTIONS`), frontend bebas memakai `fetch()` standar maupun `gas-client.js`.
3. Deploy folder frontend ke **Cloudflare Pages** (Connect to Git → auto-deploy tiap `git push`).

---

## Langkah 6 — Uji Cache HIT/MISS, Rate Limit, dan Proteksi Proxy

1. **Uji `X-Cache: MISS` → `HIT`:**
   Buka DevTools → tab Network, panggil `GET https://worker-url/?action=produk.list`:
   - Request ke-1: response header **`X-Cache: MISS`** (ambil dari GAS, ±1–2 detik).
   - Request ke-2 (dalam 5 menit): response header **`X-Cache: HIT`** (dari KV edge, **<100 ms**, 0 kuota GAS terpakai!).
2. **Uji proteksi akses langsung ke GAS:**
   Buka URL mentah `https://script.google.com/macros/s/.../exec?action=produk.list` langsung di browser tanpa `_proxySecret` → harus ditolak dengan `{"ok":false,"error":{"code":"FORBIDDEN",...}}`.
3. **Perhatikan batas KV Write:**
   Cloudflare KV free plan membatasi **1.000 write/hari**. Jangan pakai KV write per-request untuk rate limiting ketat jika trafik ribuan; gunakan TTL cache panjang (5–30 menit) atau Cloudflare WAF Rate Limiting rules bawaan dashboard untuk proteksi IP gratis tanpa memakan kuota KV write!
