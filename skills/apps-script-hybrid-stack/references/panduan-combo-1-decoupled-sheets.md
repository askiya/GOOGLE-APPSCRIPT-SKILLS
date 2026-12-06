# Panduan Step-by-Step Combo 1 — GAS Decoupled PWA (GitHub / Cloudflare Pages + GAS Pure REST API + Sheets)

**Arsitektur:**
```text
HP / Browser User (Domain sendiri / PWA)
  └── Frontend Statis (GitHub Pages atau Cloudflare Pages: index.html, app.js, manifest.json, sw.js)
        │  fetch() CORS-safe (Content-Type: text/plain;charset=utf-8, redirect: 'follow')
        ▼
  Backend: Google Apps Script Pure REST API (Kode.gs — doGet / doPost -> ContentService JSON)
        │  SpreadsheetApp / CacheService / LockService / DriveApp
        ▼
  Database & File: Google Sheets + Google Drive
```

**Kapan pilih Combo 1:** Pemula, butuh aplikasi bebas iframe Google, URL bersih/domain sendiri, bisa di-install ke layar utama HP (PWA), data masih <20.000 baris, dan biaya Rp 0.

---

## Langkah 1 — Siapkan Google Sheets (Database)

1. Buka [sheets.new](https://sheets.new) menggunakan akun Google kamu, beri nama misal `DB_AplikasiToko`.
2. Ubah nama tab pertama menjadi `Produk` (atau nama entitas utama di PRD).
3. Isi baris ke-1 sebagai header kolom, contoh:
   `ID | Nama | Harga | Stok | Status | UpdatedAt`
4. Salin **Spreadsheet ID** dari URL browser (bagian antara `/d/` dan `/edit`).

---

## Langkah 2 — Bangun & Deploy Backend GAS Pure REST API

1. Dari Google Sheets, klik menu **Ekstensi (Extensions) → Apps Script**.
2. Hapus kode default, lalu pasang kode dari template [`templates/gas-rest-router.js`](../templates/gas-rest-router.js) ke `Kode.gs`.
3. Simpan konfigurasi di **Script Properties** (jangan ditulis mentah di kode):
   - Di editor Apps Script, klik ikon **⚙️ Setelan Proyek (Project Settings)** di sidebar kiri.
   - Gulir ke bagian **Properti Skrip (Script Properties)** → klik **Tambahkan properti skrip**:
     - `SPREADSHEET_ID` = *(Spreadsheet ID dari Langkah 1)*
     - `SESSION_SECRET` = *(acak 32+ karakter, atau jalankan fungsi `setupHybridProperties()` sekali di editor)*
4. Pastikan backend mengembalikan JSON murni via `ContentService`:
   ```javascript
   function jsonOut_(obj) {
     return ContentService
       .createTextOutput(JSON.stringify(obj))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```
5. **Deploy sebagai Web App:**
   - Klik tombol **Terapkan (Deploy) → Deployment baru (New deployment)**.
   - Klik ikon gerigi di samping "Pilih jenis" → pilih **Aplikasi web (Web app)**.
   - **Jalankan sebagai (Execute as):** `Saya (Me)`.
   - **Yang memiliki akses (Who has access):** `Siapa saja (Anyone)`.
   - Klik **Terapkan (Deploy)** → izinkan akses OAuth Google saat diminta.
   - Salin **URL Aplikasi Web** yang berakhiran `/exec`.

> **Aturan penting saat update kode GAS:** Setiap kali mengedit `Kode.gs`, klik **Terapkan → Kelola deployment → ikon pensil → Versi: Versi baru → Terapkan**. Kalau tidak pilih *Versi baru*, perubahan tidak akan aktif di `/exec`!

---

## Langkah 3 — Siapkan Folder Frontend Statis + PWA

Buat struktur folder rapi di komputer lokal:

```text
frontend/
├── index.html          # Tampilan utama SPA (mobile-first)
├── style.css           # Gaya kustom / Tailwind
├── config.js           # HANYA berisi URL publik (tanpa rahasia!)
├── gas-client.js       # Salin dari templates/frontend-gas-client.js
├── app.js              # Logika layar, SWR cache lokal, form
├── manifest.json       # Identitas PWA (ikon, nama, warna tema)
└── sw.js               # Service Worker (cache shell HTML/CSS/JS)
```

### 3.1 Isi `config.js`
```javascript
window.APP_CONFIG = {
  GAS_API_URL: 'https://script.google.com/macros/s/GANTI_ID_DEPLOY_ANDA/exec',
  CACHE_TTL_MS: 60 * 1000, // 1 menit untuk SWR cache browser
};
```

### 3.2 Hubungkan Frontend ke Backend dengan `gas-client.js`
Gunakan helper dari [`templates/frontend-gas-client.js`](../templates/frontend-gas-client.js):
```javascript
const api = createGasClient(window.APP_CONFIG.GAS_API_URL);

// Baca data (tampil instan dari localStorage dulu, lalu refresh dari GAS)
async function muatProduk() {
  const res = await api.get('produk.list', {}, { swrKey: 'produk_list' });
  if (res.ok) renderDaftarProduk(res.data);
}

// Tulis data (POST bebas CORS via text/plain)
async function tambahProduk(formData) {
  const res = await api.post('produk.create', formData, { token: getSessionToken() });
  if (!res.ok) return tampilkanError(res.error.message);
  tampilkanToast('Produk tersimpan!');
  await muatProduk();
}
```

### 3.3 Buat `manifest.json` & `sw.js` Minimum untuk PWA
- `manifest.json`: isi `name`, `short_name`, `start_url: "./"`, `display: "standalone"`, `theme_color`, `background_color`, dan `icons` (192×192 & 512×512).
- `sw.js`: pakai strategi **Cache-First** untuk file statis (`index.html`, `style.css`, `app.js`, `gas-client.js`) dan **Network-Only / Network-First** untuk request ke `script.google.com`.

---

## Langkah 4 — Deploy Frontend Gratis (Pilih Salah Satu)

### Opsi A — Deploy ke GitHub Pages (Paling Ramah Pemula)
1. Buat repository baru di [github.com/new](https://github.com/new) (Public untuk free GitHub Pages).
2. Dari terminal di dalam folder `frontend/`, jalankan:
   ```bash
   git init
   git add .
   git commit -m "feat: rilis awal frontend PWA GAS"
   git branch -M main
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main
   ```
   *(Jangan pakai menu "Upload files" di web GitHub agar struktur folder tidak rusak.)*
3. Buka repo di GitHub → tab **Settings → Pages**.
4. Pada **Source**, pilih **Deploy from a branch** → branch `main` → folder `/ (root)` → klik **Save**.
5. Tunggu 1–2 menit; URL live muncul di `https://USERNAME.github.io/NAMA-REPO/`.

### Opsi B — Deploy ke Cloudflare Pages (Rekomendasi Komersial & CDN Cepat)
1. Push folder `frontend/` ke GitHub (boleh repo **Private**!).
2. Buka [dash.cloudflare.com](https://dash.cloudflare.com) → menu **Workers & Pages → Create → Pages → Connect to Git**.
3. Pilih repository, biarkan **Build command** kosong (untuk HTML/CSS/JS murni), **Build output directory** = `/` (atau `frontend`).
4. Klik **Save and Deploy** → aplikasi live di `https://nama-proyek.pages.dev` (bisa sambung custom domain gratis di tab **Custom domains**).

---

## Langkah 5 — Uji Koneksi & Verifikasi End-to-End

1. **Tes endpoint `GET` langsung di browser:** buka `<URL_EXEC>?action=health` → harus mengembalikan `{"ok":true,"data":{"status":"ok",...}}`.
2. **Tes `POST` dari frontend live:** buka aplikasi di URL GitHub/Cloudflare Pages, buka **DevTools → tab Network**, kirim 1 data form:
   - Pastikan status HTTP `200` (setelah redirect 302 Google diikuti otomatis).
   - Pastikan tidak ada error merah `CORS` di Console.
   - Cek Google Sheets → baris baru harus muncul lengkap dengan `ID` dan `UpdatedAt`.
3. **Tes install PWA di HP Android/Chrome:** buka URL di Chrome HP → tekan menu titik tiga → **Tambahkan ke layar utama (Install app)**.

---

## Troubleshooting Cepat Combo 1

| Gejala | Penyebab Umum | Cara Perbaiki |
|:---|:---|:---|
| Error CORS `blocked by CORS policy` saat `POST` | Header `Content-Type` diisi `application/json` | Ubah ke `'Content-Type': 'text/plain;charset=utf-8'` dan `redirect: 'follow'` |
| Response berupa halaman HTML login Google, bukan JSON | Deployment GAS masih "Hanya saya", atau error syntax di `Kode.gs` | Cek **Who has access = Anyone**, lalu buka **Eksekusi (Executions)** di Apps Script untuk melihat pesan error |
| Perubahan kode GAS tidak berefek | Lupa membuat versi baru saat deploy ulang | Klik **Terapkan → Kelola deployment → Edit → Versi baru** |
| Data terasa lambat 2 detik tiap buka halaman | Belum pakai `CacheService` di server & SWR `localStorage` di browser | Aktifkan `CacheService.getScriptCache()` (TTL 60–300 dtk) dan `swrKey` di `gas-client.js` |
