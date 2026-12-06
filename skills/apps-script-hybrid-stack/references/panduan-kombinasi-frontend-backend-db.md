# Panduan Memilih Kombinasi 3-Lapis (Frontend + Backend + Database)

Dokumen ini menjadi peta awal saat member ingin membangun aplikasi Google Apps Script dengan **arsitektur Hybrid Stack** — memisahkan atau mengombinasikan **Frontend**, **Backend**, dan **Database/Storage** sesuai kebutuhan aplikasi tanpa biaya server bulanan ($0 free-tier).

---

## 1. Kenapa Pakai Apps Script Hybrid Stack?

Apps Script murni (`HtmlService` + Google Sheets) luar biasa cepat dibuat, tetapi punya 4 keterbatasan alami:
1. **Iframe & URL `/exec`:** Tampilan berjalan di dalam iframe Google, sulit pakai domain sendiri, dan tidak bisa jadi PWA offline penuh.
2. **Latensi & Cold Start:** Setiap panggilan `google.script.run` atau `doPost` butuh ~1–3 detik.
3. **Batas Skala Sheets:** Di atas ~30.000–50.000 baris atau banyak penulis bersamaan, Sheets melambat dan butuh lock ketat.
4. **Batas Eksekusi 6 Menit:** Proses panjang (kirim ratusan email/WA atau cetak ratusan PDF sekaligus) bisa terkena timeout.

Dengan **Hybrid Stack**, kamu tetap mempertahankan keunggulan Google Apps Script (gratis, langsung terhubung Google Drive, Docs, Sheets, Gmail, Calendar, dan trigger otomatis), sambil **memindahkan bagian yang lemah ke layanan gratis terbaik di kelasnya**.

---

## 2. Decision Tree Pemilihan Cepat

Jawab pertanyaan dari atas ke bawah:

1. **Apakah aplikasi hanya dipakai tim internal kecil (<50 user), data <20.000 baris, dan tidak masalah pakai URL/iframe Google?**
   - **Ya** → Cukup **GAS Murni** (`apps-script-web-app` + `apps-script-sheets-data-layer`).
   - **Tidak (butuh domain sendiri / bebas iframe / PWA / cepat di HP)** → Lanjut ke #2.
2. **Apakah data masih cukup di Google Sheets, hanya ingin Frontend cepat, bebas iframe, dan bisa di-install di HP (PWA)?**
   - **Ya** → Pilih **Combo 1 — GAS Decoupled PWA** (GitHub/Cloudflare Pages + GAS Pure REST API + Sheets/Drive).
   - **Tidak (butuh database sungguhan)** → Lanjut ke #3.
3. **Apakah data banyak relasi (siswa–kelas–tagihan–pembayaran, stok–transaksi–laporan SQL) atau butuh login bawaan?**
   - **Ya** → Pilih **Combo 2 — GAS + Supabase Relational Hybrid**.
   - **Tidak, lebih butuh update live realtime di banyak layar sekaligus (antrean, absensi, papan status)?** → Pilih **Combo 3 — GAS + Firebase Firestore Realtime Hybrid**.
4. **Apakah trafik publik tinggi (>1.000 kunjungan/hari), banyak gambar produk, atau ingin menyembunyikan URL `/exec` GAS di balik domain sendiri dengan cache edge?**
   - **Ya** → Tambahkan lapisan **Combo 4 — Cloudflare Edge Turbo** (Cloudflare Pages + Worker + KV Cache + R2 Storage).
5. **Apakah aplikasi multi-tenant (banyak cabang/toko terpisah) ATAU punya proses panjang >6 menit (blast/cetak massal)?**
   - **Ya** → Pilih **Combo 5 — Multi-Tenant & Heavy Job** (Upstash Redis/QStash + Turso 500 DB / Neon / Supabase RLS).
6. **Apakah ingin UI modern berbasis React/Next.js/Vite/Astro (Tailwind v4 + shadcn/ui) yang suatu saat bisa naik kelas ke Monorepo penuh?**
   - **Ya** → Pilih **Combo 6 — Modern Frontend + GAS Backend**.

---

## 3. Perbandingan Ringkas 6 Kombinasi

| Aspek | Combo 1 (Decoupled Sheets) | Combo 2 (Supabase) | Combo 3 (Firebase) | Combo 4 (Cloudflare Turbo) | Combo 5 (Scale & Multi-Tenant) | Combo 6 (Modern FE) |
|:---|:---|:---|:---|:---|:---|:---|
| **Level Kesulitan** | Pemula | Pemula–Menengah | Menengah | Menengah | Lanjutan | Menengah–Lanjutan |
| **Frontend** | GitHub / CF Pages (HTML/JS) | CF / GH / Vercel Pages | CF / GH Pages | Cloudflare Pages | Cloudflare Pages | Next.js / Vite / Astro |
| **Backend** | GAS Pure REST | GAS Pure REST | GAS Pure REST | CF Worker + GAS | GAS + Upstash QStash | BFF/Proxy + GAS REST |
| **Database** | Google Sheets | Supabase PostgreSQL | Cloud Firestore | Supabase / Firestore / Sheets | Turso (SQLite) / Neon / Supabase | Neon / Supabase / Sheets |
| **Storage File** | Google Drive | Supabase Storage + Drive | Google Drive | Cloudflare R2 + Drive | R2 + Drive | R2 / Supabase + Drive |
| **Kecepatan Baca** | 1–2 dtk (Cache + SWR) | <200 ms (baca langsung RLS) | Realtime `onSnapshot` | <100 ms (Edge KV Cache) | <150 ms (Edge SQLite/Redis) | Cepat (SSG/ISR/SWR) |
| **Estimasi User/Hari** | ~300–500 | ~2.000–5.000+ | ~500–2.500 | ~10.000+ (80% cache hit) | ~1.000–5.000+ | Tergantung DB & cache |
| **Komersial di Free Tier?** | Ya (CF Pages / GH Pages) | Ya | Ya (Spark hard cap) | Ya | Ya | Ya di CF Pages *(Vercel Hobby = non-komersial saja!)* |

---

## 4. Tiga Kunci Teknis Wajib di Semua Kombinasi GAS Hybrid

### Kunci A — Trik `fetch()` Bebas CORS ke GAS `doPost`
Browser otomatis mengirim preflight `OPTIONS` jika `Content-Type: application/json`, dan **GAS tidak bisa membalas `OPTIONS`** sehingga muncul error CORS.

**Solusi baku:**
```javascript
const res = await fetch(GAS_API_URL, {
  method: 'POST',
  headers: { 'Content-Type': 'text/plain;charset=utf-8' },
  body: JSON.stringify({ action: 'transaksi.buat', token, payload }),
  redirect: 'follow',
});
const json = await res.json();
```
Di sisi `Kode.gs`, `JSON.parse(e.postData.contents)` tetap mem-parsing JSON dengan sempurna!

### Kunci B — Keterbatasan HTTP Header di GAS (`doGet`/`doPost`)
Apps Script **tidak memberikan akses ke HTTP request headers** (`Authorization`, `X-API-Key`, `X-Proxy-Secret`) pada objek event `e`.
- **Untuk `POST`:** kirim token sesi (`_token`) atau rahasia proxy (`_proxySecret`) di dalam JSON body (atau query parameter untuk proxy).
- **Untuk `GET`:** hanya gunakan `GET` untuk data publik yang boleh di-cache, atau kirim `_proxySecret` dari server-side proxy (Cloudflare Worker) via query parameter (jangan pernah taruh secret di browser!).

### Kunci C — Pola *Read-Direct, Write-via-GAS* (Khusus Combo 2 & 3)
Agar aplikasi terasa **secepat aplikasi modern (<200 ms)** tetapi **tetap aman**:
```text
Browser (Frontend)
  ├── BACA DATA ──────────► Supabase (anon key + RLS) / Firestore (Rules read)
  └── TULIS / PDF / WA ───► GAS doPost (service_role / Service Account di Script Properties)
                                   │
                                   ├── Validasi & Cek Peran (RBAC)
                                   ├── Tulis ke Database
                                   └── Simpan File Google Drive / Generate PDF / Kirim WA-Email
```
Aturan mutlak: **Browser tidak pernah memegang `service_role` key atau Service Account private key**, dan database menutup izin `INSERT`/`UPDATE`/`DELETE` langsung dari publik.

---

## 5. Kontrak Respons JSON Standar

Seluruh kombinasi menggunakan amplop JSON seragam agar frontend bisa ganti backend/database tanpa menulis ulang UI:

```json
{
  "ok": true,
  "data": {},
  "error": null,
  "meta": {
    "requestId": "req-uuid",
    "source": "supabase",
    "cached": false
  }
}
```
Saat gagal:
```json
{
  "ok": false,
  "data": null,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Sesi habis, silakan login ulang."
  },
  "meta": { "requestId": "req-uuid" }
}
```

---

## 6. Checklist Kesiapan Sebelum Mulai Build

- [ ] Sudah menentukan Combo (1–6) dan mengecek syarat lisensi komersial (ingat: Vercel Hobby hanya non-komersial; pakai Cloudflare Pages / GitHub Pages untuk komersial gratis).
- [ ] Sudah menentukan mana data yang **dibaca langsung** vs **ditulis lewat GAS**.
- [ ] Sudah menyiapkan daftar kunci rahasia yang akan masuk ke `Script Properties` (tidak ada satupun di frontend/Git).
- [ ] Sudah memilih template kode dari `templates/` yang cocok dengan Combo terpilih.
