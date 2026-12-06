import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { auditSource } from './audit-html.mjs';

test('reports high-value Apps Script HTML problems', () => {
  const source = `
    <html>
      <head><style>.card { animation: pulse 1s infinite; } button:focus { outline: none; }</style></head>
      <body>
        <h1>Dashboard</h1><h3>Results</h3>
        <img src="chart.png">
        <input id="query" placeholder="Search">
        <div onclick="save()">Save</div>
        <button><svg></svg></button>
        <script>
          results.innerHTML = response.html;
          google.script.run.saveForm({ apiKey: "live-secret-value" });
        </script>
      </body>
    </html>`;

  const ids = new Set(auditSource(source, 'bad.html').map(item => item.id));
  for (const expected of [
    'html-lang',
    'viewport',
    'image-alt',
    'control-name',
    'noninteractive-click',
    'button-name',
    'outline-suppressed',
    'reduced-motion',
    'html-injection-sink',
    'script-run-success',
    'script-run-failure',
    'heading-skip',
    'client-secret',
  ]) {
    assert.ok(ids.has(expected), `expected ${expected}`);
  }
});

test('accepts a representative accessible async surface', () => {
  const source = `
    <!doctype html>
    <html lang="id">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          .status { transition: opacity 180ms ease-out; }
          button:focus-visible { outline: 3px solid currentColor; }
          @media (prefers-reduced-motion: reduce) { .status { transition-duration: 1ms; } }
        </style>
      </head>
      <body>
        <main>
          <h1>Persetujuan</h1>
          <label for="request">Permintaan</label>
          <input id="request">
          <button type="button" onclick="saveRequest()">Simpan</button>
          <p class="status" role="status"></p>
        </main>
        <script>
          function saveRequest() {
            google.script.run
              .withSuccessHandler(showSuccess)
              .withFailureHandler(showFailure)
              .saveRequest();
          }
        </script>
      </body>
    </html>`;

  const findings = auditSource(source, 'good.html');
  assert.equal(findings.filter(item => item.severity === 'P1').length, 0);
  assert.equal(findings.filter(item => item.severity === 'P2').length, 0);
});

test('redacts possible credentials from evidence', () => {
  const source = '<script>const accessToken = "actual-sensitive-value";</script>';
  const finding = auditSource(source, 'secret.html').find(item => item.id === 'client-secret');
  assert.ok(finding);
  assert.equal('evidence' in finding, false);
});

test('does not treat data attributes as accessible names', () => {
  const source = '<label><input></label><input data-aria-label="not-an-accessible-name">';
  const findings = auditSource(source, 'attributes.html').filter(item => item.id === 'control-name');
  assert.equal(findings.length, 1);
});

test('detects UI/UX anti-slop and mobile layout smells', () => {
  const source = `
    <!doctype html>
    <html lang="id">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>.bottom-nav { position: fixed; bottom: 0; left: 0; right: 0; }</style>
      </head>
      <body>
        <main>
          <div>MOCKED PREVIEW</div>
          <nav class="bottom-nav"><button type="button">📊 Dashboard</button></nav>
          <table><tr><td>A</td></tr></table>
          <img src="a.webp" alt="A"><img src="b.webp" alt="B"><img src="c.webp" alt="C">
        </main>
      </body>
    </html>`;
  const ids = new Set(auditSource(source, 'slop.html').map(item => item.id));
  for (const expected of ['ui-mock-leak', 'ui-emoji-icon', 'ui-mobile-safe-area', 'ui-table-overflow', 'ui-image-lazy']) {
    assert.ok(ids.has(expected), `expected ${expected}`);
  }
});

test('modern-app-shell.html template passes strict audit with zero P1 and P2 findings', () => {
  const dir = path.dirname(fileURLToPath(import.meta.url));
  const shellPath = path.resolve(dir, '..', 'templates', 'modern-app-shell.html');
  const source = fs.readFileSync(shellPath, 'utf8');
  const findings = auditSource(source, shellPath);
  assert.equal(findings.filter(item => item.severity === 'P1').length, 0);
  assert.equal(findings.filter(item => item.severity === 'P2').length, 0);
});

test('detects transition-all, hype copy, pure black dark bg, and unsafe Arabic letter-spacing', () => {
  const source = `
    <!doctype html>
    <html lang="id">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { background: #000000; letter-spacing: 0.05em; }
          .card { transition: all 200ms ease; }
          @media (prefers-reduced-motion: reduce) { .card { transition-duration: 1ms; } }
        </style>
      </head>
      <body>
        <main>
          <h1>Welcome back, Ustadz!!</h1>
          <span>New ✨</span>
          <p>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        </main>
      </body>
    </html>`;
  const ids = new Set(auditSource(source, 'extra-slop.html').map(item => item.id));
  for (const expected of ['ui-transition-all', 'ui-hype-copy', 'ui-pure-black-dark', 'ui-arabic-letter-spacing']) {
    assert.ok(ids.has(expected), `expected ${expected}`);
  }
});

test('accepts properly isolated Arabic RTL text with letter-spacing: 0', () => {
  const source = `
    <!doctype html>
    <html lang="id">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          .title { letter-spacing: -0.02em; }
          .arabic { letter-spacing: 0 !important; direction: rtl; }
        </style>
      </head>
      <body>
        <main>
          <h1 class="title">Mutabaah Tahfidz</h1>
          <blockquote lang="ar" dir="rtl" class="arabic">عَمَّ يَتَسَاءَلُونَ</blockquote>
        </main>
      </body>
    </html>`;
  const findings = auditSource(source, 'arabic-ok.html');
  assert.equal(findings.filter(item => item.id === 'ui-arabic-letter-spacing').length, 0);
});
