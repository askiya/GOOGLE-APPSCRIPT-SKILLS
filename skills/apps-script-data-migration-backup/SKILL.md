---
name: apps-script-data-migration-backup
description: Build safe data migration, scheduled Drive backups with restore drills, and formula-injection-safe Excel/CSV import-export for Google Apps Script. Supports non-destructive Spreadsheet-to-Spreadsheet app upgrades (header-based mapping, idempotent upsert, dry-run preview, delta-sync before cutover), scheduled JSON/CSV snapshots of Sheets/Supabase/Firestore to private Google Drive folders with retention rotation, and validated bulk CSV/XLSX imports. Do not use for general Sheets CRUD schemas (use apps-script-sheets-data-layer).
---

# Apps Script Data Migration, Backup & Import/Export

## Goal

Pastikan upgrade versi aplikasi, pemindahan data, backup berkala, dan import/export Excel/CSV berjalan **100% aman, idempoten, bisa diuji dulu (dry-run), dan bebas korupsi data maupun formula injection**.

## Inputs to establish

1. **Skenario utama:** upgrade versi app (Spreadsheet lama → Spreadsheet baru), backup terjadwal (Sheets / Supabase / Firestore → Google Drive), atau fitur import/export `.xlsx`/`.csv` untuk admin.
2. **Sumber & kunci unik:** nama sheet/tabel, daftar kolom wajib, dan kunci alami (*natural key*) untuk upsert (mis. `Email`, `NIS`, `TransaksiID`).
3. **Aturan pembaruan (`updatable`):** kolom mana yang boleh ditimpa saat delta-sync, dan keputusan baru apa di app target yang **tidak boleh** tertimpa data lama (mis. status `Diblokir` / `Lunas`).
4. **Kebijakan retensi & privasi:** frekuensi backup (harian/mingguan), berapa snapshot terakhir yang disimpan (mis. 14/30 hari), dan folder Drive privat khusus backup.

## Workflow

1. **Untuk Migrasi Antar-Spreadsheet (Upgrade App):** ikuti 8 prinsip di [references/migration-backup-and-csv.md](references/migration-backup-and-csv.md) menggunakan [`templates/migration-and-backup.js`](templates/migration-and-backup.js):
   - Baca sumber **hanya-baca** (`SpreadsheetApp.openById`), jangan pernah menulis ke app lama.
   - Buat proyek baru di **akun Google yang sama** agar seluruh `FileID` Google Drive lama tetap valid tanpa disalin ulang.
   - Peta kolom berdasarkan **nama header**, bukan nomor kolom.
   - Jalankan **Mode Dry-Run (Pindai)** dulu untuk melaporkan jumlah `inserted`, `updated`, `skipped`, dan error validasi sebelum menulis data nyata.
   - Jalankan **Delta-Sync** ulang sesaat sebelum cutover produksi.
2. **Untuk Backup Terjadwal & Restore Drill:**
   - Simpan `BACKUP_FOLDER_ID` (folder privat Google Drive) di `Script Properties`.
   - Jadwalkan trigger waktu harian/mingguan yang mengekspor snapshot JSON/CSV (baik dari Sheets maupun dari Supabase/Firestore via adapter Hybrid) ke folder backup dengan nama ber-timestamp (`backup-2026-12-06.json`).
   - Terapkan rotasi otomatis (pindahkan snapshot lebih tua dari N hari ke Trash) agar kuota Drive tidak penuh.
   - Dokumentasikan & uji **Restore Drill** ke Spreadsheet/DB staging (backup yang tidak pernah diuji restore belum dianggap aman).
3. **Untuk Import/Export `.xlsx` & `.csv`:**
   - **Export:** wajib sanitasi setiap sel string berawalan `=`, `+`, `-`, `@`, `\t`, `\r` (prefix `'` atau escape) untuk mencegah **CSV/Excel Formula Injection**.
   - **Import:** parse & tampilkan **pratinjau validasi per baris** (valid vs error) dulu; tulis hanya jika admin konfirmasi, secara batch (`setValues`) dengan upsert idempoten.

## Aturan Non-Negotiable

1. **App Sumber Tidak Pernah Disentuh:** Migrasi hanya membaca sumber (`openById`); sumber tetap steril sebagai cadangan rollback.
2. **Wajib Dry-Run Sebelum Commit:** Setiap migrasi atau import massal menyediakan simulasi jumlah baris tambah/ubah/lewat sebelum mengubah data nyata.
3. **Pemetaan Berbasis Header & Idempoten:** Baca berdasarkan nama header kolom dan lakukan upsert berdasarkan kunci unik sehingga eksekusi berulang aman dan mendukung *delta-sync*.
4. **Lindungi Keputusan Baru (`Updatable Policy`):** Saat *delta-sync*, jangan timpa status final di sistem baru (seperti user diblokir, pembayaran sudah diverifikasi) dengan status lama dari sumber.
5. **Batch di Memori (`getValues` / `setValues`):** Dilarang memakai `appendRow` di dalam loop migrasi/import.
6. **Anti Formula Injection & Folder Backup Privat:** Sanitasi semua sel teks saat ekspor CSV/XLSX, dan pastikan folder backup Drive tetap berizin **Restricted/Private** (tidak pernah publik).

## Template Kode (`templates/`)

- `templates/migration-and-backup.js` — Helper `openSourceSpreadsheetReadOnly_`, `upsertMigrationPlan_` (header-based + dry-run + updatable policy), `runScheduledBackupToDrive_` (JSON snapshot + retensi otomatis), dan `sanitizeSpreadsheetCell_` (anti formula injection).

## Required output

1. Rencana pemetaan header, kunci unik, dan aturan kolom `updatable` (plus urutan migrasi parent → child).
2. Implementasi modul migrasi (dry-run + eksekusi + delta-sync) dan/atau fungsi backup terjadwal + rotasi.
3. Skrip sanitasi & preview import/export CSV/XLSX (jika diminta).
4. Panduan **Restore Drill** langkah demi langkah dan checklist cutover.

## Handoff

- `apps-script-hybrid-stack` — bila memigrasikan database dari Google Sheets ke Supabase/Firebase/Turso/Neon.
- `apps-script-automation` — bila jumlah baris >10.000 sehingga migrasi/import perlu chunking + continuation trigger.
- `apps-script-security` — audit privasi file backup & kontrol akses endpoint migrasi (khusus Superadmin).

## References

- [references/migration-backup-and-csv.md](references/migration-backup-and-csv.md) — 8 prinsip migrasi tanpa sentuh app lama, checklist cutover + delta-sync, skema backup & restore drill (Sheets/Supabase/Firestore), dan panduan import/export Excel-CSV aman.

## Santriverse delivery

Di dalam Santriverse/SantriHub, ikuti alur `apps-script-builder`: rekomendasikan alur dry-run dulu (*"Santriverse merekomendasikan menjalankan mode Pindai (Dry-Run) dan uji Restore Drill di salinan staging sebelum migrasi data produksi, karena …"*), laporkan ringkasan `tambah / ubah / lewati / galat`, dan tunggu izin eksplisit sebelum menulis data nyata.
