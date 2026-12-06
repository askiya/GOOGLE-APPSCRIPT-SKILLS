/**
 * Data Migration (Header-Based Idempotent Upsert + Dry-Run),
 * Scheduled Drive Backup + Retention, and Formula-Injection-Safe CSV Helper
 * untuk Google Apps Script.
 */

function openSourceSpreadsheetReadOnly_(idOrUrl) {
  const match = String(idOrUrl || '').match(/\/d\/([A-Za-z0-9_-]{20,})/);
  const id = match ? match[1] : String(idOrUrl || '').trim();
  if (!id) throw new Error('ID atau URL Spreadsheet sumber wajib diisi.');
  if (id === SpreadsheetApp.getActiveSpreadsheet().getId()) {
    throw new Error('ID sumber sama dengan spreadsheet aktif. Masukkan ID spreadsheet LAMA.');
  }
  return SpreadsheetApp.openById(id);
}

function readSheetAsObjects_(ss, sheetName) {
  const sh = ss.getSheetByName(sheetName);
  if (!sh || sh.getLastRow() < 2) return [];
  const values = sh.getDataRange().getValues();
  const headers = values[0].map(function (h) { return String(h || '').trim(); });
  return values.slice(1)
    .filter(function (row) { return row.join('').trim() !== ''; })
    .map(function (row) {
      const obj = {};
      headers.forEach(function (h, i) { if (h) obj[h] = row[i]; });
      return obj;
    });
}

/**
 * Eksekusi upsert batch berbasis nama header secara idempoten.
 * @param {{ targetSheet: GoogleAppsScript.Spreadsheet.Sheet, rows: Object[], keyFn: Function, updatable?: string[], protectFn?: Function }} plan
 * @param {boolean} dryRun - true = simulasi hitung tanpa menulis ke sheet.
 */
function upsertMigrationPlan_(plan, dryRun) {
  const sh = plan.targetSheet;
  const values = sh.getDataRange().getValues();
  if (!values.length) throw new Error('Sheet target belum memiliki baris header.');
  const headers = values[0].map(function (h) { return String(h || '').trim(); });
  const keyToRowIdx = {};

  for (let r = 1; r < values.length; r++) {
    const obj = {};
    headers.forEach(function (h, i) { if (h) obj[h] = values[r][i]; });
    const k = plan.keyFn(obj);
    if (k) keyToRowIdx[k] = r;
  }

  const res = { dryRun: !!dryRun, inserted: 0, updated: 0, skipped: 0 };
  const newRows = [];
  const seen = {};
  let hasUpdate = false;

  (plan.rows || []).forEach(function (src) {
    const k = plan.keyFn(src);
    if (!k || seen[k]) { res.skipped++; return; }
    seen[k] = true;

    if (keyToRowIdx[k] !== undefined) {
      const row = values[keyToRowIdx[k]];
      if (typeof plan.protectFn === 'function' && plan.protectFn(row, headers)) {
        res.skipped++;
        return;
      }
      let changed = false;
      (plan.updatable || []).forEach(function (field) {
        const colIdx = headers.indexOf(field);
        if (colIdx === -1 || src[field] === undefined || src[field] === '') return;
        if (String(row[colIdx]) !== String(src[field])) {
          row[colIdx] = src[field];
          changed = true;
        }
      });
      if (changed) {
        res.updated++;
        hasUpdate = true;
      } else {
        res.skipped++;
      }
    } else {
      const created = headers.map(function (h) {
        return src[h] !== undefined ? src[h] : '';
      });
      newRows.push(created);
      res.inserted++;
    }
  });

  if (!dryRun) {
    if (hasUpdate && values.length > 1) {
      sh.getRange(2, 1, values.length - 1, headers.length).setValues(values.slice(1));
    }
    if (newRows.length > 0) {
      sh.getRange(sh.getLastRow() + 1, 1, newRows.length, headers.length).setValues(newRows);
    }
  }
  return res;
}

/**
 * Sanitasi nilai sel sebelum ekspor CSV/Excel untuk mencegah Formula Injection.
 */
function sanitizeSpreadsheetCell_(value) {
  const s = value === null || value === undefined ? '' : String(value);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function toSafeCsv_(headers, objectRows) {
  const escapeCsv = function (v) {
    const safe = sanitizeSpreadsheetCell_(v);
    return /[",\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
  };
  const lines = [headers.map(escapeCsv).join(',')];
  (objectRows || []).forEach(function (obj) {
    lines.push(headers.map(function (h) { return escapeCsv(obj[h]); }).join(','));
  });
  return lines.join('\r\n');
}

/**
 * Backup snapshot JSON seluruh sheet terpilih ke folder privat Google Drive + rotasi retensi.
 * Prasyarat Script Properties: BACKUP_FOLDER_ID.
 */
function runScheduledBackupToDrive_(sheetNames, retentionDays) {
  const folderId = PropertiesService.getScriptProperties().getProperty('BACKUP_FOLDER_ID');
  if (!folderId) throw new Error('BACKUP_FOLDER_ID belum diatur di Script Properties.');

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const snapshot = { exportedAt: new Date().toISOString(), sheets: {} };
  (sheetNames || []).forEach(function (name) {
    snapshot.sheets[name] = readSheetAsObjects_(ss, name);
  });

  const stamp = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd-HHmm');
  const folder = DriveApp.getFolderById(folderId);
  const file = folder.createFile('backup-' + stamp + '.json', JSON.stringify(snapshot), MimeType.PLAIN_TEXT);

  // Rotasi retensi: pindahkan backup lebih tua dari retentionDays ke Trash
  const keepDays = Math.max(3, Number(retentionDays || 14));
  const cutoffMs = Date.now() - keepDays * 24 * 60 * 60 * 1000;
  let trashed = 0;
  const iter = folder.getFiles();
  while (iter.hasNext()) {
    const f = iter.next();
    if (/^backup-\d{4}-\d{2}-\d{2}/.test(f.getName()) && f.getDateCreated().getTime() < cutoffMs) {
      f.setTrashed(true);
      trashed++;
    }
  }
  return { fileId: file.getId(), fileName: file.getName(), trashedOldBackups: trashed };
}
