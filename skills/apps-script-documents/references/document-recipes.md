# Document recipes for Apps Script

Test each recipe with your own template in a test folder first.

## 1. Docs template → PDF

```js
function generateDocPdf_(templateId, folderId, fileName, fields) {
  const folder = DriveApp.getFolderById(folderId);
  const copy = DriveApp.getFileById(templateId).makeCopy(fileName, folder);
  const doc = DocumentApp.openById(copy.getId());
  const parts = [doc.getBody(), doc.getHeader(), doc.getFooter()].filter(Boolean);
  for (const [key, value] of Object.entries(fields)) {
    const pattern = escapeRegex_('{{' + key + '}}');
    for (const part of parts) part.replaceText(pattern, String(value ?? ''));
  }
  doc.saveAndClose(); // required before export
  const pdf = folder.createFile(copy.getAs(MimeType.PDF).setName(fileName + '.pdf'));
  copy.setTrashed(true); // keep only the PDF unless an editable copy is needed
  return pdf;
}

function escapeRegex_(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
```

Test values that contain `$` and backslashes in your template: if a value
comes out wrong, escape it for the replacement too.

## 2. Repeating table rows (invoice items, nilai per mapel)

```js
function fillTable_(body, items) {
  const table = body.getTables()[0];   // or find by a marker text
  const templateRow = table.getRow(1); // row with {{item}}, {{qty}}, {{harga}}
  for (const item of items) {
    const row = table.appendTableRow(templateRow.copy());
    row.replaceText('\\{\\{item\\}\\}', item.nama);
    row.replaceText('\\{\\{qty\\}\\}', String(item.qty));
    row.replaceText('\\{\\{harga\\}\\}', rupiah_(item.harga));
  }
  table.removeRow(1);
}
```

## 3. Image placeholder (foto, logo, tanda tangan)

```js
function replaceWithImage_(body, placeholder, blob, widthPx) {
  const found = body.findText(escapeRegex_(placeholder));
  if (!found) return;
  const text = found.getElement().asText();
  const paragraph = text.getParent().asParagraph();
  text.setText('');
  const img = paragraph.insertInlineImage(0, blob);
  const ratio = img.getHeight() / img.getWidth();
  img.setWidth(widthPx).setHeight(Math.round(widthPx * ratio));
}
```

Get images from Drive (`DriveApp.getFileById(id).getBlob()`), not from
user-supplied URLs.

## 4. Slides template (certificates, cards)

```js
function generateSlidesPdf_(templateId, folder, fileName, fields) {
  const copy = DriveApp.getFileById(templateId).makeCopy(fileName, folder);
  const deck = SlidesApp.openById(copy.getId());
  for (const [key, value] of Object.entries(fields)) deck.replaceAllText('{{' + key + '}}', String(value ?? '')); // literal text
  deck.saveAndClose();
  const pdf = folder.createFile(copy.getAs(MimeType.PDF).setName(fileName + '.pdf'));
  copy.setTrashed(true);
  return pdf;
}
```

## 5. Indonesian formatting

```js
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

function tanggal_(date, tz = Session.getScriptTimeZone()) {
  const d = Number(Utilities.formatDate(date, tz, 'd'));
  const m = Number(Utilities.formatDate(date, tz, 'M'));
  return d + ' ' + BULAN[m - 1] + ' ' + Utilities.formatDate(date, tz, 'yyyy');
}

function rupiah_(n) {
  const v = Math.round(Number(n) || 0);
  return 'Rp ' + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (v < 0 ? ' (minus)' : '');
}
```

## 6. Bulk generation with checkpoint

```js
const BATCH_MS = 4.5 * 60 * 1000; // stop well before the execution limit

function generateAll() {
  const started = Date.now();
  const props = PropertiesService.getScriptProperties();
  const sheet = SpreadsheetApp.getActive().getSheetByName('Rapor');
  const values = sheet.getDataRange().getValues();
  const head = values[0], col = (name) => head.indexOf(name);
  let i = Number(props.getProperty('rapor_next') || 1);
  for (; i < values.length; i++) {
    if (Date.now() - started > BATCH_MS) break;
    const row = values[i];
    if (row[col('status')] === 'SELESAI') continue; // idempotent
    try {
      const pdf = generateDocPdf_(TEMPLATE_ID, FOLDER_ID, `Rapor-${row[col('nis')]}`, toFields_(head, row));
      sheet.getRange(i + 1, col('status') + 1, 1, 2).setValues([['SELESAI', pdf.getUrl()]]);
    } catch (e) {
      sheet.getRange(i + 1, col('status') + 1).setValue('GAGAL: ' + String(e.message).slice(0, 80));
    }
  }
  if (i < values.length) {
    props.setProperty('rapor_next', String(i));
    ScriptApp.newTrigger('generateAll').timeBased().after(60 * 1000).create();
  } else {
    props.deleteProperty('rapor_next');
    removeTriggers_('generateAll');
  }
}

function removeTriggers_(handler) {
  for (const t of ScriptApp.getProjectTriggers()) if (t.getHandlerFunction() === handler) ScriptApp.deleteTrigger(t);
}
```

Remove the old continuation trigger at the start of each run as well, so
triggers do not pile up, and use `LockService` if users can start the job.

## 7. Delivery

- Download: return `pdf.getUrl()` only to the authorized requester; share the
  file with that user's email if they cannot open it otherwise.
- Email: pass the blob as an attachment (see `apps-script-notifications`) and
  check remaining mail quota before bulk sends.
