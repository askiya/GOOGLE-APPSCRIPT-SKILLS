# Pola Scale Turbo (500+ User Aktif) & Instant UX PRO untuk GAS Produksi

Panduan optimasi tingkat produksi ketika aplikasi Google Apps Script (baik `HtmlService` maupun Decoupled REST `fetch` + `ContentService`) mulai membengkak pengguna dan datanya.

---

## 1. 6 Aturan Emas Scale Turbo ("Data Suci")

1. **Data Suci:** Jangan mengubah struktur sheet, nama kolom, atau urutan baris saat mengoptimasi app berjalan. Optimasi hanya mengubah cara kode membaca/menulis, bukan skema datanya.
2. **Endpoint & URL Tetap:** Pertahankan nama rute, URL `/exec` (deploy lewat *Kelola deployment → Edit → Versi baru*), dan field respons lama; penambahan field telemetri opsional (`ms`, `cached`, `v`) diperbolehkan.
3. **Kompatibilitas Silang:** Frontend baru tetap kompatibel dengan backend lama, dan sebaliknya.
4. **Sesi Lama Tetap Berlaku:** Jangan memaksa logout massal user saat merilis patch performa.
5. **Ukur Dulu, Buktikan dengan Angka:** Catat metrik `res.ms`, jumlah eksekusi server per buka layar, dan jumlah sel yang dibaca/ditulis sebelum & sesudah patch.
6. **Setup Idempoten:** Fungsi setup optimasi hanya menyiapkan cache/HMAC/trigger — tidak pernah mengubah baris data produksi.

---

## 2. 7 Gejala Bottleneck Utama di Skala 500+ User

| Kode | Gejala di Kode | Solusi Scale Turbo |
|:---|:---|:---|
| **A** | Kirim Email/WA di dalam `LockService` atau jalur respons UI | Pindahkan notifikasi ke antrean non-blocking setelah lock dilepas. |
| **B** | Blast/job panjang menahan `LockService` bermenit-menit | Ganti dengan **Lease Cache** (`CacheService` TTL 120 dtk) agar transaksi user tetap lancar. |
| **C** | Aksi tulis menghapus seluruh cache global | Gunakan **versioned cache scope** (`ver_global`, `ver_u_<email>`) agar invalidasi terarah. |
| **D** | Nilai cache >100 KB gagal diam-diam di `CacheService` | Gunakan **`CacheX` chunking** (`50.000` karakter per partisi + header `__chunks:N`). |
| **E** | Buka panel admin menembak 5–8 request terpisah | Satukan dalam 1 endpoint **`adminBootstrap` / `memberBootstrap`** atau endpoint `batch`. |
| **F** | Menulis update sel satu per satu atau menimpa seluruh sheet | Kelompokkan pembaruan ke **blok baris kontigu** (`setValues` seminimal mungkin). |
| **G** | Polling frontend konstan walau tab tidak dibuka | Hanya polling saat `document.visibilityState === 'visible'` dengan backoff bertahap (15s → 30s → 60s). |

---

## 3. Implementasi `CacheX` (Melewati Batas 100 KB `CacheService`)

```javascript
const CacheX = {
  SZ: 50000,
  c: function () { return CacheService.getScriptCache(); },
  get: function (key) {
    try {
      const c = this.c(), head = c.get(key);
      if (head == null) return null;
      if (head.indexOf('__chunks:') !== 0) return JSON.parse(head);
      const n = Number(head.slice(9)), keys = [];
      for (let i = 0; i < n; i++) keys.push(key + '#' + i);
      const parts = c.getAll(keys);
      let s = '';
      for (let i = 0; i < n; i++) {
        if (parts[keys[i]] == null) return null;
        s += parts[keys[i]];
      }
      return JSON.parse(s);
    } catch (e) { return null; }
  },
  put: function (key, val, ttl) {
    try {
      const s = JSON.stringify(val), c = this.c();
      if (s.length <= this.SZ) { c.put(key, s, ttl); return true; }
      const n = Math.ceil(s.length / this.SZ);
      if (n > 20) return false; // Hindari cache > 1 MB
      const m = {};
      for (let i = 0; i < n; i++) m[key + '#' + i] = s.slice(i * this.SZ, (i + 1) * this.SZ);
      c.putAll(m, ttl);
      c.put(key, '__chunks:' + n, ttl); // Metadata ditulis paling akhir
      return true;
    } catch (e) { return false; }
  },
};
```

---

## 4. 10 Prinsip Instant UX PRO (Khusus Decoupled REST `fetch` + `ContentService`)

0. **Ukur Dulu:** Kembalikan `meta.ms = Date.now() - t0` dari `doPost`; log jika `> 3000 ms`.
1. **SPA Halaman "Hidup":** Render layar sekali lalu tampil/sembunyikan tanpa menghancurkan DOM/state; filter & sort lokal dengan debounce 250–300 ms.
2. **SWR (`localStorage`) + Freshness TTL:** Tampilkan cache lokal seketika (0 ms), refresh latar belakang hanya jika lewat TTL, dan cegah re-render ganda jika hash data identik.
3. **1 Panggilan per Layar:** Login langsung mengembalikan token + data bootstrap awal; sediakan endpoint `batch` untuk menggabungkan beberapa aksi baca.
4. **Cache Server Berlapis:** Memo per eksekusi (`_ROWS[sheet]`) → `CacheX` berversi (`ver_global`, `ver_u_<email>`) → Sheets.
5. **Jalur Baca Tidak Boleh Menulis:** Jangan update `Last_Login_At` atau tulis log view ke Sheets di setiap klik; antrekan log non-kritis di cache lalu flush berkala lewat trigger.
6. **Tulis Idempoten (`reqId`):** Klien mengirim `reqId` unik pada setiap mutasi; server menyimpan hasil di cache (`idem_<reqId>`, TTL 6 jam) agar retry jaringan HP tidak membuat data ganda.
7. **Batch Sheets Kontigu:** Manipulasi array 2D di memori lalu `setValues()` sekali.
8. **Tahan Jaringan HP:** Pasang `AbortController` timeout (25 dtk baca, 90 dtk tulis), auto-retry hingga 3× untuk aksi baca, dan retry aman ber-`reqId` untuk aksi tulis.
9. **Aset Frontend Ringan:** Hindari Tailwind Play CDN di produksi, pakai `<link rel="preconnect">` ke `script.google.com` & `script.googleusercontent.com`, dan lazy-load modul grafik/admin.
10. **Stateless HMAC Session:** Jangan simpan sesi dinamis di `Script Properties` (batas 500 KB cepat penuh); gunakan token bertanda tangan HMAC-SHA256 stateless.
