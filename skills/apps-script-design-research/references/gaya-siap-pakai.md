<!-- Dibuat oleh scripts/generate-gaya.mjs dari design-references/gaya.json di repo GOOGLE-APPSCRIPT-SKILLS. Ubah di sana. -->
# 24 gaya siap pakai: memilih

Dipakai saat member ingin tampilan yang bagus tetapi belum punya desain. Bisa dipakai tanpa internet dan tanpa MCP. Token CSS-nya ada di skill `apps-script-ui-ux` (`references/gaya-css.md`). Kalau skill itu tidak terpasang, pakai tabel warna di bawah.

## Cara pakai

1. Kenali jenis aplikasi, pemakai, dan perangkatnya. Jangan tanya hal yang sudah jelas dari permintaan.
2. Tawarkan **2–3 gaya** dari tabel di bawah. Sebut nama, alasan, dan ciri khasnya dalam satu kalimat per gaya.
3. Tunggu pilihan. Kalau member bilang "terserah", pakai gaya pertama di barisnya dan sebutkan.
4. Salin token gaya itu apa adanya, lalu tulis `DESIGN.md` dengan format di bawah.
5. Bangun susunan dan ciri khasnya juga. Mengganti warna saja belum cukup.

Kalau member punya warna lembaga sendiri, ganti `--accent`, `--accent-ink`, dan `--tint` saja, lalu cek kontras teks minimal 4.5:1. Kalau member sudah punya desain, pertahankan desain itu.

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

## Rincian gaya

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

## Warna (terang / gelap)

| Gaya | bg | surface | ink | ink-muted | border | accent | accent-ink | tint | Radius kartu / tombol |
|---|---|---|---|---|---|---|---|---|---|
| kasir-bersih | #f6f7f9 / #101216 | #ffffff / #191c22 | #17191d / #f2f4f7 | #5a616c / #a5adba | #d9dde3 / #323844 | #1559d6 / #7fabff | #ffffff / #0b1b3a | #e3ecfd / #1b2a47 | 10px / 999px |
| warung-hangat | #f4f1ea / #161a17 | #fffdf9 / #1f2521 | #26231d / #f3f1ea | #655e52 / #aeb3a8 | #dcd5c8 / #38413b | #1b6547 / #7ccaa2 | #ffffff / #0c2619 | #dcebe1 / #20382b | 12px / 999px |
| etalase-toko | #fafaf4 / #0f1211 | #ffffff / #181c1a | #1a1c1a / #f3f5f3 | #5d615c / #a6ada8 | #dedfd6 / #323936 | #1f2a24 / #c4f0d2 | #ffffff / #11251a | #d3f3dd / #1d3327 | 12px / 999px |
| pesan-kamar | #ffffff / #171415 | #ffffff / #211d1e | #252223 / #f6f2f3 | #665f61 / #b3a9ab | #e2dddd / #3c3436 | #bf2c50 / #ff8fa6 | #ffffff / #3a0a17 | #fce8ec / #421f29 | 16px / 10px |
| dompet-segar | #edf0ea / #11150e | #ffffff / #1a1f16 | #14180f / #f1f5ec | #565c50 / #abb4a3 | #d3d9ce / #353d2f | #235c12 / #a9e585 | #ffffff / #14290a | #c9efb0 / #27401a | 20px / 20px |
| buku-kas-tenang | #f9fafc / #16161f | #ffffff / #1f1f2a | #2a2739 / #ededf3 | #625d78 / #a9a9b8 | #e0dfea / #383848 | #4556c9 / #a3b1f5 | #ffffff / #161c45 | #e9ebfb / #282d4d | 12px / 999px |
| tagihan-presisi | #f6f8fb / #0f1624 | #ffffff / #182133 | #12263b / #eef2f8 | #566579 / #a3b0c3 | #dce3eb / #303d55 | #4b3fc4 / #a9a1ff | #ffffff / #18134a | #eae8fb / #28284f | 8px / 8px |
| lembaga-formal | #ffffff / #17181a | #ffffff / #212326 | #1a1b1d / #f3f4f5 | #55585d / #b7babf | #d8dadd / #41454a | #174fb5 / #8ab4ff | #ffffff / #0c1f47 | #e5edfb / #1e2d4a | 0px / 0px |
| buku-catatan | #fbfaf8 / #17181d | #ffffff / #212329 | #24262d / #f2f2f5 | #5f616a / #adafb9 | #e2dfd9 / #3b3e48 | #5a48b8 / #b7a9f7 | #ffffff / #1f1650 | #ece8f8 / #2f2b4b | 12px / 8px |
| kitab-digital | #ffffff / #191715 | #ffffff / #23201e | #211e1b / #f5f3f1 | #605a54 / #b4ada6 | #e6e3e0 / #3f3a36 | #302a26 / #f3e7df | #ffffff / #2a1c14 | #fdeee6 / #43291c | 12px / 999px |
| lapangan-tegas | #ffffff / #121212 | #ffffff / #1d1d1d | #121212 / #f5f5f5 | #4f4f4f / #b5b5b5 | #d4d4d4 / #3d3d3d | #161616 / #f5f5f5 | #ffffff / #161616 | #e9e9e9 / #333333 | 14px / 999px |
| klinik-tenang | #f6f1e9 / #191815 | #fffdfa / #23211d | #23211e / #f4f0e9 | #645e55 / #b5aea2 | #ddd5c8 / #403c35 | #2862b8 / #92bdf7 | #ffffff / #0e2446 | #e1e7d5 / #313827 | 20px / 999px |
| jadwal-rapi | #fafafa / #131416 | #ffffff / #1c1e21 | #191a1c / #f4f5f6 | #5c616a / #a9adb5 | #dfe1e5 / #383b41 | #26282c / #eceef1 | #ffffff / #191b1e | #e6eefc / #24324b | 12px / 8px |
| meja-layanan | #f5f2ed / #181715 | #ffffff / #22211e | #1c1b19 / #f4f2ee | #605d57 / #b3aea6 | #d8d3ca / #3f3c36 | #a43e08 / #ffa873 | #ffffff / #3b1603 | #fbe6d9 / #432818 | 12px / 8px |
| panel-fokus | #f7f7f9 / #0c0d10 | #ffffff / #14161a | #1c1d22 / #f4f5f7 | #5d606b / #a0a5b0 | #dcdde4 / #2a2d35 | #4c57b5 / #9ba5f5 | #ffffff / #14183d | #e8eaf8 / #22253f | 10px / 8px |
| tabel-warna | #f9fafb / #12161c | #ffffff / #1b2028 | #1c222c / #f1f4f7 | #58606b / #a7b0bc | #dbdfe4 / #363e4a | #24303f / #dbe5ef | #ffffff / #18222e | #dcefe6 / #203a31 | 10px / 10px |
| papan-tugas | #f4f6fd / #14151e | #ffffff / #1e202b | #2c2e38 / #f1f2f8 | #5b5f70 / #a8acbe | #d9deef / #3a3d4f | #4f4dc9 / #aeaefc | #ffffff / #1a1a4d | #e5e5fc / #2b2c52 | 16px / 999px |
| gudang-padat | #f4f5f7 / #11171d | #ffffff / #1a222a | #172431 / #eef2f6 | #4b5c6d / #a5b2bf | #d3d9df / #364350 | #0f55b3 / #82b8f7 | #ffffff / #0a2141 | #e2f0fb / #1b3047 | 8px / 8px |
| monokrom-teknis | #fafafa / #111111 | #ffffff / #1a1a1a | #1a1a1a / #f2f2f2 | #5c5c5c / #a8a8a8 | #e2e2e2 / #363636 | #1f1f1f / #ededed | #ffffff / #1a1a1a | #e4eefc / #1c2d47 | 8px / 6px |
| peluncuran-gelap | #f6f6f7 / #0a0b0d | #ffffff / #131417 | #18191c / #f3f4f6 | #5b5d63 / #a3a6ac | #dcdde0 / #2b2e33 | #1d1f23 / #f3f4f6 | #ffffff / #15171a | #fbe6e4 / #3a1f20 | 14px / 999px |
| langit-ceria | #eaf4fe / #0c1a33 | #ffffff / #142547 | #0d2a52 / #eef5ff | #45597a / #a9bcdb | #c3daf2 / #2d446f | #0d50b8 / #86b9ff | #ffffff / #08224c | #fbe3f5 / #42254d | 24px / 999px |
| majalah-redaksi | #ffffff / #12151b | #ffffff / #1b2028 | #14181f / #f2f4f7 | #515c6b / #a8b2c0 | #dbe1e8 / #37414e | #b3134f / #ff8cb4 | #ffffff / #40051d | #fde6ee / #431c2d | 6px / 6px |
| etalase-produk | #f6f6f8 / #151517 | #ffffff / #202023 | #1e1e21 / #f5f5f7 | #5f5f65 / #afafb6 | #dedee2 / #3c3c41 | #135cb0 / #78b4f8 | #ffffff / #0a2444 | #e4eefa / #1e3048 | 18px / 999px |
| galeri-susun | #fcfbf9 / #181715 | #ffffff / #22201e | #25221f / #f5f3f0 | #605d56 / #b3afa7 | #dfddd5 / #3f3c37 | #b01b2e / #ff9492 | #ffffff / #420a10 | #fbe7e6 / #43201f | 16px / 16px |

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

## Tambahan: MCP getdesign (opsional)

Kalau tool `search_designs` dan `get_design` dari MCP `getdesign` tersedia, boleh dipakai untuk mencari arah lain. Perlakukan hasilnya sebagai referensi: ambil polanya, jangan tiru mereknya, dan jangan membagikan ulang file Pro. Tanpa MCP, 24 gaya ini sudah cukup. Jangan meminta member memasang atau membayar apa pun.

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
