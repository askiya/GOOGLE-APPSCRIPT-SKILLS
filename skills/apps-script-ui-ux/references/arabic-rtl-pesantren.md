# Panduan Teks Arab, Bilingual & RTL untuk Aplikasi Pesantren / Madrasah (GAS)

Aplikasi pesantren, tahfidz, madrasah, dan lembaga Islam di Indonesia sering menampilkan **teks Arab** (ayat Al-Qur'an, hadits, nama kitab, doa, mutabaah hafalan, rapor/ijazah bilingual Arab–Indonesia) baik sebagai potongan di dalam UI Indonesia (`LTR`) maupun halaman penuh berbahasa Arab (`RTL`).

Ikuti aturan teknis ini agar huruf Arab tidak pernah terputus, arah tanda baca tidak kacau, dan hasil cetak PDF tetap rapi.

---

## 1. 7 Aturan Wajib Teks Arab & RTL

1. **Mutlak `letter-spacing: 0` pada Huruf Arab:**
   Huruf Arab adalah aksara bersambung (*cursive*). Menambahkan `letter-spacing` (termasuk dari utilitas Tailwind seperti `tracking-tight` atau `tracking-wide`) akan **memutus sambungan antar huruf** dan merusak keterbacaan! Selalu paksa `letter-spacing: 0 !important;` pada semua elemen berbahasa Arab.
2. **Deklarasi Eksplisit `lang="ar"` dan `dir="rtl"`:**
   - Untuk halaman penuh Arab: `<html lang="ar" dir="rtl">`.
   - Untuk blok ayat/kitab di dalam halaman Indonesia (`lang="id"`): bungkus dengan `<p lang="ar" dir="rtl" class="arabic-text">...</p>`.
3. **Isolasi Teks Campuran Arab–Latin dengan `<bdi>`:**
   Jika nama kitab/istilah Arab muncul di tengah kalimat Indonesia (atau angka/kode ID Latin muncul di tengah kalimat Arab), bungkus dengan `<bdi dir="rtl">...</bdi>` (atau `unicode-bidi: isolate`) agar tanda kurung, titik, dan angka tidak melompat ke ujung baris yang salah!
4. **Gunakan Font Arab Khusus + `line-height` Lega (`1.9–2.2`):**
   Font Latin default membuat harakat (fathah, kasrah, dhammah, tasydid) bertabrakan dengan baris di atas/bawahnya. Gunakan Google Fonts Arab yang tajam:
   - **Ayat Al-Qur'an / Kitab / Sertifikat:** `Amiri` atau `Scheherazade New` (serif klasik).
   - **UI Aplikasi / Label Menu / Tabel:** `Noto Naskh Arabic` atau `IBM Plex Sans Arabic`.
5. **Gunakan CSS Logical Properties (Bukan `left`/`right`):**
   Ganti `margin-left`, `padding-right`, `border-left`, `text-align: left` menjadi **`margin-inline-start`**, **`padding-inline-end`**, **`border-inline-start`**, dan **`text-align: start`** agar layout otomatis bercermin rapi saat berpindah antara mode Indonesia (`LTR`) dan Arab (`RTL`).
6. **Balik Hanya Ikon Bermakna Arah:**
   Pada mode `dir="rtl"`, ikon panah "Kembali/Lanjut" dan ikon daftar berarah dicerminkan (`transform: scaleX(-1)`). **Jangan** membalik ikon universal seperti jam, centang, kaca pembesar, atau logo lembaga!
7. **Konsistensi Sistem Angka:**
   Pilih 1 sistem angka per layar — umumnya di pesantren Indonesia tetap memakai angka Barat (`0-9`) untuk nominal SPP/nilai/tanggal agar seragam dengan administrasi nasional, atau angka Arab-Indic (`٠-٩`) khusus pada nomor ayat Al-Qur'an.

---

## 2. Snippet CSS Siap Pakai (Salin ke `Index.html` / `style.css`)

```html
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Noto+Naskh+Arabic:wght@400;500;600&display=swap" rel="stylesheet">
```

```css
.arabic-ui {
  font-family: 'Noto Naskh Arabic', 'Amiri', serif;
  direction: rtl;
  unicode-bidi: isolate;
  letter-spacing: 0 !important;
  line-height: 1.9;
  font-size: 1.05em;
}

.arabic-quran {
  font-family: 'Amiri', 'Scheherazade New', serif;
  direction: rtl;
  unicode-bidi: isolate;
  letter-spacing: 0 !important;
  line-height: 2.2;
  font-size: 1.35rem;
  font-feature-settings: "liga" 1, "calt" 1;
}

/* Contoh komponen logical properties (aman untuk LTR maupun RTL) */
.card-accent {
  border-inline-start: 3px solid var(--accent);
  padding-inline-start: 14px;
  text-align: start;
}

[dir="rtl"] .icon-directional {
  transform: scaleX(-1);
}
```

---

## 3. Contoh Markup Campuran (Mutabaah Tahfidz / Rapor Bilingual)

```html
<article class="card card-accent">
  <h3>Setoran Harian · Juz 30</h3>
  <p>
    Santri menyetorkan surat <bdi lang="ar" dir="rtl" class="arabic-ui">النَّبَأ</bdi>
    ayat 1–20 dengan predikat <strong>Mumtaz</strong>.
  </p>
  <blockquote lang="ar" dir="rtl" class="arabic-quran">
    عَمَّ يَتَسَاءَلُونَ ۝ عَنِ النَّبَإِ الْعَظِيمِ
  </blockquote>
</article>
```

---

## 4. Catatan Cetak PDF (Rapor & Sertifikat Bilingual)
- Saat mencetak lewat `@media print` browser, pastikan font `Amiri` / `Noto Naskh Arabic` sudah selesai termuat (`document.fonts.ready`) sebelum memanggil `window.print()`.
- Saat memakai `jsPDF` di browser, font bawaan jsPDF **tidak mendukung huruf Arab/UTF-8** tanpa embedding TTF custom; untuk rapor/sertifikat bertuliskan Arab, utamakan **`apps-script-documents` (Google Docs/Slides template)** atau **Browser `@media print` ke PDF**!
