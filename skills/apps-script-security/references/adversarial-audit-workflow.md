# Metodologi Audit Security Adversarial untuk Google Apps Script

Adaptasi konseptual dari pola **Coverage Ledger + Adversarial Candidate Validation** (Cloudflare `security-audit-skill`) agar audit keamanan Google Apps Script bebas dari 2 kesalahan klasik AI: **halusinasi bug (false positive)** dan **file/entry-point terlewat (false negative)**.

---

## 1. Prinsip Emas: *Tebakan Pertama AI = Kandidat, Bukan Bug Terkonfirmasi*

Jangan pernah langsung melaporkan temuan mentah dari 1 kali baca atau 1 baris grep. Setiap dugaan celah wajib melewati **Upaya Pembantahan (*Adversarial Disproof Pass*)** untuk memverifikasi apakah jalur eksploitasi benar-benar bisa dicapai oleh penyerang nyata.

---

## 2. Alur Audit 5 Tahap untuk Proyek GAS

### Tahap 1 — Static Pre-Scan (Otomatis)
Jalankan kedua scanner bawaan untuk mendapatkan daftar sinyal awal secara cepat:
```bash
node skills/apps-script-security/scripts/audit-gs.mjs path/to/src --strict
node skills/apps-script-ui-ux/scripts/audit-html.mjs path/to/src --strict
```

### Tahap 2 — Susun *Coverage Ledger* (Daftar Permukaan Serang Wajib)
Catat seluruh unit proyek agar **tidak satu pun file atau entry point terlewat**:

| Unit / Permukaan | Lokasi File & Fungsi | Status Audit | Catatan Batas Kepercayaan |
|:---|:---|:---|:---|
| Manifest & OAuth Scopes | `appsscript.json` | `[ ]` | Runtime V8, scope minimal, `webapp.executeAs` & `access` |
| HTTP Entry Points | `doGet(e)`, `doPost(e)` | `[ ]` | Auth token / `_proxySecret` / webhook signature / rate limit |
| Fungsi Publik `google.script.run` | Semua fungsi top-level **tanpa akhiran `_`** di setiap `*.gs` | `[ ]` | **Setiap fungsi tanpa `_` bisa dipanggil langsung dari DevTools browser!** |
| Trigger & Automasi | Time-driven / `onEdit` / `onFormSubmit` | `[ ]` | Pemilik trigger, idempotency, batas eksekusi |
| Penyimpanan Rahasia | `Script Properties`, `config.js`, Sheets | `[ ]` | Kepatuhan Kelas A–D & aturan R1–R13 |
| Akses Data & File | `SpreadsheetApp`, `DriveApp`, RLS Supabase / Rules Firestore | `[ ]` | Kepemilikan per-record, formula injection, larangan public link file privat |

### Tahap 3 — Perburuan Kandidat (*Coverage-Led Hunting*)
Periksa setiap unit di Coverage Ledger satu per satu dan catat kandidat temuan (lokasi baris, input penyerang, dampak yang diduga).

### Tahap 4 — *Adversarial Disproof Pass* (Upaya Membantah Setiap Kandidat)
Untuk setiap kandidat, coba **bantah** secara jujur dengan 4 pertanyaan:
1. **Apakah entry point-nya benar-benar terjangkau penyerang?** (Misal fungsi berakhiran `_` seperti `simpanInternal_()` tidak bisa dipanggil lewat `google.script.run`.)
2. **Apakah ada guard di lapisan pemanggil (caller) sebelum kode ini?** (Misal `requireActor_(token, ['admin'])` sudah berjalan di router sebelum memanggil service.)
3. **Apakah batas platform Google Apps Script memblokir jalur tersebut?** (Misal `doPost` tidak baca header; bila kode memeriksa `e.headers`, itu justru **CONFIRMED** bug autentikasi!)
4. **Bisakah dibuktikan lewat trace sumber yang jelas dan reproduksi aman?**

Klasifikasikan setiap kandidat menjadi tepat 1 status:
- **`CONFIRMED`** — jalur eksploitasi nyata terverifikasi di kode sumber (wajib diperbaiki sesuai prioritas Tinggi/Sedang/Rendah).
- **`NEEDS_VALIDATION`** — bergantung pada pengaturan di luar kode yang belum terlihat (mis. setting *Who has access* di dashboard Apps Script, isi Script Properties, atau aturan RLS di dashboard Supabase). Wajib tuliskan langkah cek manualnya untuk member!
- **`REJECTED`** — terbantahkan oleh guard/batas nyata (jangan laporkan sebagai bug palsu agar laporan tetap tajam).

### Tahap 5 — Laporan Terstruktur & Verifikasi Ulang Pasca-Perbaikan
- Sajikan ringkasan Coverage Ledger (berapa file/entry point diperiksa, apa yang belum bisa diverifikasi dari kode saja).
- Laporkan hanya temuan **`CONFIRMED`** (bernomor: Risiko Tinggi/Sedang/Rendah + dampak bahasa awam + perbaikan konkret) dan bagian terpisah **`NEEDS_VALIDATION`** (langkah cek manual di Google Console / Supabase / Cloudflare).
- Setelah perbaikan diterapkan, jalankan ulang `audit-gs.mjs --strict`, `audit-html.mjs --strict`, dan unit test regresi!
