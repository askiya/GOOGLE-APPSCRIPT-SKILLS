# Mode Cepat (Awam / Non-IT — Jalur Instan Santriverse)

Mode Cepat dirancang untuk member **non-IT / pemula** (guru, ustadz, pemilik toko UMKM, admin lembaga) yang ingin membuat web app Google Apps Script + Google Sheets sampai **online dan menerima link aplikasinya**, cukup dengan menjawab pilihan singkat tanpa istilah teknis rumit.

> **Prinsip Santriverse:** Cepat bukan berarti asal jadi. Standar kualitas (UI rapi anti-slop, mobile-first, batch read/write Sheets, sanitasi XSS & formula injection, zero hardcoded secret) **tetap dijalankan otomatis di balik layar**.

---

## Kapan Mode Cepat Aktif

- `hub_status` (dari MCP `santrihub`) atau `~/.santrihub/profile-active.json` bernilai `mode: "fast"`.
- Member memilih **⚡ Mode Cepat** di sidebar **Santri Code** atau Dashboard **SantriHub**.
- Member menjawab **"1 / Mode Cepat"** pada Langkah 0.

---

## Alur 4 Langkah Ringkas

### Langkah 1 — Wawancara Pilihan Singkat (Maks 4 Pertanyaan)

Tanyakan **sekaligus dalam 1 pesan ringkas** memakai format pilihan agar member cukup membalas kode (contoh: `1A, 2B, 3A, 4B`):

1. **Aplikasi apa yang mau dibuat & dipakai siapa?** *(jika belum disebut di prompt awal)*
   - Contoh: Kasir toko, Absensi santri/karyawan, Catatan SPP/keuangan, Pendaftaran online, Stok gudang, atau Lainnya.
2. **Siapa saja yang mengaksesnya?**
   - **A.** Hanya saya / admin internal (login akun Google atau PIN sederhana)
   - **B.** Tim / guru / kasir (perlu akun login & peran berbeda)
   - **C.** Publik / wali santri / pelanggan tanpa login (mis. form pendaftaran atau cek status)
3. **3–5 fitur terpenting di versi pertama?** *(Santriverse siapkan rekomendasi fitur bawaan sesuai domain, member cukup setuju atau tambah/kurangi)*
4. **Nuansa tampilan yang disukai?** *(dipetakan otomatis ke 8 preset `apps-script-ui-ux`)*
   - **A.** Bersih & profesional (Biru / Slate)
   - **B.** Islami & hangat (Hijau Zamrud / Emas)
   - **C.** Modern & segar (Teal / Indigo)

Jika member sudah menjawab sebagian di pesan awal, **jangan tanya ulang** — langsung konfirmasi ringkas dan lanjut.

> **Deteksi batas otomatis:** Jika jawaban member jelas membutuhkan trafik ribuan user bersamaan, offline penuh/PWA, atau database eksternal (Supabase/Firebase), beri tahu dengan bahasa awam: *"Santriverse melihat aplikasi ini lebih kuat jika memakai jalur Hybrid / Mode Pro karena … Mau tetap lanjut Mode Cepat (Google Sheets) atau pindah ke Mode Pro?"*

---

### Langkah 2 — Bangun End-to-End di Folder Project

Setelah member mengonfirmasi pilihan Langkah 1, langsung bangun aplikasi lengkap tanpa memecah menjadi 7 gerbang teknis:

1. **Struktur file bersih** (standar Apps Script `src/` atau root `clasp`):
   - `appsscript.json` (timezone `Asia/Jakarta`, runtime `V8`, scope minimal yang dibutuhkan).
   - `Code.gs` (routing `doGet`, setup otomatis struktur tab & header Google Sheets `setupDatabase()`, API endpoint server-side dengan validasi & `LockService` pada tulis data).
   - `Index.html`, `Stylesheet.html`, `JavaScript.html` (responsive mobile-first, 4 state data: loading, kosong, error, sukses; animasi ringan & hormati `prefers-reduced-motion`).
2. **Muat skill domain yang relevan saja** lewat `hub_skill` (mis. `apps-script-payments-billing` untuk SPP, `apps-script-thermal-printing` untuk struk kasir, `apps-script-qr-barcode-attendance` untuk absensi QR/GPS) agar fitur bisnis tetap sekelas produksi.
3. **Jika di folder sudah ada `PRD.md` atau `DESIGN.md`** (misalnya dibuat dari Tab Studio Santri Code), baca dan ikuti isinya tanpa bertanya ulang.

---

### Langkah 3 — Cek Kualitas & Keamanan Senyap (Di Balik Layar)

Sebelum menawarkan deploy ke member, AI **wajib** memeriksa sendiri hal berikut secara otomatis (tanpa membanjiri member dengan laporan audit panjang kecuali ada temuan kritis):

- [ ] Tidak ada API key, password, atau token hardcoded di `.gs` atau `.html` (pakai `PropertiesService.getScriptProperties()`).
- [ ] Semua output user di HTML di-escape (anti-XSS); semua nilai sel yang ditulis ke Sheets disanitasi terhadap formula injection (`=`, `+`, `-`, `@`).
- [ ] Akses Sheets memakai batch `getValues()` / `setValues()`, bukan loop `getRange()` satu per satu.
- [ ] Fungsi `setupDatabase()` idempoten: otomatis membuat sheet & header saat pertama kali dijalankan.
- [ ] Verifikasi syntax JS/HTML bersih (`node --check` pada script client/helper yang bisa diuji lokal).

Laporkan secara ramah dalam 2–3 baris:
> *"Santriverse sudah menyelesaikan kode aplikasi **<Nama Aplikasi>** beserta cek keamanan dasar (anti-XSS, proteksi Sheets, tampilan HP & laptop). Siap saya bantu tayangkan ke Google Sheets & Google Apps Script sampai dapat link online? (Ya / Lihat kode dulu)"*

---

### Langkah 4 — Bantu Online sampai Terima Link Web App (`clasp`)

Jalankan langkah ini **hanya setelah member menjawab Ya / Setuju**:

1. **Cek kesiapan `clasp` & login Google:**
   - Cek apakah `clasp` tersedia (atau gunakan `npx @google/clasp`).
   - Cek apakah user sudah login (`~/.clasprc.json`). Jika belum, jalankan `clasp login` dan beri panduan awam: *"Browser akan terbuka untuk login akun Google kamu, lalu klik **Allow/Izinkan**. Beri tahu kalau sudah selesai."*
   - Ingatkan bila Apps Script API belum aktif di `https://script.google.com/home/usersettings` (pandu 1 klik aktifkan toggle **Google Apps Script API**).
2. **Buat / Hubungkan Project & Spreadsheet:**
   - Jika belum ada `.clasp.json`, buat bound Spreadsheet project (`clasp create --type sheets --title "<Nama Aplikasi>" --rootDir src`) atau standalone + auto-create Spreadsheet di `setupDatabase()`.
3. **Push & Deploy:**
   - Jalankan `clasp push --force` (setelah member setuju).
   - Jalankan `clasp deploy -d "v1.0 Santriverse Mode Cepat"`.
   - Ambil Deployment ID dan susun **Link Web App** (`https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec`) + **Link Google Spreadsheet**.
4. **Serah Terima Ramah (Bahasa Awam):**
   - Tampilkan **Link Web App** & **Link Google Sheets** dengan jelas.
   - Berikan panduan 3 langkah singkat jika muncul layar *"Google hasn't verified this app"* saat pertama kali membuka (`Advanced` → `Go to <Nama Aplikasi> (unsafe)` → `Allow`).
   - Tutup dengan suara Santriverse: *"Aplikasi kamu sudah online! Coba buka link di atas. Kalau ada yang mau diubah (warna, kolom, atau fitur tambahan), tinggal bilang saja di chat ini."*
