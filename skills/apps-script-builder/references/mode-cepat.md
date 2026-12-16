# Mode Cepat (Awam / Non-IT — Turnkey Auto-Deploy Santriverse)

Mode Cepat (`/santri-gas-cepat`) dirancang agar member **non-IT / pemula** cukup mengobrol & memilih opsi singkat, lalu Santriverse **otomatis** menyiapkan Google Sheets, membangun seluruh kode (`Code.gs`, `Index.html`, `Stylesheet.html`, `JavaScript.html`, `appsscript.json`), melakukan cek kualitas & keamanan senyap di balik layar, lalu menayangkannya via **Google `clasp`** hingga member langsung menerima **Live Web App URL + Link Google Sheets** siap pakai.

> **Prinsip Santriverse:** Super praktis untuk awam, tapi standar kualitas produksi (UI mobile-first anti-slop, split CSS/JS rapi, batch read/write Sheets, `LockService`, sanitasi XSS & formula injection, zero secret literal) **tetap dijalankan 100% otomatis di balik layar**.

---

## Kapan Mode Cepat Aktif

- Member memanggil `/santri-gas-cepat`.
- `hub_status` (dari MCP `santrihub`) atau `~/.santrihub/profile-active.json` bernilai `mode: "fast"`.
- Member memilih **Mode Cepat** di sidebar **Santri Code** atau Dashboard **SantriHub**.

---

## Alur 5 Langkah Ultra-Otomatis

### Langkah 0 — Cek Kesiapan Folder & `clasp` (Otomatis & Senyap)

Sebelum banyak bertanya, periksa singkat lingkungan lokal:
1. Cek apakah folder workspace kosong atau sudah punya `.clasp.json` (jika sudah ada `.clasp.json`, artinya ini **mode revisi** — langsung baca kode yang ada tanpa membuat proyek baru!).
2. Cek apakah `node`/`npx` tersedia dan apakah `~/.clasprc.json` (login Google `clasp`) sudah ada. Catat statusnya untuk Langkah 4 tanpa membingungkan member di awal.

---

### Langkah 1 — Wawancara Pilihan Singkat (1 Pesan, Maks 4 Pertanyaan)

Tanyakan **sekaligus dalam 1 pesan ringkas** memakai format pilihan agar member cukup membalas singkat (contoh: `1A, 2B, 3 setuju, 4B`):

1. **Aplikasi apa yang mau dibuat & dipakai siapa?** *(lewati jika sudah jelas dari pesan pertama)*
2. **Model akses / login:**
   - **A.** Langsung buka tanpa login (cocok untuk form pendaftaran / publik / internal sederhana)
   - **B.** Login PIN / akun sederhana di dalam aplikasi (Admin + Staff/Kasir/Ustadz)
   - **C.** Hanya akun Google milik pembuat aplikasi (privat)
3. **3–5 fitur utama di versi pertama** *(Santriverse langsung usulkan daftar fitur siap pakai sesuai jenis app; member cukup jawab "Setuju" atau tambah/kurangi)*
4. **Tema tampilan (otomatis dipetakan ke preset Indonesia `apps-script-ui-ux`):**
   - **A.** Bersih & Profesional (Biru / Slate — cocok untuk kantor, kasir, stok)
   - **B.** Islami & Hangat (Hijau Zamrud / Emas — cocok untuk pesantren, sekolah, lembaga)
   - **C.** Modern & Segar (Teal / Indigo — cocok untuk UMKM, absensi, pendaftaran)

> Jika di folder sudah ada `PRD.md` atau `DESIGN.md` (mis. hasil Tab **Studio PRD** di Santri Code), langsung pakai dokumen tersebut dan **lompat ke Langkah 2**.

---

### Langkah 2 — Bangun Struktur Lengkap Otomatis di Folder `src/`

Begitu member menyetujui pilihan Langkah 1, langsung tulis **seluruh 5 file utama** secara rapi & modular di folder `src/`:

1. **`src/appsscript.json`**
   - `timeZone: "Asia/Jakarta"`, `runtimeVersion: "V8"`, `exceptionLogging: "STACKDRIVER"`.
   - `webapp`: `{ "executeAs": "USER_DEPLOYING", "access": "ANYONE_ANONYMOUS" }` (untuk akses A/B) atau `"MYSELF"` (untuk akses C).
   - `oauthScopes` minimal sesuai kebutuhan saja.
2. **`src/Code.gs`**
   - `doGet(e)`: merender `HtmlService.createTemplateFromFile('Index').evaluate()`, set `setTitle(...)`, `addMetaTag('viewport', 'width=device-width, initial-scale=1')`, dan `setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)`.
   - `include(filename)`: helper `HtmlService.createHtmlOutputFromFile(filename).getContent()` agar `Stylesheet.html` & `JavaScript.html` terpisah rapi dan mudah dirawat.
   - `setupDatabase()` (idempoten & dipanggil otomatis jika sheet belum ada): membuat tab-tab Google Sheets yang dibutuhkan, menulis baris header berformat rapi (freeze row 1, bold header), dan mengisi 2–3 baris data contoh agar aplikasi langsung terlihat hidup saat dibuka pertama kali!
   - Seluruh endpoint CRUD (`getBootstrapData()`, `create...()`, `update...()`, `delete...()`):
     - Memakai batch `getValues()` / `setValues()` (bukan loop `getRange`).
     - Memakai `LockService.getScriptLock()` pada operasi tulis/mutasi agar anti-tabrakan.
     - Memakai helper sanitasi formula injection (`sanitizeCell_`) sebelum menulis ke Sheets (mengamankan awalan `=`, `+`, `-`, `@`, `\t`, `\r`).
     - Mengembalikan objek seragam `{ ok: true, data }` atau `{ ok: false, error: "pesan ramah Bahasa Indonesia" }`.
3. **`src/Index.html`**
   - Memuat `<?!= include('Stylesheet'); ?>` di `<head>` dan `<?!= include('JavaScript'); ?>` sebelum `</body>`.
   - Tata letak **mobile-first responsif** (nyaman di HP & laptop): topbar rapi dengan nama aplikasi, kartu ringkasan KPI, tabel-ke-kartu responsif di layar HP, modal/form bersih, skeleton loading, empty state, dan toast notifikasi.
4. **`src/Stylesheet.html`**
   - Dibungkus `<style>...</style>` dengan CSS variables tema preset terpilih, kontras teks minimal 4.5:1, tipografi modern bersih, spacing lega, dan `@media (prefers-reduced-motion: reduce)`.
5. **`src/JavaScript.html`**
   - Dibungkus `<script>...</script>`.
   - Helper `callServer(fnName, ...args)` berbasis `Promise` di atas `google.script.run.withSuccessHandler(...).withFailureHandler(...)`.
   - Helper `escHtml(str)` untuk mencegah XSS pada setiap render data dinamis.
   - Loading state tombol (anti double-submit), validasi input ramah, toast sukses/error, dan refresh data otomatis setelah simpan/ubah/hapus.

> **Muat skill domain bila relevan** lewat `hub_skill` (mis. `apps-script-payments-billing` untuk SPP, `apps-script-thermal-printing` untuk cetak struk 58/80mm, `apps-script-qr-barcode-attendance` untuk scan QR/GPS) agar fitur bisnis tetap sekelas produksi.

---

### Langkah 3 — Uji & Cek Kualitas Otomatis di Balik Layar (Senyap)

Sebelum menawarkan deploy, AI **wajib** menjalankan pemeriksaan mandiri berikut tanpa membebani member dengan jargon teknis:

- [ ] Ekstrak isi `<script>` di `src/JavaScript.html` dan cek syntax dengan `node --check` (0 syntax error).
- [ ] Cek seluruh fungsi yang dipanggil lewat `callServer('namaFungsi')` di `JavaScript.html` benar-benar ada sebagai fungsi publik di `Code.gs`.
- [ ] Cek tidak ada secret/API key/password hardcoded di semua file `src/`.
- [ ] Cek `escHtml` dipakai pada output dinamis HTML dan `sanitizeCell_` dipakai sebelum `setValues()`/`appendRow()`.
- [ ] Pastikan `src/appsscript.json` valid JSON dan memiliki blok `webapp`.

Lalu laporkan dalam **2–3 baris ramah** dengan 1 pertanyaan konfirmasi:
> *"Santriverse sudah membuat seluruh kode **<Nama Aplikasi>** (`Code.gs`, `Index.html`, `Stylesheet.html`, `JavaScript.html`) dan memastikan lolos cek otomatis (syntax bersih, tampilan HP & laptop rapi, proteksi keamanan aktif).*
> *Siap saya buatkan Google Sheets dan tayangkan online sekarang sampai dapat link web app-nya? (**Ya, tayangkan sekarang** / **Lihat kode dulu**)"*

---

### Langkah 4 — Auto-Setup Spreadsheet & Auto-Deploy Live URL via `clasp`

Jalankan **segera setelah member menjawab Ya / Setuju**:

1. **Login Akun Google (`clasp login`) — hanya jika `~/.clasprc.json` belum ada:**
   - Jalankan `npx -y @google/clasp login`.
   - Pandu member dengan bahasa awam: *"Browser akan terbuka untuk login akun Google kamu → pilih akun Google → klik **Allow / Izinkan**. Kabari di chat ini kalau sudah muncul pesan sukses di browser."*
   - Jika error `User has not enabled the Apps Script API`, tampilkan link langsung `https://script.google.com/home/usersettings` dan pandu 1 klik nyalakan saklar **Google Apps Script API**, lalu ulangi otomatis.
2. **Buat Proyek + Google Spreadsheet Terhubung (untuk proyek baru yang belum punya `.clasp.json`):**
   - Jalankan:
     ```bash
     npx -y @google/clasp create --type sheets --title "<Nama Aplikasi>" --rootDir src
     ```
   - Pastikan `.clasp.json` mencatat `scriptId`, `parentId` (ID Google Spreadsheet), dan `"rootDir": "src"`.
3. **Push Kode ke Google Apps Script:**
   - Jalankan `npx -y @google/clasp push --force`.
4. **Deploy Menjadi Live Web App URL:**
   - Jalankan `npx -y @google/clasp deploy --description "v1.0 Santriverse Mode Cepat"`.
   - Ambil `DEPLOYMENT_ID` dari output (baris `- AKfycb... @1`), lalu bentuk URL lengkap:
     - **Live Web App URL:** `https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec`
     - **Google Sheets URL:** `https://docs.google.com/spreadsheets/d/<PARENT_ID>/edit` (diambil dari `parentId` di `.clasp.json`)
   - Simpan `deploymentId` di file lokal `.santriverse-deploy.json` (agar saat revisi nanti, link web app **tidak pernah berubah**!).

---

### Langkah 5 — Serah Terima Live Link & Mode Revisi Tanpa Ubah Link

Tampilkan kartu serah terima super jelas untuk member:
- 🌐 **Link Aplikasi Online (langsung buka di HP/laptop):** `https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec`
- 📊 **Link Database Google Sheets:** `https://docs.google.com/spreadsheets/d/<PARENT_ID>/edit`
- 🔐 **Info Pertama Kali Buka (khusus pemilik):** Jika Google menampilkan layar *"Google hasn't verified this app"*, cukup klik **Advanced (Lanjutan) → Go to <Nama Aplikasi> (unsafe) → Allow (Izinkan)** — ini normal untuk aplikasi pribadi di akun Google sendiri.
- 🔄 **Revisi Kapan Saja (Link Tetap Sama!):** Tutup dengan suara Santriverse: *"Aplikasi kamu sudah online! Coba buka link-nya sekarang. Kalau mau ubah warna, tambah kolom, atau tambah fitur, tinggal bilang di chat ini — nanti saya update langsung tanpa mengubah link aplikasimu."*

#### Saat Member Minta Revisi Berikutnya:
1. Edit file di `src/` sesuai permintaan member → jalankan cek syntax otomatis.
2. Minta izin singkat 1 klik (*"Perubahan selesai. Update ke link aplikasi kamu yang sekarang? (Ya/Batal)"*).
3. Jalankan `npx -y @google/clasp push --force`, lalu update deployment yang sama menggunakan ID tersimpan di `.santriverse-deploy.json` (atau dari `npx -y @google/clasp deployments`):
   ```bash
   npx -y @google/clasp deploy -i <DEPLOYMENT_ID> --description "v1.x revisi"
   ```
   Sehingga **Live Web App URL member tetap 100% sama!**
