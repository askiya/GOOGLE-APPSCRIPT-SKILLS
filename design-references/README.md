# Katalog Referensi UI/UX Apps Script

Katalog ini dibaca MCP `santri-skills` lewat tool `hub_referensi` (gabung
dengan katalog gaya visual di MONOREPO-SKILLS). Isinya **pola aplikasi** yang
paling sering dibangun dengan Apps Script: dashboard admin, kasir, absensi di
HP, form bertahap, LMS dan kuis, website lembaga, katalog + order, booking,
dokumen cetak, dan landing beranimasi.

Isi utama ada di [`catalog.json`](catalog.json). Perubahan langsung dipakai
member setelah cache SantriHub diperbarui (otomatis tiap 24 jam).

## Field

| Field | Isi |
|---|---|
| `id` | huruf kecil, angka, tanda `-`; awali pola dengan `pola-` |
| `nama`, `ringkas` | nama dan satu kalimat penjelasan |
| `kata_kunci` | kata pencocok permintaan member (Indonesia + Inggris) |
| `cocok` / `hindari` | kapan pola ini tepat / tidak tepat |
| `ciri` | susunan layar dan komponen utama |
| `warna`, `tipografi`, `animasi` | arahan singkat |
| `cara_bangun` | cara membangunnya di Apps Script (teks), atau `{ "appscript": "…", "monorepo": "…" }` |
| `pustaka` | komponen/animasi siap pakai: `{ "nama", "url", "catatan" }` |
| `contoh`, `galeri` | situs nyata dan galeri inspirasi |
| `gambar` | gambar contoh (lihat di bawah) |

Semua `url` wajib `https://` dan sudah dicek bisa dibuka. Id tidak boleh sama
dengan id di katalog MONOREPO-SKILLS.

## Menambah gambar

1. Simpan di `design-references/images/<id>/nama-file.webp` (≤ ~500 KB).
2. Tambahkan ke `gambar`:

   ```json
   { "file": "images/pola-kasir/kasir-tablet.webp", "keterangan": "Kasir di tablet" }
   ```

Pakai hanya gambar yang boleh dibagikan (buatan sendiri, berlisensi, atau
screenshot untuk referensi internal).
