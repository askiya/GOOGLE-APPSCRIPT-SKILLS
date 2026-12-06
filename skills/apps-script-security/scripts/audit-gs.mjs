#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const CODE_EXTENSIONS = new Set(['.gs', '.js']);
const IGNORED_DIRECTORIES = new Set(['.git', '.next', 'build', 'coverage', 'dist', 'node_modules']);
const SEVERITIES = ['P1', 'P2', 'P3'];

function lineAt(source, index) {
  return source.slice(0, Math.max(0, index)).split(/\r?\n/).length;
}

function redactSnippet(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .replace(/((?:api[_-]?key|service[_-]?key|server[_-]?key|client[_-]?secret|session[_-]?secret|proxy[_-]?secret|hmac[_-]?secret|fonnte[_-]?token|access[_-]?token|auth[_-]?token|private[_-]?key|password)\s*[:=]\s*)['"`][^'"`\r\n]+['"`]/gi, '$1"[REDACTED]"')
    .replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/gi, '[REDACTED_PRIVATE_KEY]')
    .trim()
    .slice(0, 160);
}

function addFinding(findings, source, file, index, id, severity, message, snippet = '') {
  findings.push({
    id,
    severity,
    file,
    line: lineAt(source, index),
    message,
    ...(snippet ? { evidence: redactSnippet(snippet) } : {}),
  });
}

function stripCommentsPreserveLines(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\r\n]/g, ' '))
    .replace(/(^|[^:\\])\/\/[^\r\n]*/g, (m, p1) => p1 + ' '.repeat(m.length - p1.length));
}

export function auditGsSource(source, file = '<memory.gs>') {
  const findings = [];
  const code = stripCommentsPreserveLines(source);

  // 1. P1: Hardcoded secrets / private keys / provider keys
  const secretAssignPattern = /\b(?:SUPABASE_SERVICE_KEY|FONNTE_TOKEN|MIDTRANS_SERVER_KEY|SESSION_SECRET|PROXY_SECRET|RECEIPT_HMAC_SECRET|QR_HMAC_SECRET|api[_-]?key|service[_-]?key|server[_-]?key|client[_-]?secret|access[_-]?token|auth[_-]?token|private[_-]?key|password)\b\s*[:=]\s*["'`]([^"'`\r\n]{8,})["'`]/gi;
  for (const match of code.matchAll(secretAssignPattern)) {
    const val = match[1];
    if (/^(?:example|sample|test|demo|replace|placeholder|ganti|tempel|isi|dummy|your[_-])/i.test(val)) continue;
    addFinding(findings, source, file, match.index, 'gs-hardcoded-secret', 'P1', 'Possible hardcoded secret or credential in .gs code; store secrets exclusively in Script Properties.');
  }

  for (const match of code.matchAll(/-----BEGIN [A-Z ]*PRIVATE KEY-----|AIza[0-9A-Za-z_-]{35}|sk_live_[0-9A-Za-z]{16,}|ghp_[0-9A-Za-z]{20,}/g)) {
    addFinding(findings, source, file, match.index, 'gs-hardcoded-secret', 'P1', 'Detected embedded private key or live provider token literal; remove immediately and rotate credential.');
  }

  // 2. P1: Public Google Drive sharing (ANYONE_WITH_LINK / ANYONE)
  for (const match of code.matchAll(/\.setSharing\s*\(\s*DriveApp\.Access\.(?:ANYONE_WITH_LINK|ANYONE)\b/g)) {
    addFinding(findings, source, file, match.index, 'gs-drive-anyone-sharing', 'P1', 'Public Drive sharing (ANYONE_WITH_LINK/ANYONE) detected; never expose sensitive documents (KTP, transfer proofs, reports) via public links.', match[0]);
  }

  // 3. P1: Dynamic code execution eval / new Function
  for (const match of code.matchAll(/\beval\s*\(|\bnew\s+Function\s*\(/g)) {
    addFinding(findings, source, file, match.index, 'gs-eval-usage', 'P1', 'Dynamic code execution (eval / new Function) introduces code-injection risk; replace with explicit dispatch or JSON parsing.', match[0]);
  }

  // 4. P1: Reflected XSS via HtmlService.createHtmlOutput with raw request parameter
  for (const match of code.matchAll(/HtmlService\.createHtmlOutput\s*\([^)]*(?:e\.parameter|e\.postData|params?\.)/g)) {
    addFinding(findings, source, file, match.index, 'gs-reflected-html-xss', 'P1', 'Untrusted request parameter concatenated into HtmlService.createHtmlOutput; escape HTML or use template printing <?= ... ?>.', match[0]);
  }

  // 5. P1: Assuming HTTP request headers exist on GAS doGet/doPost event object
  for (const match of code.matchAll(/\b(?:e|event|req)\.(?:headers|postData\.headers)\b/g)) {
    addFinding(findings, source, file, match.index, 'gs-http-header-assumption', 'P1', 'Google Apps Script doGet/doPost does not expose HTTP request headers (e.headers is undefined); pass tokens in JSON body or verify headers in an edge proxy.', match[0]);
  }

  // 6. P2: UrlFetchApp.fetch without muteHttpExceptions: true
  for (const match of code.matchAll(/UrlFetchApp\.fetch\s*\(/g)) {
    const windowSlice = code.slice(match.index, match.index + 600);
    if (!/muteHttpExceptions\s*:\s*true/i.test(windowSlice)) {
      addFinding(findings, source, file, match.index, 'gs-urlfetch-no-mute', 'P2', 'UrlFetchApp.fetch should set muteHttpExceptions: true and inspect response.getResponseCode() explicitly.', match[0]);
    }
  }

  // 7. P2: Sheets/HTTP calls inside loops (quota & timeout hazard)
  const loopPattern = /\b(?:for|while)\s*\([^)]*\)\s*\{([\s\S]{0,600}?)\}|\.forEach\s*\([^)]*=>?\s*\{([\s\S]{0,600}?)\}/g;
  for (const match of code.matchAll(loopPattern)) {
    const body = match[1] || match[2] || '';
    const badCall = body.match(/\.(?:setValue|getValue|appendRow)\s*\(|SpreadsheetApp\.openById\s*\(|UrlFetchApp\.fetch\s*\(/);
    if (badCall) {
      addFinding(findings, source, file, match.index, 'gs-service-call-in-loop', 'P2', `Service call (${badCall[0].replace(/\($/, '')}) detected inside a loop; batch reads/writes with getValues()/setValues() or UrlFetchApp.fetchAll().`, badCall[0]);
    }
  }

  // 8. P2: Non-constant-time comparison on secrets/tokens/signatures/PINs (either side of === / == / !== / !=)
  const secretIdent = '[a-zA-Z0-9_]*(?:secret|token|signature|hmac|pinHash|passHash|expectedSig)[a-zA-Z0-9_]*';
  const nonTrivialVal = '(?!null\\b|undefined\\b|[\'"`][\'"`]|0\\b|false\\b|true\\b)[a-zA-Z0-9_.()]+';
  const timingPattern = new RegExp(
    `\\b(?:${secretIdent}\\s*(?:===|==|!==|!=)\\s*${nonTrivialVal}|${nonTrivialVal}\\s*(?:===|==|!==|!=)\\s*${secretIdent})\\b`,
    'gi'
  );
  for (const match of code.matchAll(timingPattern)) {
    if (/\.length\b/.test(match[0])) continue;
    addFinding(findings, source, file, match.index, 'gs-timing-unsafe-compare', 'P2', 'Direct equality check on a secret/token/signature/hash; prefer a constant-time comparison helper.', match[0]);
  }

  return findings;
}

export function auditManifestSource(source, file = 'appsscript.json') {
  const findings = [];
  let manifest;
  try {
    manifest = JSON.parse(source);
  } catch (error) {
    addFinding(findings, source, file, 0, 'manifest-invalid-json', 'P1', `Invalid appsscript.json JSON: ${error.message}`);
    return findings;
  }

  if (manifest.runtimeVersion !== 'V8') {
    addFinding(findings, source, file, 0, 'manifest-legacy-runtime', 'P1', 'Set "runtimeVersion": "V8" in appsscript.json; legacy Rhino runtime is unsupported.');
  }

  const broadScopes = [
    { scope: 'https://www.googleapis.com/auth/drive', advice: 'Prefer https://www.googleapis.com/auth/drive.file when full Drive access is unnecessary.' },
    { scope: 'https://mail.google.com/', advice: 'Prefer narrower Gmail scopes (e.g., gmail.send) instead of full mailbox access.' },
  ];
  const scopes = Array.isArray(manifest.oauthScopes) ? manifest.oauthScopes : [];
  for (const entry of broadScopes) {
    if (scopes.includes(entry.scope)) {
      const idx = Math.max(0, source.indexOf(entry.scope));
      addFinding(findings, source, file, idx, 'manifest-overbroad-scope', 'P1', `Overly broad OAuth scope "${entry.scope}". ${entry.advice}`, entry.scope);
    }
  }

  if (manifest.webapp && manifest.webapp.executeAs === 'USER_DEPLOYING' &&
      ['ANYONE', 'ANYONE_ANONYMOUS'].includes(manifest.webapp.access)) {
    const idx = Math.max(0, source.indexOf(manifest.webapp.access));
    addFinding(findings, source, file, idx, 'manifest-webapp-public-check', 'P3', 'Public web app executes as owner (USER_DEPLOYING); confirm every protected action verifies server-side auth, RBAC, and proxy/webhook secrets.');
  }

  return findings;
}

function collectFiles(inputPath, files, errors) {
  let stat;
  try {
    stat = fs.lstatSync(inputPath);
  } catch (error) {
    errors.push(`${inputPath}: ${error.message}`);
    return;
  }

  if (stat.isSymbolicLink()) return;
  if (stat.isFile()) {
    const base = path.basename(inputPath).toLowerCase();
    const ext = path.extname(inputPath).toLowerCase();
    if (base === 'appsscript.json' || CODE_EXTENSIONS.has(ext)) files.add(path.resolve(inputPath));
    return;
  }
  if (!stat.isDirectory()) return;

  for (const entry of fs.readdirSync(inputPath, { withFileTypes: true })) {
    if (entry.isDirectory() && IGNORED_DIRECTORIES.has(entry.name)) continue;
    collectFiles(path.join(inputPath, entry.name), files, errors);
  }
}

function summarize(findings) {
  return Object.fromEntries(SEVERITIES.map(s => [s, findings.filter(item => item.severity === s).length]));
}

function printTextReport(findings, filesAudited) {
  const summary = summarize(findings);
  console.log(`Audited ${filesAudited} GAS file(s): ${summary.P1} P1, ${summary.P2} P2, ${summary.P3} P3.`);
  for (const f of findings) {
    const location = `${path.relative(process.cwd(), f.file) || f.file}:${f.line}`;
    console.log(`${f.severity} ${f.id} ${location} - ${f.message}`);
    if (f.evidence) console.log(`  ${f.evidence}`);
  }
}

export function runAudit(inputPaths) {
  const files = new Set();
  const errors = [];
  for (const inputPath of inputPaths) collectFiles(path.resolve(inputPath), files, errors);

  const findings = [];
  for (const file of [...files].sort()) {
    const source = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
    if (path.basename(file).toLowerCase() === 'appsscript.json') {
      findings.push(...auditManifestSource(source, file));
    } else {
      findings.push(...auditGsSource(source, file));
    }
  }

  findings.sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity) || a.file.localeCompare(b.file) || a.line - b.line);
  return { files: [...files], findings, errors, summary: summarize(findings) };
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const strict = args.includes('--strict');
  const inputs = args.filter(arg => !arg.startsWith('--'));

  if (!inputs.length) {
    console.error('Usage: node audit-gs.mjs <file-or-directory> [...] [--json] [--strict]');
    process.exitCode = 2;
    return;
  }

  const result = runAudit(inputs);
  if (json) console.log(JSON.stringify(result, null, 2));
  else {
    for (const error of result.errors) console.error(`ERROR ${error}`);
    printTextReport(result.findings, result.files.length);
  }

  if (result.errors.length) process.exitCode = 2;
  else if (strict && result.summary.P1 > 0) process.exitCode = 1;
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (invokedPath && fileURLToPath(import.meta.url) === invokedPath) main();
