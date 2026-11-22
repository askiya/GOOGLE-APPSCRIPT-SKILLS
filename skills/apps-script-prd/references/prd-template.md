# PRD template for Apps Script apps

Keep it to one page. Write in the member's language (usually Indonesian).

```markdown
# PRD — <Nama Aplikasi>

## Ringkasan
<Satu kalimat: aplikasi apa, untuk siapa, masalah apa yang diselesaikan.>

## Peran & hak akses
| Peran | Boleh | Tidak boleh |
|---|---|---|
| Admin | kelola pengguna, lihat semua data | — |
| Petugas | input data harian | hapus data, lihat gaji |

## Fitur MVP (versi 1)
| # | Peran | Fitur | Selesai jika |
|---|---|---|---|
| 1 | Petugas | Catat absensi harian | tersimpan di sheet Absensi, muncul di rekap |

## Alur utama
1. <Peran> membuka aplikasi → login → <langkah> → <hasil>.

## Data (Google Sheets)
| Sheet | Kolom kunci | Perkiraan baris/bulan | Sensitif? |
|---|---|---|---|
| Users | id, email, nama, peran, aktif | 50 | ya (email) |

## Kebutuhan non-fungsional
- Perangkat utama: <HP Android / laptop>
- Login: <akun Google / username-password aplikasi>
- Volume & pengguna bersamaan: <angka>
- Privasi: <data pribadi apa, siapa yang boleh melihat>

## Catatan kecocokan platform
<Batas Apps Script yang relevan dan rencananya.>

## Asumsi
- <asumsi yang diambil karena belum ditanyakan>

## Di luar cakupan (versi 1)
- <fitur yang sengaja ditunda>

## Kriteria berhasil
- <ukuran sederhana, contoh: absensi 1 kelas selesai < 1 menit di HP>
```

## Filled example (short)

```markdown
# PRD — Absensi Santri

## Ringkasan
Aplikasi web di HP untuk ustadz mencatat kehadiran santri per halaqah dan
melihat rekap bulanan.

## Peran & hak akses
| Peran | Boleh | Tidak boleh |
|---|---|---|
| Admin | kelola santri, ustadz, halaqah; ekspor rekap | — |
| Ustadz | absen halaqah miliknya; lihat rekap halaqahnya | lihat halaqah lain |

## Fitur MVP
| # | Peran | Fitur | Selesai jika |
|---|---|---|---|
| 1 | Ustadz | Absen per halaqah (hadir/izin/sakit/alpa) | 1 halaqah 30 santri < 1 menit |
| 2 | Ustadz | Rekap bulanan halaqahnya | angka sama dengan sheet |
| 3 | Admin | Kelola data santri | tambah/ubah/nonaktifkan |

## Data
| Sheet | Kolom kunci | Baris/bulan | Sensitif? |
|---|---|---|---|
| Santri | id, nama, halaqahId, aktif | 0 (master) | ya |
| Absensi | id, tanggal, santriId, status, ustadzEmail | ~9.000 | tidak |

## Catatan kecocokan platform
~9.000 baris/bulan → arsipkan per tahun; tulis absensi satu halaqah dalam
satu batch dengan LockService.
```
