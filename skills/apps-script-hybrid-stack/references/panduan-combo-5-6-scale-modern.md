# Panduan Step-by-Step Combo 5 (Multi-Tenant & Heavy Job) & Combo 6 (Modern Frontend + GAS)

Dokumen ini mencakup panduan operasional untuk 2 kombinasi tingkat menengah–lanjutan:
- **Combo 5:** Aplikasi multi-tenant (banyak cabang/toko) atau proses berat >6 menit (**Upstash Redis/QStash + Turso / Neon + GAS**).
- **Combo 6:** Frontend modern berbasis **Next.js / Vite / Astro** yang memakai GAS sebagai backend — sekaligus jembatan mulus bila suatu saat ingin naik kelas ke **Pedoman Monorepo Santriverse**.

---

## Bagian A — Combo 5: Multi-Tenant & Heavy Job (>6 Menit)

```text
Frontend (Cloudflare Pages)
   │
   ▼
GAS REST API (Kode.gs)
   ├── Cache / Session / Rate Limit ──► Upstash Redis (REST API, 500K cmd/bln)
   ├── Job Panjang (>6 menit) ────────► Upstash QStash (callback berkala ke GAS doPost)
   └── Database Multi-Tenant / SQL ───► Turso (500 DB SQLite) atau Neon PostgreSQL
```

### Langkah 5.1 — Pasang Upstash Redis & QStash (Antrean Job > 6 Menit)
1. Daftar gratis di [console.upstash.com](https://console.upstash.com).
2. **Untuk Redis (Cache & Session):**
   - Klik **Redis → Create Database** → pilih region **`ap-southeast-1` (Singapore)**.
   - Di halaman detail database, salin **REST URL** (`UPSTASH_REDIS_REST_URL`) dan **REST Token** (`UPSTASH_REDIS_REST_TOKEN`).
3. **Untuk QStash (Pecah Job >6 Menit seperti Cetak 500 Rapor / Blast WA):**
   - Buka tab **QStash** di dashboard Upstash → salin `QSTASH_TOKEN` (dan `QSTASH_CURRENT_SIGNING_KEY` bila perlu).
4. Simpan semua kredensial di **GAS Script Properties**:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `QSTASH_TOKEN`
   - `QSTASH_CALLBACK_SECRET` *(secret acak buatan sendiri yang dikirim di payload/query karena GAS tidak baca header QStash)*
5. Pasang [`templates/upstash-adapter.js`](../templates/upstash-adapter.js) di proyek GAS.
6. **Pola pecah job anti-timeout (maks 4 menit/potongan):**
   - Request pertama memproses batch 1 (misal baris 1–50), menyimpan `cursor = 50` di Redis/Properties, lalu memanggil `qstashPublish(GAS_EXEC_URL + '?action=job.lanjut&_qsecret=' + secret, { jobId, cursor: 50 })`.
   - QStash otomatis memanggil balik `doPost` GAS untuk memproses batch 51–100, dan seterusnya sampai selesai — dengan retry otomatis jika gagal!

### Langkah 5.2 — Pilih Database SQL Combo 5 (Turso vs Neon)

#### Opsi 5A — Turso (Ideal untuk Multi-Tenant: 1 Cabang = 1 Database, Gratis hingga 500 DB)
1. Daftar di [turso.tech](https://turso.tech), install Turso CLI, lalu buat database:
   ```bash
   turso auth login
   turso db create toko-cabang-01 --location sin
   turso db show toko-cabang-01 --url
   turso db tokens create toko-cabang-01
   ```
2. Simpan di **GAS Script Properties**:
   - `TURSO_DB_URL` = *(ubah awalan `libsql://` menjadi `https://`)*
   - `TURSO_AUTH_TOKEN` = *(token dari CLI)*
3. Pasang [`templates/turso-adapter.js`](../templates/turso-adapter.js) di GAS → uji query `SELECT 1` via fungsi tes di editor Apps Script.

#### Opsi 5B — Neon PostgreSQL (Ideal untuk PostgreSQL Murni + Database Branching)
1. Daftar gratis di [neon.tech](https://neon.tech) → klik **New Project** → pilih region **Singapore (`ap-southeast-1`)**.
2. Buka **Connection Details**, salin connection string `postgresql://USER:PASS@HOST/DB?sslmode=require`.
3. Simpan di **GAS Script Properties**:
   - `NEON_HOST` = *(hostname Neon, misal `ep-xxx.ap-southeast-1.aws.neon.tech`)*
   - `NEON_CONNECTION_STRING` = *(connection string lengkap)*
4. Pasang [`templates/neon-adapter.js`](../templates/neon-adapter.js) (menggunakan Neon SQL-over-HTTP endpoint karena GAS tidak mendukung koneksi TCP langsung) → uji query `SELECT NOW()`.

---

## Bagian B — Combo 6: Modern Frontend (Next.js / Vite / Astro) + GAS Backend

```text
Browser / HP User
  │
  ▼
Modern Frontend (Next.js / Vite / Astro — Tailwind v4 + shadcn/ui)
  │  Deploy di Cloudflare Pages (komersial gratis) atau Vercel (Hobby = non-komersial saja!)
  │  Pilihan koneksi:
  │   - Langsung (Vite/Static): gas-client.js (CORS-safe text/plain) -> GAS /exec
  │   - BFF / Server Proxy (Next.js Route Handler / CF Pages Function): rahasiakan URL /exec!
  ▼
Google Apps Script Backend (Pure REST API + Google Drive / Docs / Email / WA)
  │
  ▼
Database (Supabase / Neon / Sheets)
```

### Langkah 6.1 — Siapkan Proyek Frontend Modern
- **Untuk Vite (React / Vanilla TS) atau Astro (paling ringan untuk Cloudflare Pages):**
  ```bash
  npm create vite@latest web-frontend -- --template react-ts
  cd web-frontend
  npm install
  ```
- **Untuk Next.js App Router (sejalur dengan `PEDOMAN MONOREPO` Santriverse):**
  ```bash
  npx create-next-app@latest web-frontend --ts --tailwind --app
  ```

### Langkah 6.2 — Atur Environment Variables (Jangan Hardcode URL/Secret!)
1. Buat file `.env.local` (pastikan ada di `.gitignore`) dan `.env.example` (tanpa nilai asli):
   - Jika frontend langsung memanggil GAS (SPA statis / Vite):
     ```bash
     VITE_GAS_API_URL=https://script.google.com/macros/s/GANTI_ID_DEPLOY/exec
     ```
   - Jika memakai **BFF / Server Proxy** (Next.js Route Handler `app/api/gas/route.ts` atau Cloudflare Pages Function `functions/api/gas.js`) — **lebih aman karena URL `/exec` & `PROXY_SECRET` tidak terlihat di browser**:
     ```bash
     GAS_API_URL=https://script.google.com/macros/s/GANTI_ID_DEPLOY/exec
     GAS_PROXY_SECRET=ISI_SECRET_YANG_SAMA_DENGAN_GAS_SCRIPT_PROPERTIES
     ```

### Langkah 6.3 — Contoh Next.js / Pages Function BFF Proxy (`app/api/gas/route.ts`)
```typescript
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const payload = await request.json();
  const gasUrl = new URL(process.env.GAS_API_URL!);
  gasUrl.searchParams.set('_proxySecret', process.env.GAS_PROXY_SECRET || '');

  const res = await fetch(gasUrl.toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    redirect: 'follow',
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.ok ? 200 : 502 });
}
```
> Di frontend React/Next.js, komponen cukup memanggil `fetch('/api/gas', { method: 'POST', body: JSON.stringify({ action: '...', payload }) })` — bebas CORS, URL GAS tersembunyi, dan siap pakai Tailwind v4 + shadcn/ui + Motion!

### Langkah 6.4 — Deploy Frontend Modern
- **Cloudflare Pages (Rekomendasi — gratis untuk proyek komersial):**
  - Hubungkan repo GitHub → pilih preset framework (Vite: output `dist`, Astro: output `dist`, Next.js: gunakan `@cloudflare/next-on-pages` atau static export `out`).
  - Masukkan variabel env di **Settings → Environment variables**.
- **Vercel (Khusus proyek pribadi/non-komersial di Hobby plan):**
  - Import repo GitHub → tambahkan env vars di **Settings → Environment Variables** → Deploy. *(Catatan: untuk aplikasi komersial/jualan, gunakan Cloudflare Pages atau Vercel Pro.)*

### Langkah 6.5 — Peta Naik Kelas ke Monorepo Penuh
Keunggulan terbesar Combo 6: saat suatu hari jumlah pengguna atau kebutuhan SLA melampaui batas Google Apps Script, **Frontend (Next.js/Tailwind/shadcn) dan Database (Supabase/Neon) tidak perlu ditulis ulang!** Kamu cukup memindahkan endpoint `app/api/gas/route.ts` menjadi API Route + Prisma/Supabase langsung mengikuti paket **`PEDOMAN MONOREPO`** Santriverse.
