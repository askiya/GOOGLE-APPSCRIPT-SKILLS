# Panduan CRM Kontak Terpadu & Broadcast WhatsApp/Email Anti-Banned

Panduan lengkap memasang sistem CRM kontak multi-sumber dan broadcast WhatsApp (Fonnte) + Email yang stabil, hemat kuota eksekusi Apps Script, dan meminimalkan risiko pemblokiran nomor WhatsApp.

---

## 1. Skema 4 Sheet Aditif

1. **`CRM_Kontak` (`KTK-`):**
   `KontakID | Nama | Email | NoWA ('08...) | Segmen | Sumber | RefID | Tag | StatusWA (Belum Cek/Terdaftar/Tidak Terdaftar) | CekWAAt | EmailValid | OptOut (YA/TIDAK) | Catatan | JumlahPesan | TerakhirDihubungi | InfoJSON | DibuatPada | DiperbaruiPada`
2. **`CRM_Interaksi` (`INT-`):**
   `InteraksiID | KontakID | Kanal (WA/EMAIL) | Arah (KELUAR/MASUK) | Ringkasan | RefID | Oleh | Tanggal`
3. **`BlastWA` (`BLW-`):**
   `BlastID | Judul | Pesan | SasaranJSON | Total | Terkirim | Gagal | UkuranBatch (10/20/50) | JedaDetik (3-8) | Status (Berjalan/Selesai/Dihentikan) | DibuatOleh | Tanggal | SelesaiPada`
4. **`AntrianNotif` (`ANT-`):**
   `AntrianID | Kanal (WA/EMAIL) | Tujuan | NamaPenerima | Subjek | Pesan | Event | RefID | BlastID | Status (Antri/Terkirim/Gagal/Batal) | Percobaan | Respon | DibuatPada | DikirimPada`

---

## 2. Normalisasi Nomor HP 3 Titik (Wajib di Indonesia!)

Nomor Indonesia sering masuk dalam format acak: `0812-3456-7890`, `+62 812 3456 7890`, `6281234567890`, atau `81234567890` (angka `0` hilang karena Google Sheets menganggapnya angka!).
1. **Saat simpan ke Sheet:** konversi ke `'081234567890` (awali apostrof `'` atau format kolom Plain Text `@`) agar terbaca manusia & angka `0` aman.
2. **Saat baca dari Sheet:** bersihkan semua non-digit; jika diawali `8` → tambah `0`; jika diawali `62` → ubah ke `0`.
3. **Saat kirim ke Fonnte:** ubah `08...` → `628...` dan validasi panjang 10–15 digit.

---

## 3. Cara Menghemat Kuota Eksekusi Trigger (Pointer & Flag)

Trigger tiap 1 menit berjalan 1.440 kali/hari. Agar tidak membuang waktu eksekusi (`SpreadsheetApp.openById` + `getValues`) saat tidak ada pesan:
1. Saat enqueue pesan baru, set Script Property `ANTRIAN_ADA = '1'`.
2. Di baris paling awal fungsi trigger `prosesAntrianNotif()`:
   ```javascript
   if (PropertiesService.getScriptProperties().getProperty('ANTRIAN_ADA') !== '1') return;
   ```
   Jika antrean kosong, eksekusi selesai dalam **<30 ms** tanpa pernah membuka Spreadsheet!
3. Simpan `ANTRIAN_MULAI` (nomor baris pertama yang mungkin masih `Antri`) agar trigger hanya membaca bagian bawah sheet (`getRange(mulai, 1, sisaBaris, jmlKolom)`), bukan membaca ulang 10.000 baris lama.
4. Gunakan **Lease Cache** (`CacheService.getScriptCache().put('notif_lease', runId, 120)`) untuk mencegah overlap antar-trigger — jangan pegang `LockService` selama proses `UrlFetchApp`!

---

## 4. Strategi Anti-Banned WhatsApp Saat Broadcast

1. **Validasi Nomor Dulu (`/validate`):** Panggil Fonnte `POST https://api.fonnte.com/validate` (maks 50 nomor per request) sebelum blast besar; lewati semua nomor `Tidak Terdaftar`.
2. **Personalisasi Pesan:** Wajib masukkan minimal 1 variabel unik per penerima (`Assalamu'alaikum {nama}`, kode, atau nama unit/kelas) agar tidak mengirim ratusan teks 100% identik.
3. **Batch Bertahap & Jeda Acak:** Gunakan batch `10–20` pesan per putaran untuk nomor baru/hangat, atau maksimal `50` untuk nomor lama yang aktif interaksi 2 arah, dengan parameter jeda acak `3–8` detik (`delay: '3-8'` di Fonnte API atau `Utilities.sleep` acak).
4. **Optimasi Request Fonnte:** Manfaatkan payload array `data` Fonnte (kirim beberapa pesan dalam 1 panggilan HTTP) dengan fallback `UrlFetchApp.fetchAll` jika format batch ditolak.
5. **Penghormatan Opt-Out Mutlak:** Tambahkan catatan singkat di akhir broadcast promosi (mis. *"Balas STOP jika tidak ingin menerima info promo"*) dan otomatis filter keluar `OptOut === 'YA'` setiap kali membuat target `BlastWA`.
6. **Tombol Darurat "Hentikan Blast":** Sebelum mengirim batch berikutnya, selalu cek apakah `BlastWA.Status === 'Dihentikan'`; jika ya, ubah sisa baris `Antri` milik `BlastID` tersebut menjadi `Batal`.
