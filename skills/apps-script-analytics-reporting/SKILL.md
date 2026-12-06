---
name: apps-script-analytics-reporting
description: Build fast analytics dashboards, periodic financial/academic/inventory summary reports, responsive Chart.js or ECharts visualizations, date-range and unit filters, and Excel (.xlsx) or print-ready PDF report exports for Google Apps Script web apps. Uses pre-computed summary sheets and versioned server caching so dashboards over thousands of rows load instantaneously without burning Sheets quotas. Do not use for individual invoices/certificates (use apps-script-documents) or raw Sheets CRUD (use apps-script-sheets-data-layer).
---

# Apps Script Analytics & Reporting

## Goal

Bangun **dashboard grafik KPI, rekap keuangan/akademik/operasional, filter rentang tanggal & unit, serta ekspor laporan ke Excel (`.xlsx`) dan PDF cetak rapi** yang tetap tampil cepat (<1 detik) walau tabel transaksi sudah berisi puluhan ribu baris.

## Inputs to establish

1. **Audiens laporan & KPI utama:** Owner, kepala sekolah, bendahara, atau manajer operasional; 3–6 angka KPI utama (mis. omzet, tunggakan, tingkat kehadiran, stok kritis).
2. **Dimensi filter:** rentang tanggal (`hari ini`, `7 hari`, `bulan ini`, `custom`), unit/cabang/kelas, kategori, atau status.
3. **Volume data:** di bawah 3.000 baris (agregasi on-demand + `CacheService`) vs di atas 3.000–50.000 baris (**wajib *pre-computed summary sheet* / cache agregasi**).
4. **Format ekspor yang dibutuhkan:** Excel `.xlsx` multi-sheet (SheetJS di browser), CSV aman formula injection, atau PDF laporan cetak (`@media print` / `jsPDF` + `jspdf-autotable`).

## Workflow

1. **Pilih strategi agregasi berdasarkan skala data** ([references/analytics-and-export-playbook.md](references/analytics-and-export-playbook.md)):
   - **Skala kecil (<3.000 baris):** baca 1× batch `getValues()`, agregasi di memori server (satu loop `O(n)`), simpan hasil ringkasan kecil (~5–30 KB) ke `CacheService` dengan scope versi (`ver_report`).
   - **Skala menengah–besar (3.000–50.000+ baris):** buat sheet **`Rekap_Harian`** / **`Rekap_Bulanan`** (*pre-computed summary*) yang diperbarui secara inkremental atau lewat trigger malam/per-jam (`templates/analytics-aggregator.js`) sehingga endpoint dashboard hanya membaca 30–365 baris ringkasan, **bukan** 40.000 baris mentah!
   - **Jika Hybrid Supabase/Neon (Combo 2/5):** dorong agregasi `SUM/COUNT/GROUP BY` langsung ke **SQL View / RPC** di PostgreSQL!
2. **Kirim payload ringkas khusus dashboard (1 round-trip):** satukan `kpi`, `trendSeries`, `breakdownCategory`, `topItems`, dan `meta.generatedAt` dalam 1 endpoint `laporan.ringkasan` agar browser tidak menembak 5 request terpisah.
3. **Render grafik responsif & hemat memori (Chart.js / ECharts):**
   - Muat library grafik secara **lazy-load** (baru diunduh saat user membuka tab Laporan).
   - **Wajib `chart.destroy()` atau `chart.update()`** saat ganti filter/tab agar tidak terjadi kebocoran memori atau kanvas berkedip.
   - Hormati dark/light mode memakai warna dari CSS token (`getComputedStyle`) dan sertakan tabel/teks ringkasan agar aksesibel di layar HP sempit.
4. **Pasang filter rentang tanggal yang cepat & konsisten zona waktu (`Asia/Jakarta`):** normalisasi semua tanggal ke `yyyy-MM-dd` di server sebelum dibandingkan; debounce filter input 250–300 ms.
5. **Implementasikan ekspor `.xlsx` & PDF rapi di browser (0 kuota Drive):**
   - **Excel (`.xlsx`):** gunakan SheetJS (`XLSX.utils.json_to_sheet`) dengan sanitasi anti formula injection (`=`, `+`, `-`, `@`), header tebal/lebar kolom rapi, dan multi-sheet (`Ringkasan` + `Detail`).
   - **PDF Rekap:** gunakan tampilan `@media print` (`@page { size: A4 landscape; margin: 12mm; }`, `thead { display: table-header-group; }`) atau `jsPDF` + `autoTable` dengan kop lembaga, periode filter, tanggal cetak, dan total akhir.

## Aturan Non-Negotiable

1. **Jangan Kirim Puluhan Ribu Baris Mentah ke Browser untuk Sekadar Grafik:** Agregasi wajib dilakukan di server GAS (atau SQL View/RPC pada Hybrid Stack) sehingga payload dashboard tetap <50 KB.
2. **Satu Endpoint Ringkasan per Layar:** Hindari memanggil 4–6 endpoint terpisah hanya untuk mengisi 4 kartu KPI dan 2 grafik.
3. **Zona Waktu Eksplisit (`Asia/Jakarta`):** Format dan kelompokkan tanggal harian/bulanan dengan time zone konsisten agar transaksi pukul 23:30 WIB tidak melompat ke hari berikutnya karena UTC.
4. **Destroy/Update Instance Grafik dengan Benar:** Setiap pergantian filter wajib memperbarui data instance Chart.js/ECharts yang sama atau memanggil `destroy()` sebelum membuat instance baru.
5. **Sanitasi Anti Formula Injection Saat Export:** Semua sel teks yang diekspor ke `.xlsx`/`.csv` wajib dinetralkan bila berawalan `=`, `+`, `-`, `@`.
6. **Cek Hak Akses Peran (RBAC) & Batas Unit:** Operator unit/cabang hanya boleh melihat dan mengekspor laporan unitnya sendiri; filter unit wajib dipaksa di server, bukan hanya disembunyikan di dropdown UI.

## Template Kode (`templates/`)

- `templates/analytics-aggregator.js` — Mesin agregasi `O(n)` di memori server GAS (KPI + tren harian/bulanan + breakdown kategori + top N), generator sheet `Rekap_Harian`, dan cache berversi.

## Required output

1. Desain KPI, grafik (jenis chart yang tepat untuk tiap metrik), dan filter rentang tanggal/unit.
2. Strategi agregasi (on-demand cached vs *pre-computed summary sheet* vs SQL View Hybrid) + struktur payload 1-request.
3. Implementasi server (`laporan.ringkasan` & trigger rekap) + frontend Chart.js/ECharts lazy-loaded.
4. Modul ekspor `.xlsx` (SheetJS) dan cetak PDF rekap rapi lengkap dengan kop, periode, dan tanda tangan penanggung jawab.

## Handoff

- `apps-script-performance` — untuk optimasi `CacheX` chunking & profil latensi bila query agregasi masih >2 detik.
- `apps-script-data-migration-backup` — aturan lengkap sanitasi CSV/Excel formula injection.
- `apps-script-hybrid-stack` — bila data sudah sangat besar dan lebih tepat diagregasi langsung di PostgreSQL (Supabase/Neon).

## References

- [references/analytics-and-export-playbook.md](references/analytics-and-export-playbook.md) — panduan pemilihan grafik, arsitektur `Rekap_Harian`, contoh integrasi Chart.js responsif dark/light mode, serta resep ekspor Excel `.xlsx` (SheetJS) & PDF cetak A4.

## Santriverse delivery

Di dalam Santriverse/SantriHub, ikuti alur `apps-script-builder`: rekomendasikan strategi agregasi sesuai jumlah baris (*"Santriverse merekomendasikan sheet `Rekap_Harian` + cache berversi dan ekspor Excel di browser via SheetJS agar dashboard tetap instan (<1 detik) tanpa membebani kuota Drive, karena …"*), lalu tutup dengan konfirmasi KPI utama dan format ekspor yang diinginkan.
