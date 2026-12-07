# Mode Satu File: `Database.gs`

Pakai mode ini saat prompt dari ekstensi Santri Skills menyebut **MODE SATU FILE**. Member sudah punya aplikasi GAS + Google Sheets yang jalan, dan datanya akan pindah ke Supabase tanpa mengganti tampilan atau alamat `/exec`.

Di mode ini, aturan di prompt member menang atas bagian *Workflow*, *Required output*, dan Combo 2 di skill ini. Jangan menawarkan pilihan kombinasi, jangan membuat SQL, dan jangan meminta kunci apa pun.

## Yang sudah dikerjakan ekstensi

- SQL Supabase, pembuatan tabel, pemindahan data, pengecekan jumlah baris, ping harian, dan cadangan mingguan.
- Penggabungan `Database.gs` ke `Kode.gs`. Fungsi bernama sama yang ditulis terakhir menang, jadi kode lama tidak perlu dihapus.
- Fungsi bantu `sbBaca_`, `sbHitung_`, `sbTambah_`, `sbUbah_`, `sbHapus_`, dan `sbSekaligus_`.

## Yang kamu kerjakan

1. Baca `Kode.gs` sampai selesai. Kalau belum terlampir, minta filenya.
2. Catat semua sheet yang menyimpan data beserta header, kolom unik, dan tipe tiap kolom.
3. Cari lapisan datanya: fungsi dasar yang membaca, menambah, mengubah, dan menghapus baris.
4. Cari fungsi di luar lapisan itu yang tetap memanggil `SpreadsheetApp` untuk data. Semuanya ikut diganti.
5. Cari fungsi berat yang membaca seluruh tabel (daftar, laporan, riwayat, cek sesi), lalu saring di database.
6. Tulis satu file `Database.gs` sesuai format di prompt, termasuk baris penutupnya.

## Periksa sebelum mengirim

- [ ] Semua sheet data ada di `TABEL_SUPABASE`, dengan nama kolom persis sama seperti header.
- [ ] ID, nomor HP, barcode, PIN, dan hash bertipe `text`, supaya nol di depan tidak hilang.
- [ ] Nama dan urutan parameter fungsi pengganti sama persis, dan bentuk hasilnya sama.
- [ ] Tidak ada `SpreadsheetApp`, kunci rahasia, `doGet`, `doPost`, atau `setupDatabase`.
- [ ] Penulisan yang harus berhasil bersama (misalnya transaksi dan stok) memakai `sbSekaligus_` bila alurnya memungkinkan.
- [ ] Hak akses, `LockService`, dan validasi lama tetap dijalankan.
- [ ] Baris terakhir adalah `// SELESAI DATABASE.GS`.
