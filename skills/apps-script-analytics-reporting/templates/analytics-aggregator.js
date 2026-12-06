/**
 * Single-Pass O(n) Dashboard Analytics Aggregator & Pre-Computed Summary Builder
 * untuk Google Apps Script (zona waktu Asia/Jakarta, cache berversi).
 */

const REPORT_TZ = 'Asia/Jakarta';

function formatIsoDay_(val) {
  if (!val) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, REPORT_TZ, 'yyyy-MM-dd');
  }
  const s = String(val).trim();
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : '';
}

/**
 * Agregasi 1-pass di memori: menghasilkan KPI, tren harian, dan breakdown kategori
 * dalam 1 payload ringkas (<30 KB) agar frontend cukup 1 round-trip.
 *
 * @param {Object[]} rows - Baris objek hasil baca batch sheet/DB
 * @param {{ startDate: string, endDate: string, unit?: string, dateField?: string, amountField?: string, categoryField?: string, unitField?: string }} opts
 */
function buildAnalyticsSummary_(rows, opts) {
  const start = String(opts.startDate || '0000-01-01');
  const end = String(opts.endDate || '9999-12-31');
  const unitFilter = String(opts.unit || '').trim();
  const dateField = opts.dateField || 'Tanggal';
  const amountField = opts.amountField || 'Jumlah';
  const catField = opts.categoryField || 'Kategori';
  const unitField = opts.unitField || 'Unit';

  let totalNominal = 0;
  let totalTransaksi = 0;
  const byDay = {};
  const byCategory = {};

  (rows || []).forEach(function (r) {
    const day = formatIsoDay_(r[dateField]);
    if (!day || day < start || day > end) return;
    if (unitFilter && String(r[unitField] || '').trim() !== unitFilter) return;

    const nominal = Math.round(Number(r[amountField] || 0));
    const cat = String(r[catField] || 'Lainnya').trim() || 'Lainnya';

    totalNominal += nominal;
    totalTransaksi += 1;
    byDay[day] = (byDay[day] || 0) + nominal;
    if (!byCategory[cat]) byCategory[cat] = { kategori: cat, total: 0, count: 0 };
    byCategory[cat].total += nominal;
    byCategory[cat].count += 1;
  });

  const sortedDays = Object.keys(byDay).sort();
  const trendSeries = sortedDays.map(function (d) {
    return { tanggal: d, total: byDay[d] };
  });
  const breakdown = Object.keys(byCategory)
    .map(function (k) { return byCategory[k]; })
    .sort(function (a, b) { return b.total - a.total; });

  return {
    kpi: {
      totalNominal: totalNominal,
      totalTransaksi: totalTransaksi,
      rataRata: totalTransaksi ? Math.round(totalNominal / totalTransaksi) : 0,
      hariAktif: sortedDays.length,
    },
    trendSeries: trendSeries,
    breakdown: breakdown,
    meta: {
      startDate: start,
      endDate: end,
      unit: unitFilter || 'SEMUA',
      generatedAt: new Date().toISOString(),
    },
  };
}

/**
 * Bangun ulang sheet Rekap_Harian (pre-computed summary) lewat trigger berkala
 * agar dashboard atas >5.000 baris transaksi hanya membaca ratusan baris rekap.
 */
function rebuildDailySummarySheet_(sourceRows, targetSheet) {
  const agg = {};
  (sourceRows || []).forEach(function (r) {
    const day = formatIsoDay_(r.Tanggal);
    if (!day) return;
    const unit = String(r.Unit || 'UMUM').trim();
    const cat = String(r.Kategori || 'Lainnya').trim();
    const key = day + '|' + unit + '|' + cat;
    if (!agg[key]) agg[key] = { day: day, unit: unit, cat: cat, total: 0, count: 0 };
    agg[key].total += Math.round(Number(r.Jumlah || 0));
    agg[key].count += 1;
  });

  const outRows = Object.keys(agg).sort().map(function (k) {
    const x = agg[k];
    return [x.day, x.unit, x.cat, x.total, x.count];
  });

  targetSheet.clearContents();
  targetSheet.getRange(1, 1, 1, 5).setValues([['Tanggal', 'Unit', 'Kategori', 'Total', 'JumlahTransaksi']]);
  if (outRows.length > 0) {
    targetSheet.getRange(2, 1, outRows.length, 5).setValues(outRows);
  }
  return { summaryRows: outRows.length };
}
