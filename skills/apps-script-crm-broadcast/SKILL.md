---
name: apps-script-crm-broadcast
description: Build integrated CRM contact management and anti-ban WhatsApp (Fonnte) and Email broadcast/blast workflows for Google Apps Script. Covers multi-source contact sync (students, parents, customers) with deduplication and segmentation tags, 3-point Indonesian phone normalization (08/62), Fonnte /validate number checks, non-blocking outbox queuing with execution-saving pointers, batched blasts (10/20/50) with random 3-8s delays, lease-cache concurrency, two-layer event toggles, and strict Opt-Out compliance. Do not use for simple one-off alert wiring (use apps-script-notifications).
---

# Apps Script CRM & Anti-Ban Broadcast

## Goal

Bangun sistem **CRM Kontak terpadu + Broadcast/Blast WhatsApp (Fonnte) & Email yang aman dari banned WhatsApp, tidak memblokir UI transaksi utama, hemat kuota eksekusi GAS, dan menghormati preferensi Opt-Out**.

## Inputs to establish

1. **Sumber kontak aplikasi:** tabel mana saja yang disinkronkan ke `CRM_Kontak` (mis. `Pendaftar`, `Siswa`, `Wali`, `Pelanggan`, `Member`) beserta kolom nama, HP, email, segmen, dan batas unit/gender.
2. **Kanal & penyedia:** WhatsApp Gateway (Fonnte atau gateway kompatibel) dan/atau Email (`MailApp` / Resend).
3. **Jenis pengiriman:** pesan transaksional (tagihan, pendaftaran, absensi) vs broadcast/blast massal (pengumuman, promo, follow-up).
4. **Kebijakan anti-banned & Opt-Out:** ukuran batch per putaran (10/20/50), rentang jeda acak (3–8 detik), batas pengiriman harian, dan cara kontak berhenti menerima broadcast (`OptOut = YA`).

## Workflow

1. **Siapkan 4 sheet aditif CRM & Broadcast** dari [references/crm-broadcast-playbook.md](references/crm-broadcast-playbook.md): `CRM_Kontak`, `CRM_Interaksi`, `BlastWA`, dan `AntrianNotif`.
2. **Pasang normalisasi nomor HP 3 titik (`templates/crm-broadcast-core.js`):**
   - Simpan ke Sheet dalam format teks `'08...` (`hp08_`) agar angka `0` di depan tidak hilang oleh Google Sheets.
   - Normalisasi ulang saat dibaca dari Sheet.
   - Konversi ke `628...` (`hp62_`) tepat saat mengirim ke Fonnte API.
3. **Implementasikan sinkronisasi kontak multi-sumber & deduplikasi:** gabungkan kontak dari tabel sumber berdasarkan nomor HP/email ternormalisasi, pertahankan `Tag`, `StatusWA`, `OptOut`, dan `Catatan` yang sudah ada agar tidak tertimpa saat sync ulang.
4. **Pasang validasi nomor WA berkala (`/validate`):** cek maksimal 50 nomor per panggilan ke endpoint `/validate` Fonnte lalu simpan `StatusWA` (`Terdaftar` | `Tidak Terdaftar`) dan `CekWAAt` agar blast tidak membuang kuota ke nomor mati.
5. **Bangun mesin antrean non-blocking & blast ber-batch anti-banned:**
   - Transaksi utama hanya menambahkan baris ke `AntrianNotif` (`1× setValues`) + menyalakan flag `ANTRIAN_ADA = 1`.
   - Trigger waktu (tiap 1–5 menit) membaca `ANTRIAN_ADA` dulu (jika `0`, langsung berhenti dalam <50 ms!), mengambil **Lease Cache** (bukan menahan `LockService` berlama-lama!), mengirim 1 batch (`10/20/50` pesan) dengan jeda acak 3–8 detik, lalu memperbarui status batch dalam blok kontigu.
6. **Terapkan saklar 2 lapis & hormati `OptOut`:** saklar global (`NOTIF_WA_AKTIF`, `NOTIF_EMAIL_AKTIF`) + matriks per kejadian (`NOTIF_MATRIKS`), dan **otomatis keluarkan** semua kontak berstatus `OptOut = YA` atau `StatusWA = Tidak Terdaftar` dari target broadcast promosi.

## Aturan Non-Negotiable

1. **Antrean Non-Blocking:** Jangan pernah memanggil API Fonnte / `MailApp` di tengah transaksi utama user atau di dalam `LockService`.
2. **Token Gateway Hanya di Script Properties:** Simpan `FONNTE_TOKEN` hanya di `PropertiesService.getScriptProperties()`; tampilkan di UI Admin hanya dalam bentuk tersamar (`ABCD••••••xyz`).
3. **Normalisasi 3 Titik:** Selalu paksa penyimpanan `'08...` di Sheet dan kirim `628...` ke gateway WA.
4. **Blast Ber-Batch + Jeda Acak + Tombol Stop:** Wajib proses dalam batch kecil (10/20/50) dengan jeda acak 3–8 detik (atau parameter `delay` Fonnte) serta status `Dihentikan` yang dicek di tiap putaran agar admin bisa membatalkan blast berjalan kapan saja.
5. **Lease Cache, Bukan LockService Panjang:** Gunakan `CacheService` lease (`blast_lease`, TTL 120 dtk) untuk mencegah 2 trigger blast berjalan bersamaan tanpa memblokir transaksi user lain.
6. **Hormati Opt-Out & Cek Peran (RBAC):** Broadcast promosi wajib mengecualikan `OptOut = YA`, dan operator unit hanya boleh mem-broadcast ke segmen/unit/gender yang menjadi kewenangannya.

## Template Kode (`templates/`)

- `templates/crm-broadcast-core.js` — Normalisasi nomor 3 titik (`hp08_`/`hp62_`), masking token, sinkronisasi kontak dedup, panggilan Fonnte `/validate` (maks 50 nomor), dan worker batch blast dengan Lease Cache + flag `ANTRIAN_ADA`.

## Required output

1. Skema 4 sheet (`CRM_Kontak`, `CRM_Interaksi`, `BlastWA`, `AntrianNotif`) + registry `SUMBER_KONTAK` & `NOTIF_EVENTS`.
2. Implementasi sinkronisasi CRM, tagging segmen, validasi `/validate`, dan UI kontrol `OptOut` + tombol **Hentikan Blast**.
3. Worker trigger hemat eksekusi (flag `ANTRIAN_ADA`, pointer `ANTRIAN_MULAI`, Lease Cache) dan pengaturan 2 lapis saklar.
4. Checklist keamanan anti-banned (warm-up nomor baru, ukuran batch, variasi pesan, dan audit token tersamar).

## Handoff

- `apps-script-notifications` — untuk setup dasar channel Telegram/Email/WA dan webhook 2 arah `doPost`.
- `apps-script-security` — audit aturan Script Properties (Kelas A–D, R1–R13) dan RBAC unit/gender.
- `apps-script-performance` — untuk optimasi Scale Turbo (blok kontigu & CacheX) bila jumlah kontak >5.000.

## References

- [references/crm-broadcast-playbook.md](references/crm-broadcast-playbook.md) — 10 prinsip arsitektur, skema 4 sheet, contoh `SUMBER_KONTAK`/`NOTIF_EVENTS`, strategi anti-banned WhatsApp, dan konfigurasi trigger hemat kuota.

## Santriverse delivery

Di dalam Santriverse/SantriHub, ikuti alur `apps-script-builder`: rekomendasikan ukuran batch dan jeda aman (*"Santriverse merekomendasikan antrean non-blocking dengan batch 20 pesan + jeda acak 4–8 detik dan validasi nomor `/validate` lebih dulu agar nomor WhatsApp lembaga aman dari pemblokiran, karena …"*), lalu tutup dengan konfirmasi sumber kontak dan kanal aktif.
