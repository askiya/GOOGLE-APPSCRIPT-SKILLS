# Panduan Step-by-Step Combo 2 — Frontend Statis + GAS REST API + Supabase PostgreSQL

**Arsitektur (Pola Hybrid Read-Direct, Write-via-GAS):**
```text
Browser / HP User (Cloudflare Pages / GitHub Pages / Vercel)
  │
  ├── BACA CEPAT (<200ms) ─────────► Supabase PostgreSQL (anon key + RLS SELECT saja)
  │
  └── TULIS / PDF / WA / DRIVE ────► GAS Pure REST API (doPost)
                                        │  validasi + RBAC + service_role key (Script Properties)
                                        ├──► Supabase PostgreSQL (INSERT / UPDATE / DELETE)
                                        └──► Google Drive / Docs PDF / Gmail / WA Fonnte
```

**Kapan pilih Combo 2:** Data sudah besar/relasional (JOIN antar tabel: siswa, kelas, tagihan, transaksi, stok), butuh kecepatan baca instan, butuh Auth 50K MAU gratis, tetapi tetap ingin kekuatan GAS untuk Drive, PDF, Email/WA, dan trigger terjadwal.

---

## Langkah 1 — Buat Proyek & Tabel di Supabase

1. Buka [supabase.com](https://supabase.com) → daftar/login → klik **New project**.
2. Pilih **Organization**, isi **Project name**, buat **Database Password** yang kuat (simpan di password manager), dan pilih **Region: Southeast Asia (Singapore)** agar latensi dari Indonesia rendah.
3. Tunggu ±2 menit sampai status proyek hijau.
4. Buka menu **SQL Editor** di sidebar kiri → klik **New query** → jalankan skrip SQL idempoten (aman dijalankan ulang):
   ```sql
   -- 1. Buat tabel contoh (sesuaikan dengan PRD)
   CREATE TABLE IF NOT EXISTS public.produk (
     id TEXT PRIMARY KEY,
     nama TEXT NOT NULL,
     harga INTEGER NOT NULL CHECK (harga >= 0),
     stok INTEGER NOT NULL DEFAULT 0,
     aktif BOOLEAN NOT NULL DEFAULT true,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
   );

   -- 2. Aktifkan Row Level Security (WAJIB!)
   ALTER TABLE public.produk ENABLE ROW LEVEL SECURITY;

   -- 3. Izinkan browser HANYA membaca data aktif (SELECT saja!)
   DROP POLICY IF EXISTS "publik_baca_produk_aktif" ON public.produk;
   CREATE POLICY "publik_baca_produk_aktif"
     ON public.produk
     FOR SELECT
     TO anon, authenticated
     USING (aktif = true);

   -- Sengaja TIDAK membuat policy INSERT/UPDATE/DELETE untuk anon/authenticated!
   -- Semua perubahan data hanya boleh dilakukan oleh GAS memakai service_role key.
   ```
5. Klik **Run** dan pastikan muncul `Success. No rows returned`.

---

## Langkah 2 — Ambil API Keys Supabase

1. Di dashboard Supabase, klik **Project Settings (⚙️)** di kiri bawah → menu **API** (atau **Data API** / **API Keys**).
2. Catat 3 nilai berikut:
   - **Project URL**: `https://<project-ref>.supabase.co`
   - **`anon` / `publishable` key**: aman ditaruh di frontend (hanya bisa melakukan apa yang diizinkan RLS).
   - **`service_role` / `secret` key**: **RAHASIA KRITIS!** Bisa melewati RLS. **Hanya boleh ditaruh di GAS Script Properties**, dilarang keras masuk ke frontend atau Git.

---

## Langkah 3 — Pasang Adapter & Router di Google Apps Script

1. Buka [script.new](https://script.new) (proyek GAS standalone, atau dari Google Sheets jika butuh ekspor Sheets).
2. Buat 2 file script:
   - `Kode.gs`: salin dari [`templates/gas-rest-router.js`](../templates/gas-rest-router.js).
   - `SupabaseAdapter.gs`: salin dari [`templates/supabase-adapter.js`](../templates/supabase-adapter.js).
3. Klik **⚙️ Setelan Proyek → Properti Skrip → Tambahkan properti skrip**:
   - `SUPABASE_URL` = `https://<project-ref>.supabase.co`
   - `SUPABASE_ANON_KEY` = *(key `anon` dari Langkah 2)*
   - `SUPABASE_SERVICE_KEY` = *(key `service_role` dari Langkah 2)*
   - `SESSION_SECRET` = *(string acak 32+ karakter)*
4. Buat fungsi adapter domain (contoh di `ProdukService.gs`) agar bisnis logic terpisah dari transport:
   ```javascript
   function simpanProdukBaru_(input, actor) {
     if (actor.role !== 'admin') throw makeAppError_('FORBIDDEN', 'Hanya admin yang boleh menambah produk.');
     if (!input.nama || Number(input.harga) < 0) throw makeAppError_('INVALID_INPUT', 'Nama dan harga tidak valid.');
     const id = 'PRD-' + Utilities.getUuid().slice(0, 8).toUpperCase();
     const rows = supabaseInsert('produk', {
       id,
       nama: String(input.nama).trim(),
       harga: Math.round(Number(input.harga)),
       stok: Math.max(0, Math.round(Number(input.stok || 0))),
       aktif: true,
     });
     return rows[0];
   }
   ```
5. **Pasang Trigger Keep-Alive (WAJIB untuk Supabase Free Plan!):**
   Supabase free plan menonaktifkan (pause) proyek jika 7 hari tanpa request.
   - Di `Kode.gs`, pastikan ada fungsi `keepAliveSupabase()` (sudah tersedia di `templates/supabase-adapter.js` sebagai `supabaseKeepAlive()`).
   - Buka menu **⏰ Pemicu (Triggers)** di sidebar kiri Apps Script → **Tambahkan Pemicu**:
     - Fungsi: `supabaseKeepAlive`
     - Sumber acara: **Berdasarkan waktu (Time-driven)**
     - Jenis: **Timer mingguan** atau **Timer harian** (misal setiap hari pukul 06.00).
6. **Deploy Web App:** klik **Terapkan → Deployment baru → Aplikasi web** (`Execute as: Me`, `Who has access: Anyone`) → salin URL `/exec`.

---

## Langkah 4 — Hubungkan Frontend (Baca Langsung Supabase + Tulis ke GAS)

1. Di `index.html`, muat Supabase JS SDK (untuk baca cepat) dan `gas-client.js` (untuk tulis aman):
   ```html
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
   <script src="./config.js"></script>
   <script src="./gas-client.js"></script>
   <script src="./app.js"></script>
   ```
2. Di `config.js` (hanya kunci publik — **jangan pernah taruh `service_role` di sini!**):
   ```javascript
   window.APP_CONFIG = {
     SUPABASE_URL: 'https://PROJECT_REF.supabase.co',
     SUPABASE_ANON_KEY: 'TEMPEL_ANON_KEY_PUBLIK_DI_SINI',
     GAS_API_URL: 'https://script.google.com/macros/s/GANTI_ID_DEPLOY/exec',
   };
   ```
3. Di `app.js`:
   ```javascript
   const sb = window.supabase.createClient(
     window.APP_CONFIG.SUPABASE_URL,
     window.APP_CONFIG.SUPABASE_ANON_KEY
   );
   const gasApi = createGasClient(window.APP_CONFIG.GAS_API_URL);

   // BACA CEPAT langsung dari Supabase (tunduk pada RLS)
   async function muatProduk() {
     const { data, error } = await sb
       .from('produk')
       .select('id, nama, harga, stok')
       .order('created_at', { ascending: false });
     if (error) return tampilkanError(error.message);
     renderDaftarProduk(data);
   }

   // TULIS AMAN lewat GAS (validasi server + audit + Drive/WA)
   async function buatProduk(payload) {
     const res = await gasApi.post('produk.create', payload, { token: getSessionToken() });
     if (!res.ok) return tampilkanError(res.error.message);
     await muatProduk();
   }
   ```
4. Deploy folder frontend ke **Cloudflare Pages** atau **GitHub Pages** (lihat Langkah 4 di [Combo 1](panduan-combo-1-decoupled-sheets.md)).

---

## Langkah 5 — Uji Koneksi & Verifikasi Keamanan RLS

1. **Uji baca di browser:** buka aplikasi → daftar produk muncul <300ms (cek tab Network: request ke `*.supabase.co/rest/v1/produk` status `200`).
2. **Uji proteksi RLS (wajib!):** buka Console DevTools browser, coba jalankan:
   ```javascript
   await sb.from('produk').insert({ id: 'HACK-1', nama: 'Tes', harga: 0 });
   ```
   **Harus GAGAL** (`42501 new row violates row-level security policy`). Jika berhasil masuk, RLS kamu belum benar!
3. **Uji tulis lewat GAS:** kirim form dari UI → request `POST` ke `/exec` sukses `{ ok: true }` → data baru langsung muncul di Table Editor Supabase.
4. **Uji trigger keep-alive:** jalankan fungsi `supabaseKeepAlive()` secara manual di editor Apps Script → pastikan tidak ada error di Log Eksekusi.

---

## Catatan Operasional Penting Supabase Free Tier
- **Backup otomatis tidak tersedia di free plan:** jadwalkan fungsi backup mingguan di GAS yang mengambil data tabel via `supabaseSelect` dan menyimpannya sebagai JSON/CSV ke folder privat Google Drive.
- **Batas 2 proyek aktif gratis** per organisasi.
- **Email Auth kustom:** siapkan custom SMTP (mis. Resend) jika memakai Supabase Auth untuk kirim email massal/branded.
