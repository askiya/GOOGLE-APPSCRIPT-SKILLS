<!-- Dibuat oleh scripts/generate-gaya.mjs dari design-references/gaya.json di repo GOOGLE-APPSCRIPT-SKILLS. Ubah di sana. -->
# 24 gaya siap pakai: CSS Apps Script

Semua pasangan teks dan latar di sini sudah dihitung minimal 4.5:1, terang dan gelap. Contoh tampilannya ada di `templates/galeri-gaya.html`: buka di browser untuk melihat dan memilih.

## Cara pakai

1. Kenali jenis aplikasi, pemakai, dan perangkatnya. Jangan tanya hal yang sudah jelas dari permintaan.
2. Tawarkan **2–3 gaya** dari tabel di bawah. Sebut nama, alasan, dan ciri khasnya dalam satu kalimat per gaya.
3. Tunggu pilihan. Kalau member bilang "terserah", pakai gaya pertama di barisnya dan sebutkan.
4. Salin token gaya itu apa adanya, lalu tulis `DESIGN.md` dengan format di bawah.
5. Bangun susunan dan ciri khasnya juga. Mengganti warna saja belum cukup.

Kalau member punya warna lembaga sendiri, ganti `--accent`, `--accent-ink`, dan `--tint` saja, lalu cek kontras teks minimal 4.5:1. Kalau member sudah punya desain, pertahankan desain itu.

## Pasang di Index.html

1. Muat font gaya itu. Contoh untuk Kasir Bersih: `<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">`
2. Di `templates/modern-app-shell.html`, ganti isi `:root` dan `[data-theme="dark"]` dengan blok gaya, dan simpan warna status di bawah ini.
3. Untuk gaya dengan mode bawaan gelap, pakai `<html data-theme="dark">`.

```css
:root { --success:#116234; --warning:#85450a; --danger:#a91d1d; --sidebar-w:248px; }
[data-theme="dark"] { --success:#6fdc9a; --warning:#f7c25c; --danger:#ffa3a3; }
h1, h2, h3 { font-family:var(--font-heading); font-weight:var(--heading-weight); letter-spacing:var(--heading-spacing); }
```

`--accent` untuk tombol utama, tautan, dan fokus. `--tint` untuk bidang sorotan dengan teks `--ink`. Teks Arab selalu `letter-spacing: 0`.

## Pilih menurut aplikasi

| Aplikasi | Gaya yang ditawarkan |
|---|---|
| Kasir, warung, toko | Kasir Bersih, Warung Hangat, Etalase Toko |
| SPP, kas, tabungan, laporan uang | Tagihan Presisi, Buku Kas Tenang, Dompet Segar |
| Absensi dan petugas lapangan | Lapangan Tegas, Jadwal Rapi, Kasir Bersih |
| Sekolah, LMS, kitab, panduan | Buku Catatan, Kitab Digital, Majalah Redaksi |
| TPQ, kuis, game edukasi | Langit Ceria, Buku Catatan, Papan Tugas |
| Klinik, konseling, kesehatan | Klinik Tenang, Jadwal Rapi, Meja Layanan |
| Booking, sewa, travel | Pesan Kamar, Jadwal Rapi, Etalase Produk |
| Stok, inventaris, data master | Gudang Padat, Tabel Warna, Kasir Bersih |
| Admin, tugas tim, HRM | Panel Fokus, Papan Tugas, Tabel Warna |
| CRM, pengaduan, layanan | Meja Layanan, Panel Fokus, Tabel Warna |
| Desa, dinas, yayasan, surat | Lembaga Formal, Gudang Padat, Majalah Redaksi |
| Landing page, portofolio, galeri | Peluncuran Gelap, Etalase Produk, Galeri Susun |
| Dashboard server, API, alat developer | Monokrom Teknis, Panel Fokus, Kitab Digital |

## Blok CSS

### Kasir Bersih (`kasir-bersih`)

Font: Outfit + Plus Jakarta Sans. Mode bawaan: terang.

```css
:root { --bg:#f6f7f9; --surface:#ffffff; --surface-2:#eceff3; --ink:#17191d; --ink-muted:#5a616c; --border:#d9dde3; --accent:#1559d6; --accent-ink:#ffffff; --tint:#e3ecfd;
  --radius:10px; --radius-btn:999px; --shadow:none; --heading-weight:600; --heading-spacing:-0.01em;
  --font:'Plus Jakarta Sans', system-ui, sans-serif; --font-heading:'Outfit', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#101216; --surface:#191c22; --surface-2:#23272f; --ink:#f2f4f7; --ink-muted:#a5adba; --border:#323844; --accent:#7fabff; --accent-ink:#0b1b3a; --tint:#1b2a47; }
```

### Warung Hangat (`warung-hangat`)

Font: Bitter + Figtree. Mode bawaan: terang.

```css
:root { --bg:#f4f1ea; --surface:#fffdf9; --surface-2:#eae5db; --ink:#26231d; --ink-muted:#655e52; --border:#dcd5c8; --accent:#1b6547; --accent-ink:#ffffff; --tint:#dcebe1;
  --radius:12px; --radius-btn:999px; --shadow:0 1px 2px rgba(40,30,20,.12); --heading-weight:600; --heading-spacing:-0.01em;
  --font:'Figtree', system-ui, sans-serif; --font-heading:'Bitter', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#161a17; --surface:#1f2521; --surface-2:#2a312c; --ink:#f3f1ea; --ink-muted:#aeb3a8; --border:#38413b; --accent:#7ccaa2; --accent-ink:#0c2619; --tint:#20382b; }
```

### Etalase Toko (`etalase-toko`)

Font: Hanken Grotesk. Mode bawaan: terang.

```css
:root { --bg:#fafaf4; --surface:#ffffff; --surface-2:#efefe7; --ink:#1a1c1a; --ink-muted:#5d615c; --border:#dedfd6; --accent:#1f2a24; --accent-ink:#ffffff; --tint:#d3f3dd;
  --radius:12px; --radius-btn:999px; --shadow:none; --heading-weight:500; --heading-spacing:-0.02em;
  --font:'Hanken Grotesk', system-ui, sans-serif; --font-heading:'Hanken Grotesk', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#0f1211; --surface:#181c1a; --surface-2:#232826; --ink:#f3f5f3; --ink-muted:#a6ada8; --border:#323936; --accent:#c4f0d2; --accent-ink:#11251a; --tint:#1d3327; }
```

### Pesan Kamar (`pesan-kamar`)

Font: Nunito Sans. Mode bawaan: terang.

```css
:root { --bg:#ffffff; --surface:#ffffff; --surface-2:#f6f4f4; --ink:#252223; --ink-muted:#665f61; --border:#e2dddd; --accent:#bf2c50; --accent-ink:#ffffff; --tint:#fce8ec;
  --radius:16px; --radius-btn:10px; --shadow:0 2px 10px rgba(30,20,25,.08); --heading-weight:700; --heading-spacing:-0.01em;
  --font:'Nunito Sans', system-ui, sans-serif; --font-heading:'Nunito Sans', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#171415; --surface:#211d1e; --surface-2:#2c2728; --ink:#f6f2f3; --ink-muted:#b3a9ab; --border:#3c3436; --accent:#ff8fa6; --accent-ink:#3a0a17; --tint:#421f29; }
```

### Dompet Segar (`dompet-segar`)

Font: Archivo + Figtree. Mode bawaan: terang.

```css
:root { --bg:#edf0ea; --surface:#ffffff; --surface-2:#e2e7de; --ink:#14180f; --ink-muted:#565c50; --border:#d3d9ce; --accent:#235c12; --accent-ink:#ffffff; --tint:#c9efb0;
  --radius:20px; --radius-btn:20px; --shadow:none; --heading-weight:800; --heading-spacing:-0.02em;
  --font:'Figtree', system-ui, sans-serif; --font-heading:'Archivo', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#11150e; --surface:#1a1f16; --surface-2:#252b20; --ink:#f1f5ec; --ink-muted:#abb4a3; --border:#353d2f; --accent:#a9e585; --accent-ink:#14290a; --tint:#27401a; }
```

### Buku Kas Tenang (`buku-kas-tenang`)

Font: Albert Sans. Mode bawaan: terang.

```css
:root { --bg:#f9fafc; --surface:#ffffff; --surface-2:#efeff8; --ink:#2a2739; --ink-muted:#625d78; --border:#e0dfea; --accent:#4556c9; --accent-ink:#ffffff; --tint:#e9ebfb;
  --radius:12px; --radius-btn:999px; --shadow:none; --heading-weight:500; --heading-spacing:-0.01em;
  --font:'Albert Sans', system-ui, sans-serif; --font-heading:'Albert Sans', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#16161f; --surface:#1f1f2a; --surface-2:#2a2a37; --ink:#ededf3; --ink-muted:#a9a9b8; --border:#383848; --accent:#a3b1f5; --accent-ink:#161c45; --tint:#282d4d; }
```

### Tagihan Presisi (`tagihan-presisi`)

Font: Manrope. Mode bawaan: terang.

```css
:root { --bg:#f6f8fb; --surface:#ffffff; --surface-2:#ebf0f6; --ink:#12263b; --ink-muted:#566579; --border:#dce3eb; --accent:#4b3fc4; --accent-ink:#ffffff; --tint:#eae8fb;
  --radius:8px; --radius-btn:8px; --shadow:0 1px 3px rgba(16,36,60,.08); --heading-weight:600; --heading-spacing:-0.02em;
  --font:'Manrope', system-ui, sans-serif; --font-heading:'Manrope', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#0f1624; --surface:#182133; --surface-2:#222d42; --ink:#eef2f8; --ink-muted:#a3b0c3; --border:#303d55; --accent:#a9a1ff; --accent-ink:#18134a; --tint:#28284f; }
```

### Lembaga Formal (`lembaga-formal`)

Font: IBM Plex Sans. Mode bawaan: terang.

```css
:root { --bg:#ffffff; --surface:#ffffff; --surface-2:#f3f4f5; --ink:#1a1b1d; --ink-muted:#55585d; --border:#d8dadd; --accent:#174fb5; --accent-ink:#ffffff; --tint:#e5edfb;
  --radius:0px; --radius-btn:0px; --shadow:none; --heading-weight:400; --heading-spacing:0;
  --font:'IBM Plex Sans', system-ui, sans-serif; --font-heading:'IBM Plex Sans', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#17181a; --surface:#212326; --surface-2:#2d3033; --ink:#f3f4f5; --ink-muted:#b7babf; --border:#41454a; --accent:#8ab4ff; --accent-ink:#0c1f47; --tint:#1e2d4a; }
```

### Buku Catatan (`buku-catatan`)

Font: Lexend + Source Sans 3. Mode bawaan: terang.

```css
:root { --bg:#fbfaf8; --surface:#ffffff; --surface-2:#f2f0ec; --ink:#24262d; --ink-muted:#5f616a; --border:#e2dfd9; --accent:#5a48b8; --accent-ink:#ffffff; --tint:#ece8f8;
  --radius:12px; --radius-btn:8px; --shadow:none; --heading-weight:600; --heading-spacing:-0.01em;
  --font:'Source Sans 3', system-ui, sans-serif; --font-heading:'Lexend', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#17181d; --surface:#212329; --surface-2:#2c2e36; --ink:#f2f2f5; --ink-muted:#adafb9; --border:#3b3e48; --accent:#b7a9f7; --accent-ink:#1f1650; --tint:#2f2b4b; }
```

### Kitab Digital (`kitab-digital`)

Font: Reddit Sans. Mode bawaan: terang.

```css
:root { --bg:#ffffff; --surface:#ffffff; --surface-2:#f6f5f4; --ink:#211e1b; --ink-muted:#605a54; --border:#e6e3e0; --accent:#302a26; --accent-ink:#ffffff; --tint:#fdeee6;
  --radius:12px; --radius-btn:999px; --shadow:none; --heading-weight:500; --heading-spacing:-0.02em;
  --font:'Reddit Sans', system-ui, sans-serif; --font-heading:'Reddit Sans', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#191715; --surface:#23201e; --surface-2:#2e2a27; --ink:#f5f3f1; --ink-muted:#b4ada6; --border:#3f3a36; --accent:#f3e7df; --accent-ink:#2a1c14; --tint:#43291c; }
```

### Lapangan Tegas (`lapangan-tegas`)

Font: Sora + Work Sans. Mode bawaan: terang.

```css
:root { --bg:#ffffff; --surface:#ffffff; --surface-2:#f1f1f1; --ink:#121212; --ink-muted:#4f4f4f; --border:#d4d4d4; --accent:#161616; --accent-ink:#ffffff; --tint:#e9e9e9;
  --radius:14px; --radius-btn:999px; --shadow:none; --heading-weight:700; --heading-spacing:-0.02em;
  --font:'Work Sans', system-ui, sans-serif; --font-heading:'Sora', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#121212; --surface:#1d1d1d; --surface-2:#2a2a2a; --ink:#f5f5f5; --ink-muted:#b5b5b5; --border:#3d3d3d; --accent:#f5f5f5; --accent-ink:#161616; --tint:#333333; }
```

### Klinik Tenang (`klinik-tenang`)

Font: Newsreader + Mulish. Mode bawaan: terang.

```css
:root { --bg:#f6f1e9; --surface:#fffdfa; --surface-2:#ebe5da; --ink:#23211e; --ink-muted:#645e55; --border:#ddd5c8; --accent:#2862b8; --accent-ink:#ffffff; --tint:#e1e7d5;
  --radius:20px; --radius-btn:999px; --shadow:none; --heading-weight:500; --heading-spacing:-0.01em;
  --font:'Mulish', system-ui, sans-serif; --font-heading:'Newsreader', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#191815; --surface:#23211d; --surface-2:#2f2c27; --ink:#f4f0e9; --ink-muted:#b5aea2; --border:#403c35; --accent:#92bdf7; --accent-ink:#0e2446; --tint:#313827; }
```

### Jadwal Rapi (`jadwal-rapi`)

Font: Bricolage Grotesque + DM Sans. Mode bawaan: terang.

```css
:root { --bg:#fafafa; --surface:#ffffff; --surface-2:#f1f2f4; --ink:#191a1c; --ink-muted:#5c616a; --border:#dfe1e5; --accent:#26282c; --accent-ink:#ffffff; --tint:#e6eefc;
  --radius:12px; --radius-btn:8px; --shadow:0 1px 2px rgba(20,24,32,.06); --heading-weight:600; --heading-spacing:-0.02em;
  --font:'DM Sans', system-ui, sans-serif; --font-heading:'Bricolage Grotesque', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#131416; --surface:#1c1e21; --surface-2:#282a2e; --ink:#f4f5f6; --ink-muted:#a9adb5; --border:#383b41; --accent:#eceef1; --accent-ink:#191b1e; --tint:#24324b; }
```

### Meja Layanan (`meja-layanan`)

Font: Instrument Sans. Mode bawaan: terang.

```css
:root { --bg:#f5f2ed; --surface:#ffffff; --surface-2:#ebe7e0; --ink:#1c1b19; --ink-muted:#605d57; --border:#d8d3ca; --accent:#a43e08; --accent-ink:#ffffff; --tint:#fbe6d9;
  --radius:12px; --radius-btn:8px; --shadow:none; --heading-weight:500; --heading-spacing:-0.01em;
  --font:'Instrument Sans', system-ui, sans-serif; --font-heading:'Instrument Sans', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#181715; --surface:#22211e; --surface-2:#2e2c28; --ink:#f4f2ee; --ink-muted:#b3aea6; --border:#3f3c36; --accent:#ffa873; --accent-ink:#3b1603; --tint:#432818; }
```

### Panel Fokus (`panel-fokus`)

Font: Geist. Mode bawaan: gelap.

```css
:root { --bg:#f7f7f9; --surface:#ffffff; --surface-2:#eeeef2; --ink:#1c1d22; --ink-muted:#5d606b; --border:#dcdde4; --accent:#4c57b5; --accent-ink:#ffffff; --tint:#e8eaf8;
  --radius:10px; --radius-btn:8px; --shadow:none; --heading-weight:600; --heading-spacing:-0.02em;
  --font:'Geist', system-ui, sans-serif; --font-heading:'Geist', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#0c0d10; --surface:#14161a; --surface-2:#1d1f25; --ink:#f4f5f7; --ink-muted:#a0a5b0; --border:#2a2d35; --accent:#9ba5f5; --accent-ink:#14183d; --tint:#22253f; }
```

### Tabel Warna (`tabel-warna`)

Font: Figtree. Mode bawaan: terang.

```css
:root { --bg:#f9fafb; --surface:#ffffff; --surface-2:#eef1f4; --ink:#1c222c; --ink-muted:#58606b; --border:#dbdfe4; --accent:#24303f; --accent-ink:#ffffff; --tint:#dcefe6;
  --radius:10px; --radius-btn:10px; --shadow:none; --heading-weight:600; --heading-spacing:-0.01em;
  --font:'Figtree', system-ui, sans-serif; --font-heading:'Figtree', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#12161c; --surface:#1b2028; --surface-2:#262c36; --ink:#f1f4f7; --ink-muted:#a7b0bc; --border:#363e4a; --accent:#dbe5ef; --accent-ink:#18222e; --tint:#203a31; }
```

### Papan Tugas (`papan-tugas`)

Font: Poppins + Figtree. Mode bawaan: terang.

```css
:root { --bg:#f4f6fd; --surface:#ffffff; --surface-2:#e9edfa; --ink:#2c2e38; --ink-muted:#5b5f70; --border:#d9deef; --accent:#4f4dc9; --accent-ink:#ffffff; --tint:#e5e5fc;
  --radius:16px; --radius-btn:999px; --shadow:0 4px 16px rgba(50,60,120,.08); --heading-weight:600; --heading-spacing:-0.02em;
  --font:'Figtree', system-ui, sans-serif; --font-heading:'Poppins', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#14151e; --surface:#1e202b; --surface-2:#2a2c3a; --ink:#f1f2f8; --ink-muted:#a8acbe; --border:#3a3d4f; --accent:#aeaefc; --accent-ink:#1a1a4d; --tint:#2b2c52; }
```

### Gudang Padat (`gudang-padat`)

Font: Public Sans. Mode bawaan: terang.

```css
:root { --bg:#f4f5f7; --surface:#ffffff; --surface-2:#e8ebee; --ink:#172431; --ink-muted:#4b5c6d; --border:#d3d9df; --accent:#0f55b3; --accent-ink:#ffffff; --tint:#e2f0fb;
  --radius:8px; --radius-btn:8px; --shadow:none; --heading-weight:600; --heading-spacing:0;
  --font:'Public Sans', system-ui, sans-serif; --font-heading:'Public Sans', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#11171d; --surface:#1a222a; --surface-2:#252f39; --ink:#eef2f6; --ink-muted:#a5b2bf; --border:#364350; --accent:#82b8f7; --accent-ink:#0a2141; --tint:#1b3047; }
```

### Monokrom Teknis (`monokrom-teknis`)

Font: Geist. Mode bawaan: terang.

```css
:root { --bg:#fafafa; --surface:#ffffff; --surface-2:#f2f2f2; --ink:#1a1a1a; --ink-muted:#5c5c5c; --border:#e2e2e2; --accent:#1f1f1f; --accent-ink:#ffffff; --tint:#e4eefc;
  --radius:8px; --radius-btn:6px; --shadow:0 1px 1px rgba(0,0,0,.04); --heading-weight:600; --heading-spacing:-0.03em;
  --font:'Geist', system-ui, sans-serif; --font-heading:'Geist', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#111111; --surface:#1a1a1a; --surface-2:#262626; --ink:#f2f2f2; --ink-muted:#a8a8a8; --border:#363636; --accent:#ededed; --accent-ink:#1a1a1a; --tint:#1c2d47; }
```

### Peluncuran Gelap (`peluncuran-gelap`)

Font: Onest. Mode bawaan: gelap.

```css
:root { --bg:#f6f6f7; --surface:#ffffff; --surface-2:#ececee; --ink:#18191c; --ink-muted:#5b5d63; --border:#dcdde0; --accent:#1d1f23; --accent-ink:#ffffff; --tint:#fbe6e4;
  --radius:14px; --radius-btn:999px; --shadow:none; --heading-weight:600; --heading-spacing:-0.02em;
  --font:'Onest', system-ui, sans-serif; --font-heading:'Onest', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#0a0b0d; --surface:#131417; --surface-2:#1c1e22; --ink:#f3f4f6; --ink-muted:#a3a6ac; --border:#2b2e33; --accent:#f3f4f6; --accent-ink:#15171a; --tint:#3a1f20; }
```

### Langit Ceria (`langit-ceria`)

Font: Baloo 2 + Nunito. Mode bawaan: terang.

```css
:root { --bg:#eaf4fe; --surface:#ffffff; --surface-2:#d9eafb; --ink:#0d2a52; --ink-muted:#45597a; --border:#c3daf2; --accent:#0d50b8; --accent-ink:#ffffff; --tint:#fbe3f5;
  --radius:24px; --radius-btn:999px; --shadow:0 6px 18px rgba(10,50,120,.10); --heading-weight:700; --heading-spacing:-0.01em;
  --font:'Nunito', system-ui, sans-serif; --font-heading:'Baloo 2', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#0c1a33; --surface:#142547; --surface-2:#1e3259; --ink:#eef5ff; --ink-muted:#a9bcdb; --border:#2d446f; --accent:#86b9ff; --accent-ink:#08224c; --tint:#42254d; }
```

### Majalah Redaksi (`majalah-redaksi`)

Font: Libre Franklin + Source Serif 4. Mode bawaan: terang.

```css
:root { --bg:#ffffff; --surface:#ffffff; --surface-2:#f1f4f8; --ink:#14181f; --ink-muted:#515c6b; --border:#dbe1e8; --accent:#b3134f; --accent-ink:#ffffff; --tint:#fde6ee;
  --radius:6px; --radius-btn:6px; --shadow:none; --heading-weight:800; --heading-spacing:-0.02em;
  --font:'Source Serif 4', system-ui, sans-serif; --font-heading:'Libre Franklin', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#12151b; --surface:#1b2028; --surface-2:#262d37; --ink:#f2f4f7; --ink-muted:#a8b2c0; --border:#37414e; --accent:#ff8cb4; --accent-ink:#40051d; --tint:#431c2d; }
```

### Etalase Produk (`etalase-produk`)

Font: Red Hat Display + Red Hat Text. Mode bawaan: terang.

```css
:root { --bg:#f6f6f8; --surface:#ffffff; --surface-2:#ececef; --ink:#1e1e21; --ink-muted:#5f5f65; --border:#dedee2; --accent:#135cb0; --accent-ink:#ffffff; --tint:#e4eefa;
  --radius:18px; --radius-btn:999px; --shadow:none; --heading-weight:600; --heading-spacing:-0.02em;
  --font:'Red Hat Text', system-ui, sans-serif; --font-heading:'Red Hat Display', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#151517; --surface:#202023; --surface-2:#2c2c30; --ink:#f5f5f7; --ink-muted:#afafb6; --border:#3c3c41; --accent:#78b4f8; --accent-ink:#0a2444; --tint:#1e3048; }
```

### Galeri Susun (`galeri-susun`)

Font: Rubik. Mode bawaan: terang.

```css
:root { --bg:#fcfbf9; --surface:#ffffff; --surface-2:#f0efea; --ink:#25221f; --ink-muted:#605d56; --border:#dfddd5; --accent:#b01b2e; --accent-ink:#ffffff; --tint:#fbe7e6;
  --radius:16px; --radius-btn:16px; --shadow:none; --heading-weight:600; --heading-spacing:-0.02em;
  --font:'Rubik', system-ui, sans-serif; --font-heading:'Rubik', system-ui, sans-serif; }
[data-theme="dark"] { --bg:#181715; --surface:#22201e; --surface-2:#2e2c29; --ink:#f5f3f0; --ink-muted:#b3afa7; --border:#3f3c37; --accent:#ff9492; --accent-ink:#420a10; --tint:#43201f; }
```

## Susunan dan ciri khas

### Kasir Bersih (`kasir-bersih`)

- Untuk: kasir, POS toko, minimarket. Karakter: cepat, jelas, satu warna aksi. Mode bawaan: terang.
- Susunan: Produk di kiri, keranjang tetap di kanan. Di HP, keranjang menjadi panel bawah.
- Ciri khas: Total belanja adalah angka terbesar di layar, dan tombol Bayar selebar keranjang.
- Hindari: warna kedua pada tombol dan bayangan di kartu produk.
- Font: Outfit + Plus Jakarta Sans.

### Warung Hangat (`warung-hangat`)

- Untuk: warung, kafe, katering, pesan makanan. Karakter: hangat, akrab, seperti papan menu. Mode bawaan: terang.
- Susunan: Menu dikelompokkan per kategori, foto kecil di kanan nama menu.
- Ciri khas: Tombol pesan bulat melayang di kanan bawah dengan jumlah pesanan.
- Hindari: emas di luar urusan poin atau promo.
- Font: Bitter + Figtree.

### Etalase Toko (`etalase-toko`)

- Untuk: toko online, katalog produk, order WhatsApp. Karakter: tenang, foto produk yang bicara. Mode bawaan: terang.
- Susunan: Foto besar di atas, lalu grid produk dua kolom di HP dan empat di desktop.
- Ciri khas: Kotak promo hijau muda menjadi satu-satunya bidang berwarna.
- Hindari: warna latar ketiga dan bayangan tebal.
- Font: Hanken Grotesk.

### Pesan Kamar (`pesan-kamar`)

- Untuk: penginapan, sewa tempat, wisata, umrah dan travel. Karakter: ramah, lapang, mengundang. Mode bawaan: terang.
- Susunan: Kolom cari di atas, kartu foto di bawahnya, panel pesan menempel saat digulir.
- Ciri khas: Kolom cari tiga bagian (tempat, tanggal, jumlah orang) dalam satu kapsul.
- Hindari: judul sangat tebal dan lebih dari satu tombol berwarna per kartu.
- Font: Nunito Sans.

### Dompet Segar (`dompet-segar`)

- Untuk: tabungan santri, dompet digital, kas RT. Karakter: segar, tegas, mudah dibaca. Mode bawaan: terang.
- Susunan: Saldo di kartu paling atas, dua tombol utama, lalu riwayat.
- Ciri khas: Saldo ditulis sangat tebal di atas bidang hijau muda.
- Hindari: hijau aksi sebagai tanda status lunas.
- Font: Archivo + Figtree.

### Buku Kas Tenang (`buku-kas-tenang`)

- Untuk: buku kas, laporan keuangan, arus kas. Karakter: tenang, ringan, teliti. Mode bawaan: terang.
- Susunan: Grafik arus kas lebar di atas, tabel transaksi rapat di bawah.
- Ciri khas: Menu samping gelap (latar ink, teks surface) membingkai lembar laporan yang terang.
- Hindari: huruf sangat tebal dan dua tombol penuh berdampingan.
- Font: Albert Sans.

### Tagihan Presisi (`tagihan-presisi`)

- Untuk: SPP, tagihan, invoice, langganan. Karakter: presisi, rapi, terpercaya. Mode bawaan: terang.
- Susunan: Ringkasan tagihan di kiri, rincian dan bukti bayar di kanan.
- Ciri khas: Semua nominal memakai angka sejajar rata kanan dengan garis total di bawahnya.
- Hindari: warna aksi untuk teks panjang.
- Font: Manrope.

### Lembaga Formal (`lembaga-formal`)

- Untuk: kantor desa, dinas, yayasan, surat menyurat. Karakter: resmi, datar, tertib. Mode bawaan: terang.
- Susunan: Kepala halaman penuh, lalu kolom isian dan tabel bergaris tipis.
- Ciri khas: Semua sudut siku, dan bagian aktif ditandai garis tebal di sisi kiri.
- Hindari: sudut membulat dan bayangan.
- Font: IBM Plex Sans.

### Buku Catatan (`buku-catatan`)

- Untuk: LMS, materi belajar, catatan halaqah. Karakter: ramah, rapi, seperti buku tulis. Mode bawaan: terang.
- Susunan: Daftar bab di kiri, isi materi selebar 70 karakter di tengah.
- Ciri khas: Pelajaran yang sedang dibaca tampil di kartu berwarna lembut (tint), lainnya putih.
- Hindari: warna aksi sebagai latar besar.
- Font: Lexend + Source Sans 3.

### Kitab Digital (`kitab-digital`)

- Untuk: panduan, kitab, SOP, bantuan aplikasi. Karakter: bening, fokus membaca. Mode bawaan: terang.
- Susunan: Daftar isi di kiri, bacaan di tengah, pencarian selalu terlihat.
- Ciri khas: Istilah penting diberi sorotan jingga muda (tint), tombol tetap gelap.
- Hindari: jingga sebagai warna tombol.
- Font: Reddit Sans.

### Lapangan Tegas (`lapangan-tegas`)

- Untuk: absensi lapangan, kurir, sopir, petugas keliling. Karakter: kontras tinggi, terbaca di bawah matahari. Mode bawaan: terang.
- Susunan: Satu tugas per layar, tombol utama menempel di bawah selebar layar.
- Ciri khas: Pita hitam di atas berisi status sekarang, misalnya "Belum absen masuk".
- Hindari: warna aksen tambahan dan teks abu-abu muda.
- Font: Sora + Work Sans.

### Klinik Tenang (`klinik-tenang`)

- Untuk: klinik, konseling, posyandu, catatan kesehatan. Karakter: hangat, lembut, tidak menakutkan. Mode bawaan: terang.
- Susunan: Jadwal hari ini di atas, riwayat pasien sebagai garis waktu.
- Ciri khas: Judul serif di atas latar kertas hangat, dan satu tombol biru per layar.
- Hindari: biru untuk ikon atau hiasan.
- Font: Newsreader + Mulish.

### Jadwal Rapi (`jadwal-rapi`)

- Untuk: booking, jadwal guru, antrean, reservasi lapangan. Karakter: lugas, ringan, ramah. Mode bawaan: terang.
- Susunan: Pilih tanggal di kiri, pilih jam di kanan. Di HP, satu langkah per layar.
- Ciri khas: Jam tersedia tampil sebagai tombol besar, jam penuh dicoret.
- Hindari: warna terang pada tombol utama.
- Font: Bricolage Grotesque + DM Sans.

### Meja Layanan (`meja-layanan`)

- Untuk: CRM, layanan pelanggan, pengaduan, helpdesk. Karakter: ramah, terarah, banyak membaca. Mode bawaan: terang.
- Susunan: Tiga kolom: daftar pesan, percakapan, dan data orangnya.
- Ciri khas: Pesan yang menunggu balasan diberi garis oranye tua di kirinya.
- Hindari: putih polos sebagai latar halaman.
- Font: Instrument Sans.

### Panel Fokus (`panel-fokus`)

- Untuk: panel admin, pelacak tugas, sistem internal. Karakter: gelap, padat, tajam. Mode bawaan: gelap.
- Susunan: Menu samping sempit, daftar rapat, rincian terbuka di panel kanan.
- Ciri khas: Lapisan abu-abu bertingkat menggantikan bayangan, dan baris aktif sedikit lebih terang.
- Hindari: warna aksi sebagai latar kartu.
- Font: Geist.

### Tabel Warna (`tabel-warna`)

- Untuk: data siswa, inventaris, database sederhana. Karakter: sederhana, jelas, sedikit berwarna. Mode bawaan: terang.
- Susunan: Tabel penuh dengan kolom pertama menempel, filter di atasnya.
- Ciri khas: Pilihan dalam sel tampil sebagai label berwarna, judul kolom tetap netral.
- Hindari: warna tautan pada tombol utama.
- Font: Figtree.

### Papan Tugas (`papan-tugas`)

- Untuk: kanban, panitia acara, proyek tim. Karakter: cerah, terlihat statusnya. Mode bawaan: terang.
- Susunan: Kolom per status, kartu tugas bisa digeser, jumlah di kepala kolom.
- Ciri khas: Kepala kolom memakai warna status, isi kartu tetap putih.
- Hindari: warna status pada tombol.
- Font: Poppins + Figtree.

### Gudang Padat (`gudang-padat`)

- Untuk: stok gudang, barang masuk keluar, produksi. Karakter: padat, tertib, banyak data. Mode bawaan: terang.
- Susunan: Tab modul di atas, filter satu baris, lalu tabel stok yang rapat.
- Ciri khas: Pita abu-abu selebar layar memisahkan bagian, dan stok kritis naik ke atas.
- Hindari: kartu melayang dan jarak yang terlalu lega.
- Font: Public Sans.

### Monokrom Teknis (`monokrom-teknis`)

- Untuk: dashboard server, API, alat developer. Karakter: hitam putih, teknis, presisi. Mode bawaan: terang.
- Susunan: Kartu status di atas, log di bawah, aksi di pojok kanan.
- Ciri khas: Kode, waktu, dan ID memakai huruf monospace.
- Hindari: warna hiasan selain status.
- Font: Geist.

### Peluncuran Gelap (`peluncuran-gelap`)

- Untuk: landing page aplikasi, produk digital, event. Karakter: gelap, dramatis, fokus ke produk. Mode bawaan: gelap.
- Susunan: Judul besar, tangkapan layar aplikasi, tiga fitur, lalu ajakan.
- Ciri khas: Tangkapan layar aplikasi asli menjadi gambar utama, tombol ajakan putih.
- Hindari: gradasi dan cahaya neon sebagai hiasan.
- Font: Onest.

### Langit Ceria (`langit-ceria`)

- Untuk: game edukasi, TPQ, kuis anak, presentasi. Karakter: ceria, ringan, penuh semangat. Mode bawaan: terang.
- Susunan: Langkah demi langkah dengan kartu besar dan kemajuan di atas.
- Ciri khas: Latar biru langit, dan lencana merah muda (tint) muncul saat anak berhasil.
- Hindari: teks hitam pekat dan tombol kecil.
- Font: Baloo 2 + Nunito.

### Majalah Redaksi (`majalah-redaksi`)

- Untuk: blog, berita sekolah, buletin, profil lembaga. Karakter: tegas, berisi, seperti majalah. Mode bawaan: terang.
- Susunan: Satu berita utama besar, lalu daftar berita bergaris tanpa kartu.
- Ciri khas: Judul tebal dua baris dan pita penutup merah muda tua.
- Hindari: dua warna aksen dalam satu halaman.
- Font: Libre Franklin + Source Serif 4.

### Etalase Produk (`etalase-produk`)

- Untuk: satu produk unggulan, portofolio, brosur. Karakter: hening, seperti ruang pamer. Mode bawaan: terang.
- Susunan: Satu produk per layar, latar terang dan gelap bergantian.
- Ciri khas: Bayangan lembut hanya ada di bawah foto produk.
- Hindari: gradasi hias dan lebih dari satu warna tautan.
- Font: Red Hat Display + Red Hat Text.

### Galeri Susun (`galeri-susun`)

- Untuk: galeri kegiatan, portofolio karya, katalog desain. Karakter: hangat, foto rapat, minim hiasan. Mode bawaan: terang.
- Susunan: Susunan foto bertingkat, dua kolom di HP dan lima di desktop, jarak 8px.
- Ciri khas: Foto adalah kartunya: tanpa bingkai, label kategori di pojok foto.
- Hindari: bayangan pada foto dan teks panjang di kartu.
- Font: Rubik.

## Format DESIGN.md

```markdown
# DESIGN.md: <nama aplikasi>

Gaya: <nama gaya> (<id>). Mode bawaan: <terang/gelap>.
Pemakai dan tugas utama: <siapa, melakukan apa, di perangkat apa>

## Warna
bg, surface, surface-2, ink, ink-muted, border, accent, accent-ink, tint (terang dan gelap)
## Huruf
judul, isi, bobot judul, ukuran (isi 16px, angka tabular)
## Bentuk
radius kartu, radius tombol, bayangan, jarak kelipatan 4px
## Susunan dan ciri khas
<disalin dari gaya, disesuaikan dengan layar aplikasi ini>
## Keadaan data
memuat, kosong, gagal, berhasil
## Hindari
<dari gaya> + logo, nama, foto, atau ilustrasi merek lain
```

## Sumber dan lisensi

Gaya ini adalah ringkasan dan adaptasi Santriverse dari analisis desain di [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) (commit `7bbe41f`, lisensi MIT). Warna disesuaikan, font diganti Google Fonts, dan nama dibuat baru. Santriverse tidak berafiliasi dengan perusahaan yang disebut di daftar sumber.

Folder sumber: kasir-bersih ← squareup; warung-hangat ← starbucks; etalase-toko ← shopify; pesan-kamar ← airbnb; dompet-segar ← wise; buku-kas-tenang ← mercury; tagihan-presisi ← stripe; lembaga-formal ← ibm; buku-catatan ← notion; kitab-digital ← gitbook; lapangan-tegas ← uber; klinik-tenang ← oura; jadwal-rapi ← cal; meja-layanan ← intercom; panel-fokus ← linear.app; tabel-warna ← airtable; papan-tugas ← monday; gudang-padat ← sap; monokrom-teknis ← vercel; peluncuran-gelap ← raycast; langit-ceria ← gamma; majalah-redaksi ← ghost; etalase-produk ← apple; galeri-susun ← pinterest.

```text
MIT License

Copyright (c) 2026 VoltAgent

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
