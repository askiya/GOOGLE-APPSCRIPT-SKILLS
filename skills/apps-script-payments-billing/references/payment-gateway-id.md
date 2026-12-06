# Panduan Step-by-Step Integrasi Payment Gateway Indonesia di GAS (Midtrans, Xendit, Duitku, Tripay & QRIS)

Panduan menghubungkan aplikasi Google Apps Script dengan payment gateway Indonesia secara aman, idempoten, dan kompatibel dengan keterbatasan teknis GAS (`doPost` tidak bisa membaca HTTP request header).

---

## 1. Memahami Keterbatasan Penting Webhook di GAS

Banyak payment gateway mengirim signature keamanan lewat **HTTP Header**:
- **Xendit:** header `x-callback-token`
- **Tripay:** header `X-Callback-Signature`
- **Midtrans:** signature ada di **body JSON** (`signature_key`) — **paling ramah untuk GAS langsung!**
- **Duitku:** signature ada di **body/form** (`signature`) — **ramah untuk GAS langsung!**

> **Aturan Kunci:** Karena `doPost(e)` Apps Script **tidak bisa membaca HTTP request header**, pilih salah satu pola aman berikut:
> 1. **Langsung ke GAS (Cocok untuk Midtrans & Duitku):** Verifikasi `signature_key` / `signature` langsung dari payload JSON/form di `doPost(e)` + verifikasi ulang ke endpoint *Check Transaction Status* gateway.
> 2. **Lewat Cloudflare Worker Proxy (Wajib untuk Xendit & Tripay):** Cloudflare Worker menerima webhook, **memverifikasi header `x-callback-token` / `X-Callback-Signature` di Edge**, lalu meneruskan payload ke GAS `doPost` bersama `_proxySecret` (lihat Combo 4 di `apps-script-hybrid-stack`).
> 3. **Server-Side Status Re-Check (Lapis Keamanan Tambahan — Wajib untuk Semua Gateway!):** Setelah menerima notifikasi `order_id` dari webhook, GAS memanggil API resmi gateway (`GET /status`) memakai `Server Key` di Script Properties untuk memastikan status benar-benar `settlement`/`PAID` dan nominalnya sama persis!

---

## 2. Langkah Setup Step-by-Step (Contoh Pola Midtrans Snap / Core QRIS)

### Langkah 1 — Daftar Sandbox & Ambil Kunci
1. Daftar di [dashboard.sandbox.midtrans.com](https://dashboard.sandbox.midtrans.com) (uji dulu di **Sandbox** sebelum Production!).
2. Buka menu **Settings → Access Keys**, salin **Server Key** dan **Client Key**.
3. Simpan di **GAS Script Properties** (jangan ditaruh di kode!):
   - `PG_PROVIDER` = `midtrans`
   - `PG_ENV` = `sandbox` *(ubah ke `production` hanya setelah lulus uji)*
   - `MIDTRANS_SERVER_KEY` = *(Server Key Sandbox)*

### Langkah 2 — Buat Transaksi dari Server GAS (`createPaymentLink_`)
1. Frontend mengirim daftar `tagihanIds` ke GAS `doPost` (`action: 'bayar.gateway.buat'`).
2. GAS menghitung total nominal **dari database server** (jangan pernah percaya total nominal yang dikirim browser!).
3. GAS membuat `order_id` unik (misal `GPY-202607-ABCD12`) dan mencatat baris `Pembayaran` berstatus `Menunggu` dengan `GrupBayar = order_id`.
4. GAS memanggil API Midtrans Snap via `UrlFetchApp.fetch()` dengan Basic Auth `Utilities.base64Encode(serverKey + ':')`, lalu mengembalikan `redirect_url` / `snap_token` / `qr_string` ke frontend.

### Langkah 3 — Daftarkan Webhook URL di Dashboard Gateway
1. Deploy GAS sebagai Web App (`Execute as: Me`, `Who has access: Anyone`) → salin URL `/exec` (atau URL Cloudflare Worker jika memakai Xendit/Tripay).
2. Di Midtrans Dashboard → **Settings → Configuration → Payment Notification URL**, tempel `https://.../exec?action=webhook.midtrans`.

### Langkah 4 — Proses Webhook Secara Idempoten di `doPost(e)`
Urutan wajib di handler webhook:
1. Parse JSON body (`order_id`, `status_code`, `gross_amount`, `signature_key`, `transaction_status`).
2. Hitung ulang SHA-512 lokal:
   `expected = SHA512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)`.
   Bandingkan dengan `signature_key` memakai perbandingan waktu-konstan. Tolak jika tidak cocok!
3. Ambil `LockService.getScriptLock()` (`waitLock(15000)`).
4. **Cek Idempotency:** Cari `GrupBayar == order_id` di tabel `Pembayaran`. Jika status sudah `Terverifikasi`, langsung kembalikan `200 OK` tanpa memproses ulang (webhook gateway sering dikirim lebih dari 1 kali!).
5. **Cek Nominal:** Pastikan `Math.round(Number(gross_amount)) === totalTagihanServer`. Jika tidak sama, catat ke log audit anomali dan jangan lunasi!
6. Jika status `settlement` / `capture` (dan `fraud_status === 'accept'`):
   - Ubah semua baris `Pembayaran` di `GrupBayar` menjadi `Terverifikasi` + buat 1 `NoKwitansi`.
   - Ubah seluruh `Tagihan` terkait menjadi `Lunas` + isi `TanggalLunas`.
   - Masukkan 1 notifikasi lunas ke antrean `apps-script-notifications`.
7. Jika status `expire` / `cancel` / `deny`:
   - Ubah `Pembayaran` menjadi `Ditolak` dan kembalikan `Tagihan` ke `Belum Bayar` agar user bisa mengulang pembayaran.

---

## 3. Ringkasan Pemilihan Gateway Indonesia untuk GAS

| Gateway | Metode Populer | Verifikasi Langsung di GAS? | Catatan Integrasi |
|:---|:---|:---|:---|
| **Midtrans** | QRIS, VA semua bank, GoPay, ShopeePay | Ya (`signature_key` di JSON body) | Sangat stabil untuk GAS langsung; uji lengkap di Sandbox Simulator. |
| **Duitku** | QRIS, VA, E-wallet, Alfamart/Indomaret | Ya (`signature` di body callback) | Biaya QRIS/VA kompetitif untuk UMKM & sekolah. |
| **Xendit** | Invoice, VA, QRIS, E-wallet | Wajib via Cloudflare Worker (header `x-callback-token`) + re-check API | API modern & bersih; padukan dengan Combo 4 Worker Proxy. |
| **Tripay** | QRIS, VA, Retail | Wajib via Cloudflare Worker (header `X-Callback-Signature`) + re-check API | Populer untuk UMKM Indonesia; verifikasi HMAC-SHA256 di Worker. |

---

## 4. Checklist Sebelum Pindah Sandbox → Production
- [ ] Uji pembayaran sukses (`settlement`), kadaluarsa (`expire`), dan dibatalkan (`cancel`) di Sandbox.
- [ ] Uji kirim webhook yang sama 2× berturut-turut → pastikan kwitansi dan notifikasi hanya terbit 1×.
- [ ] Uji ubah nominal di body webhook → pastikan ditolak oleh verifikasi signature dan cek nominal server.
- [ ] Ganti `PG_ENV` & API Key ke Production hanya di Script Properties, lalu tes 1 transaksi nyata nominal kecil (mis. Rp 1.000 via QRIS).
