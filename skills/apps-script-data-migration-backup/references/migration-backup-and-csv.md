# Panduan Migrasi Antar-Spreadsheet, Backup Terjadwal, Restore Drill & Import/Export CSV-Excel

Panduan operasional memindahkan, mencadangkan, dan mengimpor/ekspor data dengan aman pada aplikasi Google Apps Script.

---

## 1. 8 Prinsip Migrasi Antar-Spreadsheet (Tanpa Menyentuh App Lama)

1. **App Lama Tidak Disentuh:** Spreadsheet sumber hanya dibaca (`SpreadsheetApp.openById`), tidak pernah ditulis atau diubah strukturnya.
2. **Akun Google yang Sama:** Buat proyek & spreadsheet baru di akun Google pemilik app lama agar seluruh `FileID` Google Drive (foto, bukti bayar, PDF) langsung valid tanpa menyalin file.
3. **Pemetaan Berbasis Nama Header:** Cocokkan kolom berdasarkan nama header (`Email`, `NIS`, `NamaLengkap`), bukan indeks kolom, agar skema baru tetap kompatibel walau urutan kolom berubah.
4. **Upsert Idempoten (Aman Diulang):** Gunakan kunci alami (`Email` / `ID`) agar menjalankan migrasi 2× tidak menciptakan baris ganda.
5. **Dry-Run (Mode Pindai) Dulu:** Hitung dan tampilkan ringkasan (`inserted`, `updated`, `skipped`, `errors`) sebelum menulis apa pun.
6. **Delta-Sync Sebelum Cutover:** Saat app baru diuji beberapa hari sementara app lama masih dipakai operasional, jalankan migrasi ulang sesaat sebelum peluncuran resmi untuk menangkap transaksi terbaru.
7. **Manipulasi Batch di Memori:** Baca sekali (`getValues()`), gabung/ubah di array 2D, tulis sekali (`setValues()`).
8. **Kebijakan `Updatable Fields`:** Tentukan eksplisit kolom mana yang boleh diperbarui ulang; jangan menimpa status final di app baru (mis. user sudah dinonaktifkan/diblokir atau tagihan sudah lunas).

---

## 2. Urutan Migrasi & Checklist Cutover

Selalu migrasikan tabel dari **Induk (Parent) → Anak (Child)**:
1. Master Pengaturan / Unit / Kelas / Kategori
2. Master Pengguna / Siswa / Santri / Pelanggan / Produk
3. Transaksi / Tagihan / Pembayaran / Absensi
4. Log Riwayat (opsional / cukup arsip)

**Checklist Cutover Produksi:**
- [ ] Jalankan **Dry-Run** → verifikasi jumlah baris cocok dengan spreadsheet lama.
- [ ] Jalankan migrasi penuh ke spreadsheet baru → uji acak 5–10 record + cek apakah foto/berkas Drive bisa dibuka.
- [ ] Umumkan jeda transaksi singkat (5–10 menit) di app lama.
- [ ] Jalankan **Delta-Sync** final → cek `inserted` & `updated` sesuai transaksi terakhir.
- [ ] Arahkan domain/frontend ke deployment app baru, simpan app lama dalam mode baca-saja minimal 30 hari sebagai cadangan rollback.

---

## 3. Backup Terjadwal ke Google Drive + Restore Drill

Sangat penting untuk **Google Sheets** maupun **Hybrid Stack (Supabase Free Plan & MongoDB M0 tidak menyediakan auto-backup gratis!)**:
1. Buat folder privat `BACKUP_APP_PROD` di Google Drive (izin **Restricted** — hanya pemilik akun!).
2. Simpan ID folder di **Script Properties** sebagai `BACKUP_FOLDER_ID`.
3. Pasang **Trigger Harian / Mingguan** (pukul 02:00 WIB) yang menjalankan `runScheduledBackupToDrive_()`:
   - Ambil seluruh sheet penting (atau `supabaseSelect` / `firestoreListDocuments` untuk Hybrid Stack).
   - Simpan sebagai `backup-YYYY-MM-DD-HHmm.json` (plus opsional salinan penuh `.xlsx` via Drive `makeCopy` untuk Sheets).
   - Pindahkan file backup lebih tua dari `RETENTION_DAYS` (mis. 14 atau 30 hari) ke Trash otomatis.
4. **Prosedur Restore Drill (Wajib diuji minimal sekali sebelum rilis!):**
   - Buat 1 Spreadsheet kosong baru (`STAGING_RESTORE_TEST`).
   - Unduh file backup JSON terbaru dari `BACKUP_APP_PROD`.
   - Jalankan fungsi `restoreFromBackupJson_(backupFileId, stagingSsId)` ke spreadsheet staging.
   - Verifikasi jumlah baris, tipe tanggal, nomor HP (angka `0` di depan tidak hilang!), dan nominal Rupiah identik dengan produksi.

---

## 4. Import & Export Excel/CSV Aman dari Formula Injection

### Bahaya Formula Injection
Jika kolom nama/catatan dari user berisi `=IMPORTXML(...)`, `+cmd|...`, `-2+3`, atau `@SUM(...)`, lalu admin mengekspornya ke CSV/Excel dan membukanya di Microsoft Excel/Google Sheets, formula bisa tereksekusi otomatis!

**Aturan Sanitasi Ekspor Wajib:**
- Jika nilai string diawali salah satu karakter `=`, `+`, `-`, `@`, `\t`, atau `\r`, awali dengan tanda kutip tunggal `'` (contoh: `'=SUM(A1)`).
- Untuk nomor HP/NIK/NIS (mis. `081234567890`), format kolom sebagai teks (`@`) atau awali `'` saat tulis ke Sheets agar angka `0` di depan tidak terpotong menjadi `81234567890`.

### Alur Import Massal (SheetJS di Browser → Batch JSON ke GAS)
1. Admin memilih file `.xlsx` / `.csv` di browser; pustaka ringan **SheetJS (`xlsx`)** mem-parsing file di browser (0 beban GAS untuk membaca biner Excel!).
2. Browser menampilkan **tabel pratinjau + ringkasan validasi** (baris valid, baris duplikat, kolom wajib kosong).
3. Admin menekan **Impor Baris Valid** → browser mengirim batch (mis. 200 baris/request) ke GAS `doPost` → server melakukan validasi ulang + `upsertMigrationPlan_` di bawah `LockService`.
