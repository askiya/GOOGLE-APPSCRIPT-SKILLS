# Pola Doc Engine: Template Scanner, Auto Form Builder, Approval PIN & Dokumen Ber-QR HMAC

Gunakan pola lanjutan ini saat admin/staf membutuhkan sistem **persuratan atau sertifikat dinamis** di mana desainer cukup mengubah template di Google Docs/Sheets/Slides tanpa meminta developer mengubah kode backend.

---

## 1. 6 Prinsip Utama Doc Engine (Non-Negotiable)

1. **Template = Skema:** Placeholder `{{...}}` di template adalah kontrak data. Menambah field baru cukup edit template lalu klik **Pindai Ulang** → form isian UI otomatis menyesuaikan!
2. **Master Tidak Pernah Disentuh:** Selalu `makeCopy()` lebih dulu sebelum mengisi konten. File master template tetap steril.
3. **Gaya Ikut Penanda:** Gunakan pola `findText` → `deleteText` → `insertText` (atau manipulasi elemen run) agar nilai pengganti mewarisi font, ukuran, warna, bold, italic, dan underline dari placeholder aslinya.
4. **TERBIT = Beku (Immutable):** Dokumen berstatus `TERBIT` menyimpan nomor surat, snapshot `dataIsian`, penanda tangan, `kodeVerifikasi`, dan **hash SHA-256 PDF final** secara permanen. Tidak bisa diubah ulang kecuali ditarik (`DITARIK`) menjadi draf baru.
5. **Server Authority:** Nomor surat, tanggal terbit, kode verifikasi, hash PDF, dan status hanya diisi server; input terkait dari klien diabaikan.
6. **Pola Aditif (`DE_*`):** Tambahkan sheet berawalan `DE_` tanpa mengubah tabel eksisting aplikasi induk.

---

## 2. Spesifikasi Placeholder & Kategori

Format: `{{ KUNCI }}`, `{{ KUNCI | pengubah }}`, `{{ #BLOK }}...{{ /BLOK }}`, `{{ ?SYARAT }}...{{ /SYARAT }}`.

- **Sistem (otomatis server saat terbit):** `{{NOMOR}}`, `{{TANGGAL}}`, `{{TAHUN}}`, `{{BULAN_ROMAWI}}`
- **Institusi (AppConfig):** `{{INSTITUSI_NAMA}}`, `{{INSTITUSI_ALAMAT}}`, `{{LOGO}}`
- **Baku (persuratan):** `{{PERIHAL}}`, `{{TUJUAN}}`, `{{ISI}}`, `{{LAMPIRAN}}`, `{{TEMBUSAN}}`
- **Slot Pejabat / Penanda Tangan:** `{{NAMA_PEJABAT_n}}`, `{{JABATAN_n}}`, `{{NIP_n}}`, `{{TTD_n}}`, `{{QR_n}}`
- **Verifikasi Publik:** `{{QR}}`, `{{KODE_VERIFIKASI}}`, `{{URL_VERIFIKASI}}`
- **Kustom (Auto Form Builder):** semua placeholder lain otomatis menjadi field input form, dengan tipe ditebak dari namanya (mis. `*_TANGGAL` → date, `*_JUMLAH`/`*_NOMINAL` → number, `*_ISI`/`*_ALAMAT` → textarea).

**Pengubah (Modifiers) Berantai:**
`|kapital`, `|kecil`, `|judul`, `|rupiah` (`Rp 1.500.000`), `|ribuan`, `|terbilang`, `|terbilang:rupiah`, `|tanggal:dd/MM/yyyy`, `|bawaan:Teks Cadangan`.

---

## 3. Skema 7 Sheet Aditif (`DE_*`)

- **`DE_Template`:** `id | kode | nama | modul | engine (docs/sheets/slides) | fileId | bidangJSON | slotTtdJSON | keluaran | qrPerPenandatangan | versi | aktif | diperbarui`
- **`DE_Template_Versi`:** `templateId | versi | fileIdSalinan | bidangJSON | slotTtdJSON | dibuat | oleh`
- **`DE_Pejabat`:** `id | nama | gelar | nip | jabatan | email | pinHash | pinSalt | spesimenId | stempelId | mulai | selesai | aktif`
- **`DE_Dokumen`:** `id | templateId | versi | nomor | status (DRAF/MENUNGGU_TTD/TERBIT/DITARIK) | dataIsianJSON | penandatanganJSON | kodeVerifikasi | hashPdf | berkasJSON | dibuat | terbit | oleh`
- **`DE_Persetujuan`:** `dokumenId | slot | pejabatId | status | catatan | metode (GOOGLE+PIN/BYPASS) | waktu`
- **`DE_Antrean`:** `jobId | jenis | templateId | sumber | baris | status | berkasId | galat | percobaan`
- **`DE_Nomor`:** `kode | format | tahun | urut`

---

## 4. Alur Persetujuan Pejabat (Google Auth + PIN) & Verifikasi QR HMAC

1. Operator membuat draf (`DRAF`) lewat form hasil pemindaian template → mengajukan tanda tangan (`MENUNGGU_TTD`).
2. Sistem memproses slot pejabat (`_1`, `_2`, dst.) secara berurutan atau paralel.
3. Pejabat masuk dengan akun Google terdaftar + memasukkan **PIN 6 digit** (disimpan sebagai `pinHash` iteratif + `pinSalt`, dengan **lockout 15 menit setelah 5× gagal**).
4. Bypass Superadmin hanya diizinkan dengan alasan tertulis wajib yang dicatat permanen di `DE_Persetujuan`.
5. Setelah semua slot disetujui:
   - Server menetapkan `{{NOMOR}}` secara atomik (`LockService` pada `DE_Nomor`), membangkitkan `kodeVerifikasi` 20 karakter acak + tanda tangan **HMAC-SHA256**, menyisipkan gambar QR & spesimen TTD ke salinan dokumen, mengekspor PDF, menghitung **SHA-256 byte PDF** (`hashPdf`), dan membekukan status menjadi `TERBIT`.
   - Endpoint verifikasi publik menampilkan nomor, judul/perihal, nama penanda tangan, tanggal terbit, dan status keaslian (`SAH` / `DITARIK`) tanpa membocorkan isi sensitif dokumen.
