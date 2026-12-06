import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { auditGsSource, auditManifestSource } from './audit-gs.mjs';

test('detects high-value Apps Script backend security and quota anti-patterns', () => {
  const badGs = `
    const FONNTE_TOKEN = "real-live-token-987654321";
    function doPost(e) {
      const hdr = e.headers['x-callback-token'];
      if (hdr === expectedSig) {
        eval(e.parameter.expr);
      }
      DriveApp.getFileById('abc').setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      for (let i = 0; i < 10; i++) {
        sheet.appendRow([i]);
      }
      UrlFetchApp.fetch('https://api.example.com/hook', { method: 'post' });
      return HtmlService.createHtmlOutput('<h1>' + e.parameter.name + '</h1>');
    }
  `;

  const findings = auditGsSource(badGs, 'BadKode.gs');
  const ids = new Set(findings.map(item => item.id));
  for (const expected of [
    'gs-hardcoded-secret',
    'gs-http-header-assumption',
    'gs-timing-unsafe-compare',
    'gs-eval-usage',
    'gs-drive-anyone-sharing',
    'gs-service-call-in-loop',
    'gs-urlfetch-no-mute',
    'gs-reflected-html-xss',
  ]) {
    assert.ok(ids.has(expected), `expected ${expected}`);
  }

  // Secret literal must never be echoed in evidence
  const secretFinding = findings.find(item => item.id === 'gs-hardcoded-secret');
  assert.ok(secretFinding);
  assert.equal('evidence' in secretFinding, false);
});

test('audits appsscript.json for legacy runtime, broad OAuth scopes, and public owner execution', () => {
  const badManifest = JSON.stringify({
    timeZone: 'Asia/Jakarta',
    runtimeVersion: 'DEPRECATED_ES5',
    oauthScopes: [
      'https://www.googleapis.com/auth/drive',
      'https://mail.google.com/',
    ],
    webapp: {
      executeAs: 'USER_DEPLOYING',
      access: 'ANYONE_ANONYMOUS',
    },
  }, null, 2);

  const ids = new Set(auditManifestSource(badManifest, 'appsscript.json').map(item => item.id));
  assert.ok(ids.has('manifest-legacy-runtime'));
  assert.ok(ids.has('manifest-overbroad-scope'));
  assert.ok(ids.has('manifest-webapp-public-check'));
});

test('accepts a clean V8 manifest with narrow scopes', () => {
  const goodManifest = JSON.stringify({
    timeZone: 'Asia/Jakarta',
    runtimeVersion: 'V8',
    oauthScopes: [
      'https://www.googleapis.com/auth/spreadsheets.currentonly',
      'https://www.googleapis.com/auth/drive.file',
    ],
  });
  const findings = auditManifestSource(goodManifest, 'appsscript.json');
  assert.equal(findings.length, 0);
});

test('gas-rest-router.js starter template passes strict backend audit with zero P1 and P2 findings', () => {
  const dir = path.dirname(fileURLToPath(import.meta.url));
  const routerPath = path.resolve(dir, '..', '..', 'apps-script-hybrid-stack', 'templates', 'gas-rest-router.js');
  const source = fs.readFileSync(routerPath, 'utf8');
  const findings = auditGsSource(source, routerPath);
  assert.equal(findings.filter(item => item.severity === 'P1').length, 0);
  assert.equal(findings.filter(item => item.severity === 'P2').length, 0);
});
