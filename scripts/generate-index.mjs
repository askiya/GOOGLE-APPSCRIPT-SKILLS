#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..');
const skillsRoot = path.join(root, 'skills');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const CATEGORY_MAP = {
  'apps-script-builder': 'workflow',
  'apps-script-prd': 'workflow',
  'apps-script-architect': 'architecture',
  'apps-script-hybrid-stack': 'architecture',
  'apps-script-saas': 'architecture',
  'apps-script-web-app': 'core',
  'apps-script-sheets-data-layer': 'core',
  'apps-script-auth': 'core',
  'apps-script-automation': 'core',
  'apps-script-integrations': 'core',
  'apps-script-ai-integration': 'core',
  'apps-script-design-research': 'ui-ux',
  'apps-script-ui-ux': 'ui-ux',
  'apps-script-motion': 'ui-ux',
  'apps-script-pwa': 'ui-ux',
  'apps-script-payments-billing': 'domain',
  'apps-script-thermal-printing': 'domain',
  'apps-script-qr-barcode-attendance': 'domain',
  'apps-script-file-uploads-drive': 'domain',
  'apps-script-documents': 'domain',
  'apps-script-notifications': 'domain',
  'apps-script-crm-broadcast': 'domain',
  'apps-script-analytics-reporting': 'domain',
  'apps-script-data-migration-backup': 'operations',
  'apps-script-security': 'quality',
  'apps-script-security-reliability': 'quality',
  'apps-script-performance': 'quality',
  'apps-script-testing': 'quality',
  'apps-script-debugging-migration': 'operations',
  'apps-script-clasp-deployment': 'operations',
};

const BUNDLES = {
  starter: {
    title: 'Starter Core',
    description: '6 skill inti untuk memulai aplikasi Apps Script dari PRD hingga deploy aman.',
    skills: [
      'apps-script-builder',
      'apps-script-prd',
      'apps-script-architect',
      'apps-script-web-app',
      'apps-script-sheets-data-layer',
      'apps-script-clasp-deployment',
    ],
  },
  'pesantren-sekolah': {
    title: 'Pesantren & Sekolah',
    description: '9 skill untuk sistem SPP/tagihan, absensi QR/GPS, rapor/surat PDF, CRM WA wali, upload Drive privat, dan UI/UX Arab/RTL.',
    skills: [
      'apps-script-builder',
      'apps-script-prd',
      'apps-script-ui-ux',
      'apps-script-auth',
      'apps-script-payments-billing',
      'apps-script-qr-barcode-attendance',
      'apps-script-file-uploads-drive',
      'apps-script-documents',
      'apps-script-crm-broadcast',
    ],
  },
  'kasir-umkm': {
    title: 'Kasir & UMKM',
    description: '8 skill untuk POS toko/kantin, cetak struk thermal 58/80mm, grafik laporan omzet, dan upload foto produk.',
    skills: [
      'apps-script-builder',
      'apps-script-prd',
      'apps-script-ui-ux',
      'apps-script-web-app',
      'apps-script-sheets-data-layer',
      'apps-script-thermal-printing',
      'apps-script-analytics-reporting',
      'apps-script-file-uploads-drive',
    ],
  },
  'hybrid-scale': {
    title: 'Hybrid Stack & Scale',
    description: '7 skill untuk arsitektur 3 lapis (Cloudflare/GitHub Pages/Next.js + GAS + Supabase/Firebase/Turso/Neon), PWA, Scale Turbo, dan migrasi/backup.',
    skills: [
      'apps-script-builder',
      'apps-script-hybrid-stack',
      'apps-script-web-app',
      'apps-script-pwa',
      'apps-script-performance',
      'apps-script-security',
      'apps-script-data-migration-backup',
    ],
  },
  'ui-craft': {
    title: 'UI/UX Craft & Motion',
    description: '4 skill khusus riset visual/DESIGN.md, UI anti-slop + preset Indonesia + Arab/RTL, animasi Motion/GSAP, dan PWA.',
    skills: [
      'apps-script-design-research',
      'apps-script-ui-ux',
      'apps-script-motion',
      'apps-script-pwa',
    ],
  },
  'audit-ops': {
    title: 'Security Audit & Ops',
    description: '6 skill untuk audit security adversarial (audit-gs.mjs), keamanan & keandalan saat ramai (lock, cache, retry, idempotency), optimasi performa, testing TDD, systematic debugging, dan deployment clasp.',
    skills: [
      'apps-script-security',
      'apps-script-security-reliability',
      'apps-script-performance',
      'apps-script-testing',
      'apps-script-debugging-migration',
      'apps-script-clasp-deployment',
    ],
  },
};

function readFrontmatter(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const data = {};
  if (!m) return data;
  for (const line of m[1].split(/\r?\n/)) {
    const f = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!f) continue;
    let val = f[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    data[f[1]] = val;
  }
  return data;
}

function listRelFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listRelFiles(full));
    else out.push(path.relative(root, full).split(path.sep).join('/'));
  }
  return out.sort();
}

const skillDirs = fs.readdirSync(skillsRoot, { withFileTypes: true })
  .filter(d => d.isDirectory() && !d.name.startsWith('.'))
  .map(d => d.name)
  .sort();

const skills = skillDirs.map((id) => {
  const dir = path.join(skillsRoot, id);
  const fm = readFrontmatter(path.join(dir, 'SKILL.md'));
  const memberOfBundles = Object.entries(BUNDLES)
    .filter(([, b]) => b.skills.includes(id))
    .map(([key]) => key);

  return {
    id,
    name: fm.name || id,
    category: CATEGORY_MAP[id] || 'general',
    description: fm.description || '',
    path: `skills/${id}`,
    entrypoint: `skills/${id}/SKILL.md`,
    bundles: memberOfBundles,
    references: listRelFiles(path.join(dir, 'references')),
    templates: listRelFiles(path.join(dir, 'templates')),
    scripts: listRelFiles(path.join(dir, 'scripts')),
  };
});

const indexPayload = {
  schemaVersion: 1,
  name: pkg.name,
  version: pkg.version,
  repository: 'https://github.com/askiya/GOOGLE-APPSCRIPT-SKILLS',
  spec: 'https://agentskills.io',
  skillCount: skills.length,
  bundles: BUNDLES,
  skills,
};

fs.writeFileSync(path.join(root, 'index.json'), JSON.stringify(indexPayload, null, 2) + '\n', 'utf8');
console.log(`Generated index.json with ${skills.length} skills and ${Object.keys(BUNDLES).length} bundles.`);
