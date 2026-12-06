/**
 * Billing & Payments Core Template untuk Google Apps Script
 * Mencakup: Terbit tagihan multi-bulan (1 baris/bulan), GrupBayar (1 bukti banyak tagihan),
 * verifikasi atomik, penomoran kwitansi tahunan, dan tanda tangan QR HMAC-SHA256.
 *
 * Prasyarat Script Properties:
 *   - SPREADSHEET_ID      : ID Spreadsheet database
 *   - RECEIPT_HMAC_SECRET : string acak >= 32 karakter untuk verifikasi QR kwitansi
 */

function billingGetProp_(key) {
  return PropertiesService.getScriptProperties().getProperty(key) || '';
}

function billingSignReceipt_(noKwitansi, subjekId, totalRupiah) {
  const secret = billingGetProp_('RECEIPT_HMAC_SECRET');
  if (!secret) throw new Error('RECEIPT_HMAC_SECRET belum diatur di Script Properties.');
  const payload = [noKwitansi, subjekId, String(Math.round(Number(totalRupiah)))].join('|');
  const raw = Utilities.computeHmacSha256Signature(payload, secret);
  return raw
    .map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); })
    .join('')
    .slice(0, 16);
}

function billingVerifyReceiptSig_(noKwitansi, subjekId, totalRupiah, sig) {
  const expected = billingSignReceipt_(noKwitansi, subjekId, totalRupiah);
  const actual = String(sig || '');
  if (expected.length !== actual.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ actual.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Hitung nominal tagihan akhir dengan potongan aktif.
 * @param {number} jumlahAsal - Nominal integer Rupiah.
 * @param {{ tipe: string, nilai: number, alasan: string } | null} potongan
 * @returns {{ jumlahAsal: number, potongan: number, jumlah: number, alasan: string, status: string }}
 */
function hitungNominalTagihan_(jumlahAsal, potongan) {
  const asal = Math.max(0, Math.round(Number(jumlahAsal || 0)));
  let pot = 0;
  let alasan = '';

  if (potongan) {
    alasan = String(potongan.alasan || '');
    if (potongan.tipe === 'Gratis') {
      pot = asal;
    } else if (potongan.tipe === 'Persen') {
      const pct = Math.min(100, Math.max(0, Number(potongan.nilai || 0)));
      pot = Math.round((asal * pct) / 100);
    } else if (potongan.tipe === 'Nominal') {
      pot = Math.min(asal, Math.max(0, Math.round(Number(potongan.nilai || 0))));
    }
  }

  const akhir = Math.max(0, asal - pot);
  return {
    jumlahAsal: asal,
    potongan: pot,
    jumlah: akhir,
    alasan: alasan,
    status: akhir === 0 ? 'Gratis' : 'Belum Bayar',
  };
}

/**
 * Terbitkan tagihan multi-bulan secara idempoten (1 baris per subjek per bulan).
 * Melewati kombinasi SubjekID|KodeTagihan yang sudah ada.
 */
function terbitkanTagihanBulananBatch_(sheetTagihan, subjekList, daftarPeriode, jumlahAsal, jatuhTempoHari, adminNama, lookupPotonganFn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const existing = new Set();
    if (sheetTagihan.getLastRow() >= 2) {
      const data = sheetTagihan.getDataRange().getValues();
      const hdr = data[0];
      const idxSubjek = hdr.indexOf('SubjekID');
      const idxKode = hdr.indexOf('KodeTagihan');
      const idxStatus = hdr.indexOf('Status');
      for (let i = 1; i < data.length; i++) {
        if (data[i][idxStatus] !== 'Dibatalkan') {
          existing.add(String(data[i][idxSubjek]) + '|' + String(data[i][idxKode]));
        }
      }
    }

    const todayIso = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
    const newRows = [];
    let skipped = 0;

    subjekList.forEach(function (subjek) {
      daftarPeriode.forEach(function (periode) {
        const key = subjek.id + '|' + periode;
        if (existing.has(key)) {
          skipped++;
          return;
        }
        const pot = typeof lookupPotonganFn === 'function' ? lookupPotonganFn(subjek.id, periode) : null;
        const calc = hitungNominalTagihan_(jumlahAsal, pot);
        const tagihanId = 'TGH-' + periode.replace('-', '') + '-' + Utilities.getUuid().slice(0, 6).toUpperCase();
        const jatuhTempo = periode + '-' + ('0' + Math.min(28, Math.max(1, Number(jatuhTempoHari || 10)))).slice(-2);

        newRows.push([
          tagihanId,
          subjek.id,
          'Bulanan',
          periode,
          periode,
          'Tagihan ' + periode,
          calc.jumlahAsal,
          calc.potongan,
          calc.jumlah,
          calc.alasan,
          calc.status,
          todayIso,
          jatuhTempo,
          calc.status === 'Gratis' ? todayIso : '',
          adminNama,
          '',
        ]);
        existing.add(key);
      });
    });

    if (newRows.length > 0) {
      const startRow = sheetTagihan.getLastRow() + 1;
      sheetTagihan.getRange(startRow, 1, newRows.length, newRows[0].length).setValues(newRows);
    }
    return { created: newRows.length, skipped: skipped };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Buat nomor kwitansi tahunan unik secara atomik (panggil di dalam LockService).
 */
function nextReceiptNumber_() {
  const year = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy');
  const props = PropertiesService.getScriptProperties();
  const key = 'KWT_SEQ_' + year;
  const next = Number(props.getProperty(key) || '0') + 1;
  props.setProperty(key, String(next));
  return 'KWT-' + year + '-' + ('0000' + next).slice(-4);
}
