# Panduan Dashboard Analytics, Pre-Computed Summary & Ekspor Excel/PDF di GAS

Panduan merancang dashboard laporan yang cepat, akurat, responsif di HP/desktop, dan siap ekspor ke Excel maupun PDF cetak.

---

## 1. Memilih Strategi Agregasi Sesuai Volume Data

| Jumlah Baris Transaksi | Strategi Rekomendasi | Perkiraan Waktu Muat |
|:---|:---|:---|
| **< 3.000 baris** | Baca 1× `getValues()`, agregasi 1-pass di memori + `CacheService` (TTL 5–15 menit, invalidasi via `ver_report`) | 100–400 ms (cache hit), ~1 dtk (miss) |
| **3.000 – 50.000 baris** | Buat sheet **`Rekap_Harian`** (*pre-computed summary*: 1 baris per Tanggal × Unit × Kategori) yang di-rebuild lewat trigger per jam/malam + tambahkan delta hari ini secara on-demand | 100–350 ms |
| **> 50.000 baris / banyak filter kompleks** | Gunakan **Hybrid Stack Combo 2 (Supabase)** atau **Combo 5 (Neon)** lalu buat SQL View / fungsi RPC `laporan_ringkasan(tgl_mulai, tgl_selesai, unit_id)` | < 200 ms |

---

## 2. Pemilihan Jenis Grafik yang Tepat (Jangan Asal Pie Chart!)

| Pertanyaan Bisnis | Jenis Grafik Terbaik | Catatan UX |
|:---|:---|:---|
| Tren omzet / pemasukan / absensi dari waktu ke waktu | **Line / Area Chart** | Maks 3 garis agar tidak semrawut; format sumbu Y ringkas (`Rp 1,5 jt`). |
| Perbandingan antar kategori / cabang / kelas | **Horizontal Bar Chart** | Label panjang tetap terbaca rapi di layar HP 375px. |
| Komposisi proporsi (maks 5 kategori) | **Doughnut Chart** | Gabungkan kategori kecil ke `"Lainnya"`; tampilkan total di tengah. |
| Angka utama ringkasan (Omzet, Lunas, Tunggakan, Hadir) | **4 Kartu KPI** (+ delta `%` dibanding periode lalu) | Pakai font tabular-nums agar angka rata rapi. |

---

## 3. Pola Chart.js Responsif & Anti-Leak (Dark/Light Mode Ready)

```javascript
let trendChartInstance = null;

function renderTrendChart(canvasEl, labels, values) {
  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent').trim() || '#0F9D58';
  const muted = styles.getPropertyValue('--text-muted').trim() || '#64748b';

  if (trendChartInstance) {
    trendChartInstance.data.labels = labels;
    trendChartInstance.data.datasets[0].data = values;
    trendChartInstance.update();
    return;
  }

  trendChartInstance = new Chart(canvasEl, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Pemasukan (Rp)',
        data: values,
        borderColor: accent,
        backgroundColor: accent + '22',
        fill: true,
        tension: 0.3,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: muted } },
        y: { ticks: { color: muted, callback: (v) => 'Rp ' + Number(v).toLocaleString('id-ID') } },
      },
    },
  });
}
```
> Bungkus `<canvas>` di dalam container dengan tinggi eksplisit (`style="position: relative; height: 280px;"`) agar grafik tidak membesar tak terbatas saat window di-resize!

---

## 4. Ekspor Laporan Excel (`.xlsx`) di Browser via SheetJS (0 Kuota Drive)

```javascript
function sanitizeCell(v) {
  const s = v == null ? '' : String(v);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : v;
}

function exportLaporanExcel(summaryRows, detailRows, periodeLabel) {
  const wb = XLSX.utils.book_new();
  const safeSummary = summaryRows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, sanitizeCell(v)])));
  const safeDetail = detailRows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, sanitizeCell(v)])));

  const ws1 = XLSX.utils.json_to_sheet(safeSummary);
  const ws2 = XLSX.utils.json_to_sheet(safeDetail);
  XLSX.utils.book_append_sheet(wb, ws1, 'Ringkasan');
  XLSX.utils.book_append_sheet(wb, ws2, 'Detail');
  XLSX.writeFile(wb, `Laporan_${periodeLabel}.xlsx`);
}
```

---

## 5. Cetak PDF Rekap Rapi (`@media print`)

```css
@media print {
  @page { size: A4 landscape; margin: 12mm; }
  .no-print, nav, aside, .filter-bar { display: none !important; }
  .print-header { display: block !important; }
  table { width: 100%; border-collapse: collapse; font-size: 10pt; }
  thead { display: table-header-group; } /* Header tabel otomatis ulang di tiap halaman */
  tr { break-inside: avoid; }
}
```
Sertakan kop lembaga, periode filter (`01–31 Juli 2026`), waktu cetak (`Asia/Jakarta`), ringkasan KPI, tabel rekap dengan baris `TOTAL`, serta blok tanda tangan penanggung jawab di akhir halaman.
