# Skema Tagihan, 13 Prinsip Pembayaran, Kwitansi PDF & Reminder H-3/H-0

Panduan operasional membangun modul tagihan & pembayaran (SPP, iuran bulanan, asrama/kos, uang pangkal, event, invoice) untuk Google Apps Script (Google Sheets maupun Hybrid Supabase).

---

## 1. 13 Prinsip Utama Akuntansi & UX Pembayaran

1. **1 Baris Tagihan = 1 Subjek × 1 Kode:** Bulanan pakai `KodeTagihan = yyyy-MM` (contoh `2026-07`); sekali bayar pakai kode unik (`UP-2026`, `EVENT-01`). Kunci unik gabungan: `SubjekID|KodeTagihan`.
2. **Terbit Banyak Bulan Sekali Klik ≠ Tagihan Gabungan:** Admin mencentang Juli–Desember sekaligus; sistem membuat **6 baris terpisah** agar wali/pelanggan bebas membayar 1 bulan, 3 bulan, atau sekaligus 6 bulan.
3. **1 Bukti untuk Banyak Tagihan (`GrupBayar`):** Saat pengguna memilih 3 tagihan dan mengunggah 1 foto bukti transfer, sistem mencatat 3 baris di tabel `Pembayaran` dengan `BuktiID` dan `GrupBayar` yang sama (menggunakan `PembayaranID` baris pertama).
4. **Verifikasi Per Bukti (Semua-atau-Tidak):** Bendahara melihat 1 kartu antrean per `GrupBayar`. Klik **Setujui** melunasi seluruh tagihan dalam grup dan menerbitkan **1 `NoKwitansi`**. Klik **Tolak** mengembalikan seluruh tagihan dalam grup ke `Belum Bayar` (beserta alasan penolakan).
5. **Kelebihan Nominal Dicatat:** Jika nominal transfer melebihi total tagihan yang dipilih, catat selisihnya secara eksplisit (misal di kolom `Catatan` tagihan jatuh tempo terakhir atau saldo deposit) agar rekonsiliasi bank selalu cocok.
6. **Siklus Status Jelas:** `Belum Bayar` → `Menunggu Verifikasi` → `Lunas`. Otomatis tampil sebagai `Terlambat` jika melewati `JatuhTempo` dan belum lunas; `Gratis` jika nominal akhir `0` setelah potongan 100%.
7. **Batal Terbitkan Aman:** Hanya tagihan `Belum Bayar`, `Terlambat`, atau `Gratis` tanpa transaksi pembayaran aktif yang boleh dibatalkan.
8. **Potongan Diterapkan Saat Terbit:** Simpan `JumlahAsal`, `Potongan`, `Jumlah`, dan `AlasanPotongan` di baris tagihan agar perubahan beasiswa bulan depan tidak merusak riwayat bulan lalu.
9. **Kwitansi PDF di Browser (`jsPDF`):** Generate PDF langsung di perangkat user (0 kuota Drive, instan) dengan nomor kwitansi tahunan resmi dari server (`KWT-2026-0001`) + QR verifikasi HMAC.
10. **Notifikasi Terkonsolidasi:** Terbitkan 6 bulan sekaligus = kirim **1 pesan ringkas** per wali/pelanggan (bukan 6 pesan spam).
11. **Keamanan & Kepemilikan Server-Side:** Validasi di backend bahwa user hanya melihat/membayar tagihan miliknya sendiri (atau unit/asramanya untuk bendahara unit).
12. **Popup Pratinjau Bukti di `<body>`:** Render lightbox foto bukti langsung di bawah `document.body` agar tidak terpotong oleh `overflow` / `backdrop-filter` modal di bawahnya.
13. **Hitungan Antrean Bendahara per Bukti Unik:** Badge angka di menu bendahara menghitung `distinct GrupBayar` berstatus `Menunggu`, bukan jumlah baris detail tagihan.

---

## 2. Skema 4 Tabel Utama

### A. `Tagihan` (Prefix ID `TGH-`)
| Kolom | Tipe | Keterangan |
|:---|:---|:---|
| `TagihanID` | Text (PK) | `TGH-202607-0001` |
| `SubjekID` | Text | ID siswa/santri/penghuni/pelanggan |
| `Jenis` | Text | `Bulanan` \| `Sekali` |
| `Periode` | Text | `yyyy-MM` (kosong untuk `Sekali`) |
| `KodeTagihan` | Text | `yyyy-MM` atau kode unik (`UP-2026`) |
| `NamaTagihan` | Text | Contoh: `SPP Juli 2026` |
| `JumlahAsal` | Integer | Nominal sebelum potongan (Rupiah) |
| `Potongan` | Integer | Nominal potongan (Rupiah) |
| `Jumlah` | Integer | `Math.max(0, JumlahAsal - Potongan)` |
| `AlasanPotongan` | Text | Contoh: `Beasiswa Tahfidz 50%` |
| `Status` | Text | `Belum Bayar` \| `Menunggu Verifikasi` \| `Lunas` \| `Gratis` \| `Dibatalkan` |
| `TanggalTerbit` | ISO Date | `yyyy-MM-dd` |
| `JatuhTempo` | ISO Date | `yyyy-MM-dd` |
| `TanggalLunas` | ISO DateTime | Diisi server saat terverifikasi |
| `DiterbitkanOleh` | Text | Nama/ID admin |
| `Keterangan` | Text | Opsional |

### B. `Pembayaran` (Prefix ID `PBY-`)
`PembayaranID | TagihanID | SubjekID | Jumlah | Metode | NoReferensi | BuktiID | Status (Menunggu/Terverifikasi/Ditolak) | TanggalBayar | VerifiedBy | VerifiedAt | Catatan | GrupBayar | NoKwitansi`

### C. `PotonganTagihan` (Prefix ID `POT-`)
`PotonganID | SubjekID | Tipe (Persen/Nominal/Gratis) | Nilai | Berlaku (Semua/Bulanan/Sekali/KODE:xxx) | Mulai | Sampai | Alasan | Aktif | DibuatOleh | DibuatPada`

### D. `ReminderLog` (Prefix ID `RML-`)
`ReminderID | Kunci (H3|<TagihanID> atau H0|<TagihanID>) | Jenis | SubjekID | TagihanID | Nama | Jumlah | JatuhTempo | Mode (Auto/Manual) | Status | Oleh | Tanggal`

---

## 3. Kwitansi PDF di Browser (`jsPDF`) + QR Verifikasi HMAC

1. Saat pembayaran disetujui, server menghasilkan `NoKwitansi` berurutan per tahun (`KWT-2026-0001`) dan menandatanganinya dengan `HMAC-SHA256(NoKwitansi + '|' + SubjekID + '|' + TotalBayar, RECEIPT_HMAC_SECRET)`.
2. Server mengembalikan payload siap cetak + `verifyUrl` (`https://app.domainmu.com/?verifikasi=KWT-2026-0001&sig=<16-hex>`).
3. Di browser, render kwitansi memakai `jspdf` + `qrcode-generator` tanpa menyentuh Google Drive:
   - Header nama lembaga + alamat + nomor kwitansi.
   - Daftar rincian tagihan yang dilunasi dalam `GrupBayar` tersebut.
   - Total Rupiah + terbilang + tanggal lunas + nama bendahara/metode.
   - QR code mengarah ke `verifyUrl`.
4. Endpoint publik `action=kwitansi.verifikasi` menghitung ulang HMAC di server secara waktu-konstan lalu menampilkan ringkasan sah (Nomor, Tanggal, Status Lunas, Total — **samarkan nomor HP/alamat privat**).

---

## 4. Pengingat Otomatis Jatuh Tempo (H-3 & H-0)

1. Buat fungsi `jalankanReminderTagihan()` yang dipasang di **Trigger Harian** (misal pukul `07:30` WIB).
2. Ambil seluruh tagihan berstatus `Belum Bayar` dengan `JatuhTempo == hariIni + 3 hari` (`H3`) atau `JatuhTempo == hariIni` (`H0`).
3. Cek tabel `ReminderLog`: lewati jika `Kunci` (`H3|<TagihanID>` atau `H0|<TagihanID>`) sudah tercatat (idempoten — aman bila trigger terpanggil dua kali).
4. Kelompokkan tagihan per `SubjekID` → kirim **1 pesan terkonsolidasi** lewat antrean `apps-script-notifications` (WA/Email) → tulis baris ke `ReminderLog`.
