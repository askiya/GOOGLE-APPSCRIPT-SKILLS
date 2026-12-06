# Implementing skills in an Apps Script project

## Recommended Santriverse 7-phase loop

1. **Start with `apps-script-builder`** (Phase 0): confirm whether the project is pure Apps Script (`HtmlService` + Sheets), **Apps Script Hybrid Stack** (Combo 1–6 Frontend + Backend + Database/Storage), or Monorepo.
2. **Phase 1 — PRD (`apps-script-prd`):** write a one-page `PRD.md` with roles, MVP scope, sheet/table inventory, and platform-fit warnings.
3. **Phase 2 — UI/UX (`hub_referensi`, `apps-script-design-research`, `apps-script-ui-ux`, `apps-script-motion`):** choose from the 13 curated patterns or extract a tokenized `DESIGN.md` from screenshots, apply Anti-AI-Slop presets, and set the motion level (Tenang vs Ekspresif).
4. **Phase 3 — Architecture (`apps-script-architect`, `apps-script-sheets-data-layer`, and `apps-script-hybrid-stack` when decoupled/scaled):** lock boundaries, execution identity, OAuth scopes, quotas, and task breakdown.
5. **Phase 4 — Build per task (`apps-script-web-app` + needed feature skills):** pick only the narrow skills required (`payments-billing`, `thermal-printing`, `qr-barcode-attendance`, `file-uploads-drive`, `data-migration-backup`, `crm-broadcast`, `analytics-reporting`, `auth`, `documents`, `notifications`, `automation`, `integrations`, `ai-integration`, `pwa`, `saas`).
6. **Phase 5 — Security (`apps-script-security`):** audit auth/authz, OAuth scopes, Class A–D Script Properties (R1–R13), XSS, and formula injection.
7. **Phase 6 — Performance & Tests (`apps-script-performance`, `apps-script-testing`):** measure before/after latency, apply Scale Turbo / Instant UX patterns when needed, run unit tests and static HTML audit.
8. **Phase 7 — Deploy (`apps-script-clasp-deployment`):** review `appsscript.json`, deploy a test version, smoke-test representative roles, then promote deliberately with explicit user approval.

When using a third-party UI repository, record an adopt/adapt/reference/reject decision before implementation. Do not copy framework components, media, agent configuration, or secrets merely because the source is publicly accessible.

## Example sequence

```text
$apps-script-builder Mulai proyek aplikasi SPP & absensi QR untuk pesantren 400 santri.
$apps-script-prd Susun PRD 1 halaman dengan peran admin, bendahara, ustadz, dan wali.
$apps-script-design-research Pilih pola tagihan & absensi QR lalu susun DESIGN.md bertoken.
$apps-script-hybrid-stack Pilih Combo 2 (Cloudflare Pages + GAS REST API + Supabase RLS) dan panduan setupnya.
$apps-script-payments-billing Bangun modul tagihan multi-bulan, GrupBayar, dan kwitansi jsPDF ber-QR HMAC.
$apps-script-qr-barcode-attendance Bangun scanner kamera QR + geofencing GPS di server.
$apps-script-file-uploads-drive Pasang kompresi foto bukti transfer <200KB dan penyimpanan privat Drive.
$apps-script-ui-ux Terapkan preset tema Pesantren, modern-app-shell, dan audit UI anti-slop.
$apps-script-security Audit Class A-D Script Properties (R1-R13), RLS, dan otorisasi server.
$apps-script-performance & $apps-script-testing Ukur latensi, jalankan unit test, dan smoke test.
$apps-script-clasp-deployment Siapkan release checklist dan deploy aman.
```

Before the final UI and security review, run both dependency-free static auditors and verify their candidate findings:

```bash
node skills/apps-script-ui-ux/scripts/audit-html.mjs path/to/Index.html --strict
node skills/apps-script-security/scripts/audit-gs.mjs path/to/src --strict
```

## Review gates

- **Functional:** acceptance criteria and all 4 async UI states (loading, empty, error, success) are covered.
- **Data:** schema, stable IDs, timestamps (`Asia/Jakarta`), concurrency locks, backups, and migrations are explicit.
- **Security:** authentication, authorization, RLS/Rules, and Class A–D Script Properties are enforced server-side.
- **Performance:** service calls are batched, caching is bounded (`CacheX`/SWR), and work fits execution limits.
- **Operations:** logs are useful without leaking secrets; retries and webhooks are idempotent.
- **Release:** scopes, execution identity, and deployment version match the intended audience.
