// Menulis file 24 gaya dari design-references/gaya.json ke skill UI/UX.
//   node scripts/generate-gaya.mjs                         tulis file di repo ini
//   node scripts/generate-gaya.mjs --monorepo "<folder>"   tulis juga ke repo MONOREPO-SKILLS
//   node scripts/generate-gaya.mjs --check                 gagal bila file tidak sama dengan gaya.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lf = (s) => s.replace(/\r\n/g, '\n');
const data = JSON.parse(fs.readFileSync(path.join(root, 'design-references/gaya.json'), 'utf8'));
const styles = data.styles;

// Warna status dipakai bersama oleh semua gaya.
const STATUS = {
  terang: { success: '#116234', warning: '#85450a', danger: '#a91d1d' },
  gelap: { success: '#6fdc9a', warning: '#f7c25c', danger: '#ffa3a3' },
};

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

/** Setiap pasangan teks dan latar yang dipakai template harus minimal 4.5:1. */
export function contrastProblems(list = styles) {
  const out = [];
  for (const s of list) for (const mode of ['terang', 'gelap']) {
    const p = s[mode];
    const pairs = [['accentInk', p.accentInk, 'accent', p.accent]];
    for (const latar of ['bg', 'surface', 'surface2', 'tint']) {
      for (const teks of ['ink', 'muted', 'accent']) pairs.push([teks, p[teks], latar, p[latar]]);
      for (const [teks, warna] of Object.entries(STATUS[mode])) pairs.push([teks, warna, latar, p[latar]]);
    }
    for (const [a, x, b, y] of pairs) if (contrast(x, y) < 4.5) out.push(`${s.id} ${mode}: ${a} di atas ${b} = ${contrast(x, y).toFixed(2)}`);
  }
  return out;
}

const px = (n) => (n ? `${n}px` : '0px');
const colors = (p) => `--bg:${p.bg}; --surface:${p.surface}; --surface-2:${p.surface2}; --ink:${p.ink}; --ink-muted:${p.muted}; --border:${p.border}; --accent:${p.accent}; --accent-ink:${p.accentInk}; --tint:${p.tint};`;
const shape = (s) => `--radius:${px(s.radius)}; --radius-btn:${px(s.tombol)}; --shadow:${s.bayangan}; --heading-weight:${s.font.bobot}; --heading-spacing:${s.font.rapat};`;
const status = (m) => Object.entries(STATUS[m]).map(([k, v]) => `--${k}:${v};`).join(' ');
const fontUrl = (list) => `https://fonts.googleapis.com/css2?${[...new Set(list)].map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700${['Archivo', 'Libre Franklin'].includes(f) ? ';800' : ''}`).join('&')}&display=swap`;
const fonts = (s) => (s.font.judul === s.font.isi ? s.font.judul : `${s.font.judul} + ${s.font.isi}`);
const nextFont = (f) => f.replace(/ /g, '_');

const PAKAI = [
  ['Kasir, warung, toko', ['kasir-bersih', 'warung-hangat', 'etalase-toko']],
  ['SPP, kas, tabungan, laporan uang', ['tagihan-presisi', 'buku-kas-tenang', 'dompet-segar']],
  ['Absensi dan petugas lapangan', ['lapangan-tegas', 'jadwal-rapi', 'kasir-bersih']],
  ['Sekolah, LMS, kitab, panduan', ['buku-catatan', 'kitab-digital', 'majalah-redaksi']],
  ['TPQ, kuis, game edukasi', ['langit-ceria', 'buku-catatan', 'papan-tugas']],
  ['Klinik, konseling, kesehatan', ['klinik-tenang', 'jadwal-rapi', 'meja-layanan']],
  ['Booking, sewa, travel', ['pesan-kamar', 'jadwal-rapi', 'etalase-produk']],
  ['Stok, inventaris, data master', ['gudang-padat', 'tabel-warna', 'kasir-bersih']],
  ['Admin, tugas tim, HRM', ['panel-fokus', 'papan-tugas', 'tabel-warna']],
  ['CRM, pengaduan, layanan', ['meja-layanan', 'panel-fokus', 'tabel-warna']],
  ['Desa, dinas, yayasan, surat', ['lembaga-formal', 'gudang-padat', 'majalah-redaksi']],
  ['Landing page, portofolio, galeri', ['peluncuran-gelap', 'etalase-produk', 'galeri-susun']],
  ['Dashboard server, API, alat developer', ['monokrom-teknis', 'panel-fokus', 'kitab-digital']],
];
const nama = (id) => styles.find((s) => s.id === id).nama;
const used = new Set(PAKAI.flatMap(([, ids]) => ids));
for (const s of styles) if (!used.has(s.id)) throw new Error(`${s.id} belum masuk tabel pilihan`);

const CARA = `1. Kenali jenis aplikasi, pemakai, dan perangkatnya. Jangan tanya hal yang sudah jelas dari permintaan.
2. Tawarkan **2–3 gaya** dari tabel di bawah. Sebut nama, alasan, dan ciri khasnya dalam satu kalimat per gaya.
3. Tunggu pilihan. Kalau member bilang "terserah", pakai gaya pertama di barisnya dan sebutkan.
4. Salin token gaya itu apa adanya, lalu tulis \`DESIGN.md\` dengan format di bawah.
5. Bangun susunan dan ciri khasnya juga. Mengganti warna saja belum cukup.

Kalau member punya warna lembaga sendiri, ganti \`--accent\`, \`--accent-ink\`, dan \`--tint\` saja, lalu cek kontras teks minimal 4.5:1. Kalau member sudah punya desain, pertahankan desain itu.`;
const TABEL = ['| Aplikasi | Gaya yang ditawarkan |', '|---|---|', ...PAKAI.map(([a, ids]) => `| ${a} | ${ids.map(nama).join(', ')} |`)].join('\n');
const DETAIL = styles.map((s) => `### ${s.nama} (\`${s.id}\`)

- Untuk: ${s.untuk.join(', ')}. Karakter: ${s.karakter}. Mode bawaan: ${s.mode}.
- Susunan: ${s.susunan}
- Ciri khas: ${s.ciri}
- Hindari: ${s.hindari}.
- Font: ${fonts(s)}.`).join('\n\n');
const DESIGN_MD = `## Format DESIGN.md

\`\`\`markdown
# DESIGN.md: <nama aplikasi>

Gaya: <nama gaya> (<id>). Mode bawaan: <terang/gelap>.
Pemakai dan tugas utama: <siapa, melakukan apa, di perangkat apa>

## Warna
bg, surface, surface-2, ink, ink-muted, border, accent, accent-ink, tint (terang dan gelap)
## Huruf
judul, isi, bobot judul, ukuran (isi 16px, angka tabular)
## Bentuk
radius kartu, radius tombol, bayangan, jarak kelipatan 4px
## Susunan dan ciri khas
<disalin dari gaya, disesuaikan dengan layar aplikasi ini>
## Keadaan data
memuat, kosong, gagal, berhasil
## Hindari
<dari gaya> + logo, nama, foto, atau ilustrasi merek lain
\`\`\``;
const KREDIT = `## Sumber dan lisensi

Gaya ini adalah ringkasan dan adaptasi Santriverse dari analisis desain di [awesome-design-md](${data.upstream.repo}) (commit \`${data.upstream.commit}\`, lisensi MIT). Warna disesuaikan, font diganti Google Fonts, dan nama dibuat baru. Santriverse tidak berafiliasi dengan perusahaan yang disebut di daftar sumber.

Folder sumber: ${styles.map((s) => `${s.id} ← ${s.sumber}`).join('; ')}.

\`\`\`text
${lf(fs.readFileSync(path.join(root, 'design-references/LICENSE-awesome-design-md.txt'), 'utf8')).trim()}
\`\`\``;
const MCP = `## Tambahan: MCP getdesign (opsional)

Kalau tool \`search_designs\` dan \`get_design\` dari MCP \`getdesign\` tersedia, boleh dipakai untuk mencari arah lain. Perlakukan hasilnya sebagai referensi: ambil polanya, jangan tiru mereknya, dan jangan membagikan ulang file Pro. Tanpa MCP, 24 gaya ini sudah cukup. Jangan meminta member memasang atau membayar apa pun.`;
const NOTE = '<!-- Dibuat oleh scripts/generate-gaya.mjs dari design-references/gaya.json di repo GOOGLE-APPSCRIPT-SKILLS. Ubah di sana. -->';

const blocks = (dark) => styles.map((s) => `### ${s.nama} (\`${s.id}\`)

Font: ${fonts(s)}. Mode bawaan: ${s.mode}.

\`\`\`css
:root { ${colors(s.terang)}
  ${shape(s)}${dark === '.dark' ? '' : `
  --font:'${s.font.isi}', system-ui, sans-serif; --font-heading:'${s.font.judul}', system-ui, sans-serif;`} }
${dark} { ${colors(s.gelap)} }
\`\`\``).join('\n\n');

const pilih = `${NOTE}
# 24 gaya siap pakai: memilih

Dipakai saat member ingin tampilan yang bagus tetapi belum punya desain. Bisa dipakai tanpa internet dan tanpa MCP. Token CSS-nya ada di skill \`apps-script-ui-ux\` (\`references/gaya-css.md\`). Kalau skill itu tidak terpasang, pakai tabel warna di bawah.

## Cara pakai

${CARA}

## Pilih menurut aplikasi

${TABEL}

## Rincian gaya

${DETAIL}

## Warna (terang / gelap)

| Gaya | bg | surface | ink | ink-muted | border | accent | accent-ink | tint | Radius kartu / tombol |
|---|---|---|---|---|---|---|---|---|---|
${styles.map((s) => `| ${s.id} | ${['bg', 'surface', 'ink', 'muted', 'border', 'accent', 'accentInk', 'tint'].map((k) => `${s.terang[k]} / ${s.gelap[k]}`).join(' | ')} | ${px(s.radius)} / ${px(s.tombol)} |`).join('\n')}

${DESIGN_MD}

${MCP}

${KREDIT}
`;

const css = `${NOTE}
# 24 gaya siap pakai: CSS Apps Script

Semua pasangan teks dan latar di sini sudah dihitung minimal 4.5:1, terang dan gelap. Contoh tampilannya ada di \`templates/galeri-gaya.html\`: buka di browser untuk melihat dan memilih.

## Cara pakai

${CARA}

## Pasang di Index.html

1. Muat font gaya itu. Contoh untuk Kasir Bersih: \`<link href="${fontUrl(['Outfit', 'Plus Jakarta Sans'])}" rel="stylesheet">\`
2. Di \`templates/modern-app-shell.html\`, ganti isi \`:root\` dan \`[data-theme="dark"]\` dengan blok gaya, dan simpan warna status di bawah ini.
3. Untuk gaya dengan mode bawaan gelap, pakai \`<html data-theme="dark">\`.

\`\`\`css
:root { ${status('terang')} --sidebar-w:248px; }
[data-theme="dark"] { ${status('gelap')} }
h1, h2, h3 { font-family:var(--font-heading); font-weight:var(--heading-weight); letter-spacing:var(--heading-spacing); }
\`\`\`

\`--accent\` untuk tombol utama, tautan, dan fokus. \`--tint\` untuk bidang sorotan dengan teks \`--ink\`. Teks Arab selalu \`letter-spacing: 0\`.

## Pilih menurut aplikasi

${TABEL}

## Blok CSS

${blocks('[data-theme="dark"]')}

## Susunan dan ciri khas

${DETAIL}

${DESIGN_MD}

${KREDIT}
`;

const tailwind = `${NOTE}
# 24 gaya siap pakai: Tailwind v4 + shadcn/ui

Semua pasangan teks dan latar di sini sudah dihitung minimal 4.5:1, terang dan gelap. Contoh tampilannya ada di \`templates/galeri-gaya.html\`: buka di browser untuk melihat dan memilih.

## Cara pakai

${CARA}

## Pasang di globals.css

Urutannya: blok gaya yang dipilih, lalu jembatan ini. Jembatan mengisi variabel shadcn dari token gaya, jadi hapus nilai \`:root\` dan \`.dark\` bawaan shadcn supaya tidak menimpa.

\`\`\`css
@import "tailwindcss";
@import "tw-animate-css";
@custom-variant dark (&:is(.dark *));

/* tempel blok gaya di sini */

:root { ${status('terang')} }
.dark { ${status('gelap')} }
:root, .dark {
  --background: var(--bg); --foreground: var(--ink);
  --card: var(--surface); --card-foreground: var(--ink);
  --popover: var(--surface); --popover-foreground: var(--ink);
  --primary: var(--accent); --primary-foreground: var(--accent-ink);
  --secondary: var(--surface-2); --secondary-foreground: var(--ink);
  --muted: var(--surface-2); --muted-foreground: var(--ink-muted);
  --highlight: var(--tint); --destructive: var(--danger);
  --input: var(--border); --ring: var(--accent);
  --sidebar: var(--surface); --sidebar-foreground: var(--ink);
  --sidebar-primary: var(--accent); --sidebar-primary-foreground: var(--accent-ink);
  --sidebar-accent: var(--surface-2); --sidebar-accent-foreground: var(--ink);
  --sidebar-border: var(--border); --sidebar-ring: var(--accent);
  --chart-1: var(--accent); --chart-2: var(--success); --chart-3: var(--warning); --chart-4: var(--danger); --chart-5: var(--ink-muted);
}

@theme inline {
  --color-background: var(--background); --color-foreground: var(--foreground);
  --color-card: var(--card); --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover); --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary); --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary); --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted); --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--surface-2); --color-accent-foreground: var(--ink);
  --color-highlight: var(--highlight); --color-destructive: var(--destructive);
  --color-success: var(--success); --color-warning: var(--warning);
  --color-border: var(--border); --color-input: var(--input); --color-ring: var(--ring);
  --color-sidebar: var(--sidebar); --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary); --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent); --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border); --color-sidebar-ring: var(--sidebar-ring);
  --color-chart-1: var(--chart-1); --color-chart-2: var(--chart-2); --color-chart-3: var(--chart-3); --color-chart-4: var(--chart-4); --color-chart-5: var(--chart-5);
  --radius-sm: calc(var(--radius) * 0.5); --radius-md: calc(var(--radius) * 0.75); --radius-lg: var(--radius); --radius-xl: var(--radius);
  --font-sans: var(--font-body); --font-heading: var(--font-judul);
}

@layer base {
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground font-sans; }
  h1, h2, h3 { font-family: var(--font-judul); font-weight: var(--heading-weight); letter-spacing: var(--heading-spacing); }
}
\`\`\`

- \`bg-accent\` di shadcn berarti latar saat kursor lewat, jadi diisi \`surface-2\`. Warna aksi gaya ada di \`bg-primary\`.
- Ganti \`rounded-md\` pada komponen \`Button\` menjadi \`rounded-(--radius-btn)\`.
- Sorotan memakai \`bg-highlight text-foreground\`. Teks Arab selalu \`tracking-normal\`.
- Font lewat \`next/font/google\` (spasi menjadi garis bawah), dan kelas variabelnya dipasang di \`<html>\`. Contoh:

\`\`\`tsx
import { ${nextFont('Outfit')}, ${nextFont('Plus Jakarta Sans')} } from "next/font/google";
const judul = ${nextFont('Outfit')}({ subsets: ["latin"], variable: "--font-judul" });
const isi = ${nextFont('Plus Jakarta Sans')}({ subsets: ["latin"], variable: "--font-body" });
// <html lang="id" className={\`\${judul.variable} \${isi.variable}\`} suppressHydrationWarning>
\`\`\`

Poppins bukan font variabel, jadi tambahkan \`weight: ["400", "500", "600", "700"]\`. Untuk gaya dengan mode bawaan gelap, pakai \`defaultTheme="dark"\` di \`ThemeProvider\`.

## Pilih menurut aplikasi

${TABEL}

## Blok token

${blocks('.dark')}

## Susunan dan ciri khas

${DETAIL}

${DESIGN_MD}

${MCP}

${KREDIT}
`;

const scoped = styles.map((s) => `[data-gaya="${s.id}"]{${colors(s.terang)}${status('terang')}${shape(s)}--font:'${s.font.isi}',system-ui,sans-serif;--font-heading:'${s.font.judul}',system-ui,sans-serif}
[data-mode="gelap"] [data-gaya="${s.id}"],[data-mode="bawaan"] [data-gaya="${s.id}"][data-bawaan="gelap"]{${colors(s.gelap)}${status('gelap')}}`).join('\n');
const card = (s) => `<article class="gaya" data-gaya="${s.id}" data-bawaan="${s.mode}">
  <div class="layar">
    <div class="atas"><span>${s.untuk[0][0].toUpperCase() + s.untuk[0].slice(1)}</span><span class="label">Aktif</span></div>
    <div class="sorot"><small>${s.contoh[0]}</small><strong>${s.contoh[1]}</strong></div>
    <div class="baris"><span>${s.contoh[2]}</span><span class="lunas">${s.contoh[3]}</span></div>
    <div class="baris"><span>${s.contoh[4]}</span><span class="tunggu">${s.contoh[5]}</span></div>
    <div class="aksi"><span class="utama">${s.contoh[6]}</span><span>${s.contoh[7]}</span></div>
  </div>
  <div class="info"><h2>${s.nama}</h2><p>${s.untuk.join(', ')}</p><p class="ciri">${s.ciri.replace(/ [(](tint|latar ink)[^)]*[)]/, '')}</p>
  <button type="button" data-salin="${s.nama}">Pilih gaya ini</button></div>
</article>`;
const galeri = `<!doctype html>
${NOTE}
<html lang="id" data-mode="bawaan">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>24 gaya Santriverse</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fontUrl(styles.flatMap((s) => [s.font.judul, s.font.isi])).replace(/&/g, '&amp;')}">
<style>
*{box-sizing:border-box}
body{margin:0;background:#eef0f2;color:#1b1f24;font:16px/1.5 'Figtree',system-ui,sans-serif}
header,main{max-width:1320px;margin:auto;padding:24px 20px}
header h1{margin:0 0 4px;font-size:1.75rem}
header p{margin:0 0 16px;max-width:65ch;color:#4b5460}
.mode{display:flex;flex-wrap:wrap;gap:8px}
button{min-height:44px;padding:0 16px;border:1px solid #a9b1bb;border-radius:8px;background:#fff;color:#1b1f24;font:inherit;font-weight:600;cursor:pointer}
button[aria-pressed="true"]{background:#1b1f24;border-color:#1b1f24;color:#fff}
button:focus-visible{outline:3px solid #1559d6;outline-offset:2px}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:28px 20px;padding-top:0}
.gaya{display:flex;flex-direction:column;gap:12px}
.layar{padding:18px;border:1px solid var(--border);border-radius:12px;background:var(--bg);color:var(--ink);font-family:var(--font)}
.atas,.baris{display:flex;justify-content:space-between;align-items:center;gap:12px}
.atas{font-family:var(--font-heading);font-size:1.25rem;font-weight:var(--heading-weight);letter-spacing:var(--heading-spacing)}
.label{padding:3px 10px;border-radius:var(--radius-btn);background:var(--surface-2);color:var(--ink-muted);font:500 .8rem/1.4 var(--font);letter-spacing:0}
.sorot{margin:14px 0 8px;padding:14px 16px;border-radius:var(--radius);background:var(--tint)}
.sorot small{display:block;color:var(--ink-muted);font-size:.85rem}
.sorot strong{font-family:var(--font-heading);font-size:1.65rem;line-height:1.25;font-weight:var(--heading-weight);letter-spacing:var(--heading-spacing);font-variant-numeric:tabular-nums}
.baris{margin-top:6px;padding:10px 14px;border:1px solid var(--border);border-radius:min(var(--radius),12px);background:var(--surface);box-shadow:var(--shadow);font-size:.95rem}
.lunas{color:var(--success);font-weight:600}.tunggu{color:var(--warning);font-weight:600}
.aksi{display:flex;gap:8px;margin-top:14px}
.aksi span{flex:1;padding:10px;border:1px solid var(--border);border-radius:var(--radius-btn);background:var(--surface);text-align:center;font-weight:600}
.aksi .utama{border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}
.info h2{margin:0;font-size:1.1rem}.info p{margin:2px 0;color:#4b5460;font-size:.95rem}.info .ciri{margin-bottom:10px;color:#1b1f24}
${scoped}
</style>
</head>
<body>
<header>
<h1>24 gaya Santriverse</h1>
<p id="pesan" role="status">Klik "Pilih gaya ini", lalu tempel kalimatnya ke chat AI.</p>
<div class="mode" role="group" aria-label="Mode tampilan">
<button type="button" data-atur="bawaan" aria-pressed="true">Bawaan</button>
<button type="button" data-atur="terang" aria-pressed="false">Terang</button>
<button type="button" data-atur="gelap" aria-pressed="false">Gelap</button>
</div>
</header>
<main>
${styles.map(card).join('\n')}
</main>
<script>
var pesan = document.getElementById('pesan');
document.addEventListener('click', function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.atur) {
    document.documentElement.dataset.mode = b.dataset.atur;
    document.querySelectorAll('[data-atur]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    return;
  }
  var kalimat = 'Pakai gaya ' + b.dataset.salin + ' untuk aplikasi saya.';
  var selesai = function (ok) {
    pesan.textContent = ok ? 'Tersalin: "' + kalimat + '" Tempel ke chat AI.' : 'Tulis ini ke chat AI: "' + kalimat + '"';
    b.textContent = ok ? 'Tersalin' : kalimat;
    setTimeout(function () { b.textContent = 'Pilih gaya ini'; }, ok ? 2000 : 8000);
  };
  if (!navigator.clipboard) return selesai(false);
  navigator.clipboard.writeText(kalimat).then(function () { selesai(true); }, function () { selesai(false); });
});
</script>
</body>
</html>
`;

const problems = contrastProblems();
if (problems.length) {
  console.error(`Kontras di bawah 4.5:1:\n${problems.join('\n')}`);
  process.exit(1);
}

const files = [
  [root, 'skills/apps-script-design-research/references/gaya-siap-pakai.md', pilih],
  [root, 'skills/apps-script-ui-ux/references/gaya-css.md', css],
  [root, 'skills/apps-script-ui-ux/templates/galeri-gaya.html', galeri],
];
const at = process.argv.indexOf('--monorepo');
if (at > 0) {
  const mono = path.resolve(process.argv[at + 1] || '');
  if (!fs.existsSync(path.join(mono, 'skills/santriverse-ui-ux/SKILL.md'))) throw new Error(`Bukan repo MONOREPO-SKILLS: ${mono}`);
  files.push([mono, 'skills/santriverse-ui-ux/references/gaya-tailwind.md', tailwind], [mono, 'skills/santriverse-ui-ux/templates/galeri-gaya.html', galeri]);
}

const check = process.argv.includes('--check');
let stale = 0;
for (const [base, rel, text] of files) {
  const file = path.join(base, rel);
  if (check) {
    if (!fs.existsSync(file) || lf(fs.readFileSync(file, 'utf8')) !== text) { stale++; console.error(`Tidak sama dengan gaya.json: ${rel}`); }
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
    console.log(`${rel} (${(text.length / 1024).toFixed(0)} KB)`);
  }
}
if (stale) { console.error('Jalankan: npm run generate:gaya'); process.exit(1); }
if (check) console.log(`${styles.length} gaya cocok dengan gaya.json, kontras minimal 4.5:1.`);
