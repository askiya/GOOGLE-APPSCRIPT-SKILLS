/**
 * Thermal Receipt Directive Renderer & ESC/POS Driver (58mm = 32 col, 80mm = 48 col)
 * Mendukung: Web Bluetooth (chunked BLE), RawBT Android (base64 intent),
 * dan ekspor teks WhatsApp dari 1 pipeline render yang sama.
 */

const ESC = 0x1b;
const GS = 0x1d;

function sanitizeAscii_(text) {
  return String(text || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7e]/g, ' ');
}

function formatRp_(num) {
  const n = Math.round(Number(num || 0));
  return 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function padLeftRight_(left, right, width) {
  const l = sanitizeAscii_(left);
  const r = sanitizeAscii_(right);
  const space = Math.max(1, width - l.length - r.length);
  if (l.length + r.length + 1 <= width) {
    return [l + ' '.repeat(space) + r];
  }
  const maxLeft = Math.max(8, width - r.length - 1);
  const lines = [];
  for (let i = 0; i < l.length; i += maxLeft) {
    lines.push(l.slice(i, i + maxLeft));
  }
  const last = lines.pop() || '';
  const gap = Math.max(1, width - last.length - r.length);
  lines.push(last + ' '.repeat(gap) + r);
  return lines;
}

/**
 * Render daftar baris direktif sederhana menjadi instruksi terstruktur.
 * @param {string} templateText
 * @param {Object} data
 * @param {number} [cols=32] - 32 untuk 58mm, 48 untuk 80mm
 */
function parseThermalTemplate(templateText, data, cols = 32) {
  const expanded = expandBlocks_(templateText, data);
  const ops = [];

  expanded.split(/\r?\n/).forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line || line.startsWith('//')) return;
    if (line === '[-]') { ops.push({ type: 'text', align: 'L', bold: false, text: '-'.repeat(cols) }); return; }
    if (line === '[=]') { ops.push({ type: 'text', align: 'L', bold: false, text: '='.repeat(cols) }); return; }
    if (line === '[FEED]') { ops.push({ type: 'feed' }); return; }
    if (line === '[CUT]') { ops.push({ type: 'cut' }); return; }

    let align = 'L';
    let bold = false;
    let dbl = false;
    let body = line;

    while (/^\[(C|L|R|B|2|LR|BOX)\]/.test(body)) {
      const tag = body.match(/^\[(C|L|R|B|2|LR|BOX)\]/)[1];
      body = body.slice(tag.length + 2);
      if (tag === 'C' || tag === 'L' || tag === 'R') align = tag;
      else if (tag === 'B' || tag === 'BOX') bold = true;
      else if (tag === '2') dbl = true;
      else if (tag === 'LR') {
        const parts = interpolate_(body, data).split('||');
        padLeftRight_(parts[0] || '', parts[1] || '', cols).forEach((t) => {
          ops.push({ type: 'text', align: 'L', bold, dbl: false, text: t });
        });
        return;
      }
    }

    ops.push({ type: 'text', align, bold, dbl, text: sanitizeAscii_(interpolate_(body, data)) });
  });

  return ops;
}

function expandBlocks_(tpl, data) {
  let out = String(tpl || '');
  out = out.replace(/\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, key, inner) => {
    const arr = Array.isArray(data[key]) ? data[key] : [];
    return arr.map((row) => interpolate_(inner, { ...data, ...row })).join('\n');
  });
  out = out.replace(/\{\{\?(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, key, inner) => (data[key] ? inner : ''));
  return out;
}

function interpolate_(str, ctx) {
  return String(str || '').replace(/\{\{([^}]+)\}\}/g, (_, expr) => {
    const parts = expr.split('|').map((s) => s.trim());
    let val = ctx[parts[0]];
    if (val === undefined || val === null) val = '';
    for (let i = 1; i < parts.length; i++) {
      if (parts[i] === 'rp') val = formatRp_(val);
      else if (parts[i] === 'kapital') val = String(val).toUpperCase();
      else if (parts[i] === 'kecil') val = String(val).toLowerCase();
      else if (parts[i] === 'kosong0' && Number(val) === 0) return '';
    }
    return String(val);
  });
}

/**
 * Konversi ops render menjadi Uint8Array byte ESC/POS siap kirim.
 */
function buildEscPosBytes(ops) {
  const bytes = [ESC, 0x40]; // Initialize printer
  const enc = new TextEncoder();

  ops.forEach((op) => {
    if (op.type === 'feed') { bytes.push(0x0a); return; }
    if (op.type === 'cut') { bytes.push(0x0a, 0x0a, GS, 0x56, 0x42, 0x00); return; }
    const alignCode = op.align === 'C' ? 1 : op.align === 'R' ? 2 : 0;
    bytes.push(ESC, 0x61, alignCode);
    bytes.push(ESC, 0x45, op.bold ? 1 : 0);
    bytes.push(GS, 0x21, op.dbl ? 0x11 : 0x00);
    enc.encode(op.text + '\n').forEach((b) => bytes.push(b));
  });

  bytes.push(ESC, 0x45, 0, GS, 0x21, 0, ESC, 0x61, 0);
  return new Uint8Array(bytes);
}

/**
 * Kirim ESC/POS via Web Bluetooth dengan chunking aman (maks 180 byte/chunk).
 */
async function printViaWebBluetooth(characteristic, escPosBytes, chunkSize = 180, delayMs = 30) {
  for (let i = 0; i < escPosBytes.length; i += chunkSize) {
    const chunk = escPosBytes.slice(i, i + chunkSize);
    if (characteristic.writeValueWithoutResponse) {
      await characteristic.writeValueWithoutResponse(chunk);
    } else {
      await characteristic.writeValue(chunk);
    }
    await new Promise((r) => setTimeout(r, delayMs));
  }
}

/**
 * Buka RawBT Android untuk printer Bluetooth klasik (SPP).
 */
function printViaRawBT(escPosBytes) {
  let binary = '';
  for (let i = 0; i < escPosBytes.length; i++) binary += String.fromCharCode(escPosBytes[i]);
  const b64 = btoa(binary);
  window.location.href = 'rawbt:base64,' + b64;
}

/**
 * Format hasil render yang sama menjadi teks WhatsApp monospace.
 */
function buildWhatsAppReceiptText(ops) {
  const lines = ops
    .filter((o) => o.type === 'text')
    .map((o) => o.text);
  return '```\n' + lines.join('\n') + '\n```';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { parseThermalTemplate, buildEscPosBytes, printViaWebBluetooth, printViaRawBT, buildWhatsAppReceiptText };
}
