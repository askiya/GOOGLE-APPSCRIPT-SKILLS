# Playbook Anti-AI-Slop, 9-Pass Craft, Delivery Gate & 8 Preset Tema Indonesia

Gunakan panduan ini agar antarmuka Google Apps Script (baik `HtmlService` maupun Decoupled Frontend) terlihat **benar-benar dirancang untuk produk nyata**, bukan template "bau AI" yang generik dan seragam.

---

## 1. Filosofi Inti: *Quiet Chrome + One Bright Element*

Membuang dekorasi berlebihan baru setengah pekerjaan. Perbedaan antara *slop* dan *craft* adalah **di mana kekayaan visual ditempatkan**:
- **Quiet Chrome:** Navigasi, sidebar, tombol sekunder, border, dan latar belakang memakai 1 ramp netral yang tenang + 1 aksen utama. Tidak ada glow atau gradient bersaing.
- **One Bright Element (1–2 Momen Konten):** Pusatkan warna dan detail pada elemen inti produk (mis. 1 grafik utama berhirarki, 1 kartu ringkasan tunggakan/kasir, atau foto produk asli).

---

## 2. Mode Audit Sebelum Menyentuh Kode

Nilai layar yang ada secara jujur sebelum merombak:
1. **Heavy Slop:** banyak tanda AI-slop di warna, ikon, spacing, dan copy → jalankan **5-Line Direction + 9 Pass Penuh**.
2. **Light Slop (Polish Mode):** layar sudah terancang baik dengan beberapa cacat kecil → perbaiki hanya temuan audit tanpa mengganti brand/layout inti.
3. **No Slop:** layar sudah rapi dan konsisten → katakan jujur, tawarkan maksimal 2–3 penyempurnaan mikro, dan jangan ubah layar bagus sekadar supaya terlihat berbeda.

---

## 3. 5-Line Direction Brief (Wajib Sebelum Mendesain)

Tulis 5 baris singkat yang diturunkan dari produk nyata — **dilarang memakai kata kosong seperti `modern`, `clean`, `sleek`, `minimal`, atau `premium`**:
1. **Product:** apa fungsinya dan untuk siapa, dalam 1 kalimat polos.
2. **Character:** 2–3 kata konkret (mis. `tenang, presisi, sedikit hangat` atau `cepat, tegas, kontras tinggi`).
3. **World:** dunia material tempat produk ini hidup (mis. *buku kas & kertas kwitansi*, *konter kasir*, *papan jadwal klinik*). Dunia ini menentukan nuansa ramp netral dan aksen.
4. **Moments:** 1–2 area tempat warna/detail hadir (mis. grafik utama pemasukan atau kartu status lunas).
5. **Signature:** tepat **1 detail khas** milik produk ini (mis. strip status aktif tipis, bar progres tunggakan, atau chip status absen).

---

## 4. Urutan 9-Pass Craft & Unslop (Kerjakan Berurutan)

1. **Spacing (Grid 4px):** Semua margin, padding, gap, dan tinggi mengikuti kelipatan `4px` (hilangkan nilai acak seperti `mt-[13px]`). Item serumpun rapat (`8–12px`), antar grup berjarak nyata (`24–32px`); ikon, label, dan angka lurus sejajar di kolom masing-masing.
2. **Color (1 Tinted Neutral Ramp + 3 Text Roles):** 60% kanvas netral, 30% permukaan bertingkat, 10% satu aksen (kontras teks ≥ 4.5:1). Di Dark Mode **dilarang `#000000` murni** — pakai permukaan bertingkat (`#0B0F19` → `#111827` → `#1F2937`) dan hairline border `6–10%` opacity. Hapus hue gradient, gradient text, neon glow, dan colored blob.
3. **Icons (1 Paket SVG):** Ganti seluruh emoji pada tombol/navigasi (`📊 Dashboard`, `⚙️ Setelan`) dengan 1 paket ikon SVG konsisten (Lucide/Heroicons, 16–20px, stroke `1.5–2px`). Warna ikon mengikuti warna teksnya.
4. **Copy (Anti-Hype & Spesifik):**
   - Pakai *sentence case* (bukan `UPPERCASE TRACKED LABEL`).
   - Hapus tanda seru (`!` / `!!`), badge `New ✨` / `PRO` / `Beta 🚀`, dan sapaan generik `"Welcome back, Nama! 👋"` / `"Selamat datang kembali!"` (ganti dengan konteks nyata seperti `"Tagihan Juli 2026"`).
   - Hapus kata hype (`revolusioner`, `seamless`, `magic`, `supercharge`) serta angka/testimoni fiktif (`"Dipercaya 10.000+ lembaga"`).
   - Angka perubahan wajib menyebut pembanding (`+12% vs bulan lalu`).
5. **Type:** Pasangkan maks 1 font heading + 1 font body (min. 15–16px, `line-height: 1.5`). Gunakan bobot `400` dan `500` (`600` untuk penekanan, hindari heading berat `800–900` di dashboard). Wajib `font-variant-numeric: tabular-nums` pada Rupiah, KPI, dan tabel. Tanpa negative tracking pada teks kecil.
6. **Layout:** Proporsi aplikasi nyata (sidebar `240–260px` + konten fluid maks `1200–1440px`), variasi lebar kartu agar tidak monoton 4 kartu kembar. Mobile-first: tombol ≥ `44×44px`, bottom-nav ber-`env(safe-area-inset-bottom)`, tabel >4 kolom otomatis menjadi daftar kartu di layar `<640px`, dan modal/lightbox dirender di root `<body>`.
7. **Details:** Terapkan **nested radius** (`innerRadius = outerRadius - padding`, min. `4px`). Di halaman laporan, buat **1 grafik utama besar + 1 daftar/tabel tipis** (jangan 2 grafik seukuran berdampingan). Kartu KPI cukup angka + label + delta pembanding (tanpa mini-sparkline dekoratif).
8. **Visuals:** Hapus blob/orb/ilustrasi hiasan tanpa fungsi. Dashboard operasional mengandalkan data nyata, grafik rapi, atau foto/dokumen asli produk.
9. **Motion & Code Hygiene:**
   - **Dilarang `transition: all` / `transition-all`** — tulis properti eksplisit (`transition: transform 150ms ease, opacity 150ms ease`). Hapus animasi loop (`animate-pulse` / `animate-ping`) pada elemen statis.
   - **Comment Hygiene:** hapus komentar kode AI yang mengulang sintaks (`// loop items` di atas `forEach`), sisakan hanya komentar alasan bisnis atau kontrak API.

**Template Test (Wajib di Akhir):** *"Jika nama aplikasi ini diganti dengan produk lain, apakah layarnya masih terasa cocok?"* Jika ya, perkuat arah di copy, 1 momen utama, dan 1 signature detail.

---

## 5. Hard Gates vs Purpose-Gates & Delivery Gate (`PASS/FAIL`)

### Hard Gates (Tidak Boleh Dilanggar)
- Nol banner debug/mock di UI produksi (`MOCKED PREVIEW`, `DEMO MODE`, `AKUN DEMO`).
- Nol klaim statistik/testimoni yang dikarang sendiri.
- Kontras teks ≥ 4.5:1 (WCAG AA) dan fokus keyboard (`:focus-visible`) jelas.
- Tidak ada horizontal scroll pada lebar HP `375px` dan semua aksi async punya 4 state (loading, kosong, error, sukses).

### Purpose-Gates (Hanya Boleh Jika Ada Alasan Fungsional Eksplisit)
- Gradient, glassmorphism (`backdrop-filter`), dark mode default, animasi scroll GSAP, atau kartu bento hanya digunakan bila brief/karakter produk membutuhkannya — bukan kebiasaan bawaan.

### Laporan Delivery Gate (Cetak Sebelum Serah Terima UI)
```text
UI Delivery Gate:
- [PASS/FAIL] 5-Line Direction ditetapkan & lolos Template Test
- [PASS/FAIL] Kontras >= 4.5:1, focus-visible, target sentuh >= 44px, 0 horizontal scroll 375px
- [PASS/FAIL] Nol emoji ikon, nol transition-all, nol #000000 murni, nol banner mock/demo
- [PASS/FAIL] Copy spesifik (tanpa "Welcome back", tanpa "!!", tanpa klaim fiktif)
- [PASS/FAIL] Static audit `audit-html.mjs --strict` -> 0 P1, 0 P2
```

---

## 6. 8 Preset Tema & Font Pairing Siap Pakai (Domain Indonesia)

Kalau member ingin memilih tampilan, tawarkan dulu 24 gaya di [gaya-css.md](gaya-css.md). Preset di bawah dipakai bila hanya butuh palet cepat.

| # | Domain / Produk | Font Heading + Body (Google Fonts) | Light (`--bg` / `--surface` / `--accent`) | Dark (`--bg` / `--surface` / `--accent`) |
|:---|:---|:---|:---|:---|
| **1** | **Pesantren / Sekolah / Yayasan** | `Plus Jakarta Sans` + `Inter` | `#F8FAF8` / `#FFFFFF` / `#0F766E` | `#0B1210` / `#131E1B` / `#2DD4BF` |
| **2** | **Kasir / POS / Toko UMKM** | `Outfit` + `Plus Jakarta Sans` | `#F8FAFC` / `#FFFFFF` / `#D97706` | `#0F172A` / `#1E293B` / `#F59E0B` |
| **3** | **Klinik / Kesehatan / Booking** | `DM Sans` + `Inter` | `#F4F9F9` / `#FFFFFF` / `#0284C7` | `#091319` / `#11202A` / `#38BDF8` |
| **4** | **Koperasi / Keuangan / SPP** | `Plus Jakarta Sans` + `IBM Plex Sans` | `#F6F7F9` / `#FFFFFF` / `#1D4ED8` | `#0B0F19` / `#131A2A` / `#60A5FA` |
| **5** | **SaaS Admin / Sistem Internal** | `Inter` + `Inter` | `#FAFAFA` / `#FFFFFF` / `#18181B` | `#09090B` / `#18181B` / `#A78BFA` |
| **6** | **Portal Lembaga / Profil** | `Fraunces` (serif) + `Plus Jakarta Sans` | `#FAF8F5` / `#FFFFFF` / `#15803D` | `#12110F` / `#1C1A17` / `#4ADE80` |
| **7** | **Katalog UMKM / Bento Produk** | `Space Grotesk` + `Plus Jakarta Sans` | `#F7F7F5` / `#FFFFFF` / `#EA580C` | `#111110` / `#1C1B19` / `#FB923C` |
| **8** | **Absensi / Lapangan Mobile-First** | `Plus Jakarta Sans` + `Inter` | `#F8FAFC` / `#FFFFFF` / `#059669` | `#0B0F19` / `#111827` / `#34D399` |

---

## 7. Microcopy Bahasa Indonesia yang Natural

| Hindari | Gunakan |
|:---|:---|
| `Welcome back, Ustadz! 👋` | `Absensi Halaqah · Selasa, 6 Des 2026` |
| `Error 500: Failed to fetch` | `Gagal terhubung ke server. Cek internet Anda, lalu tekan Coba Lagi.` |
| `No data available` | `Belum ada transaksi hari ini. Tekan "Catat Transaksi" untuk memulai.` |
| `Submit` / `Are you sure?` | `Simpan Perubahan` / `Batalkan tagihan SPP Juli 2026 milik Ahmad?` |
