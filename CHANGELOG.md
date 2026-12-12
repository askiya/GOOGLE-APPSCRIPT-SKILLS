# Changelog

All notable changes follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and semantic versioning.

## [Unreleased]

### Added

- `apps-script-security-reliability`: 44 production security and reliability topics (rate limiting, caching, timeouts, exponential backoff, idempotency, race conditions and deadlocks, N+1 calls, queues, JWT, CORS, SSL/TLS, DDoS, injection, payload validation, CI/CD, monitoring, and more) mapped to Apps Script equivalents, with the server-only topics marked as not applicable. Added to the `audit-ops` bundle.
- 24 ready-to-use styles for `apps-script-ui-ux` and `apps-script-design-research`: chooser by app type, light and dark CSS tokens with every text pair at 4.5:1 or higher, layout and signature detail, a `DESIGN.md` format, and a preview page (`templates/galeri-gaya.html`). Generated from `design-references/gaya.json` with `npm run generate:gaya`.
- `modern-app-shell.html` reads shape, shadow, and heading tokens, so a pasted style changes more than color.

### Fixed

- `apps-script-security` and `apps-script-file-uploads-drive` descriptions now pass the Agent Skills validator (a stray colon broke the YAML, and `<img>` is not allowed), so Claude accepts them.

### Planned

- More Google Workspace add-on examples.
- Additional trigger and quota evaluation cases.

## [1.4.0] - 2026-12-06

### Added

- **Hybrid Stack 3-Layer Playbooks (`apps-script-hybrid-stack`):** 6 ready-to-use `$0` free-tier combinations (Frontend + Backend + Database/Storage) with beginner-friendly Indonesian step-by-step setup guides (`panduan-kombinasi-frontend-backend-db.md`, `panduan-combo-1` through `panduan-combo-5-6`), plus `templates/gas-rest-router.js` and `templates/frontend-gas-client.js`.
- **7 new modular production skills (catalog expanded to 29 skills):**
  - `apps-script-payments-billing` — monthly/one-off billing, `GrupBayar` multi-bill verification, scholarships, browser `jsPDF` HMAC QR receipts, H-3/H-0 reminders, and Indonesian payment gateways (Midtrans, Xendit, Duitku, Tripay, QRIS).
  - `apps-script-thermal-printing` — 58mm/80mm thermal receipt & shipping label printing via Web Bluetooth ESC/POS, RawBT Android, `@page` print dialog, Owner directive template editor, Code128 barcode, and HMAC QR verification.
  - `apps-script-qr-barcode-attendance` — mobile camera QR/barcode scanning, anti-fraud GPS geofenced dynamic-QR attendance, offline sync queue, bulk QR ID cards, and public HMAC verification.
  - `apps-script-file-uploads-drive` — browser Canvas photo compression (<200KB), server magic-byte validation, private structured Drive storage, broken Drive `<img>` URL fixes, and Cloudflare R2 public media offloading.
  - `apps-script-data-migration-backup` — non-destructive Spreadsheet migration (header-based upsert, dry-run, delta-sync), scheduled Drive backups + restore drills, and formula-injection-safe Excel/CSV import-export.
  - `apps-script-crm-broadcast` — multi-source CRM contact book, 3-point Indonesian phone normalization (`08`/`62`), Fonnte `/validate`, anti-ban batched WhatsApp/Email blasts with Lease Cache, and Opt-Out compliance.
  - `apps-script-analytics-reporting` — fast KPI dashboards with pre-computed summary sheets (`Rekap_Harian`), responsive Chart.js/ECharts, `Asia/Jakarta` date filters, and SheetJS `.xlsx` / print-ready PDF exports.
- **UI/UX Pro & Anti-AI-Slop upgrades:**
  - `apps-script-ui-ux`: `references/anti-slop-and-domain-presets.md` (Quiet Chrome + 1 Bright Element, 5-Line Direction, Heavy/Light/No Slop modes, 9-Pass Craft order, Hard/Purpose/Delivery Gates `PASS/FAIL`, 8 Indonesian domain color/font presets), `references/arabic-rtl-pesantren.md` (Arabic/RTL typography, `<bdi>`, mandatory `letter-spacing: 0`, logical CSS properties), and `templates/modern-app-shell.html` (responsive sidebar + safe-area mobile bottom-nav + table-to-card).
  - `skills/apps-script-ui-ux/scripts/audit-html.mjs`: 9 new static checks (`ui-mock-leak`, `ui-emoji-icon`, `ui-mobile-safe-area`, `ui-table-overflow`, `ui-image-lazy`, `ui-transition-all`, `ui-hype-copy`, `ui-pure-black-dark`, `ui-arabic-letter-spacing`) with 8 passing unit tests.
  - `apps-script-design-research`: `references/screenshot-to-design-md.md` (9-step Visual DNA extraction from screenshots/Pinterest to tokenized `DESIGN.md`) and `references/design-system-master-and-dials.md` (Persistent `design-system/MASTER.md` + `pages/*.md` + `tokens.css` + `preview.html` and 3 Design Dials: `Variance`, `Motion`, `Density`).
  - `docs/THIRD-PARTY-NOTICES.md`: added proper MIT, Apache-2.0, and CC-BY-4.0 research attributions for AntiSlop, Unslop (Damir Sokolovsky), UI/UX Pro Max Skill, Cloudflare Security Audit Skill, Superpowers (Jesse Vincent), `google/skills`, and `rmyndharis/antigravity-skills`.
- **Machine-Readable Catalog & Curated Bundle Installer:**
  - Added root `index.json` + `scripts/generate-index.mjs` (`npm run generate:index`) and automated sync validation in `scripts/validate-skills.mjs`.
  - Added 6 curated context-lean bundles (`starter`, `pesantren-sekolah`, `kasir-umkm`, `hybrid-scale`, `ui-craft`, `audit-ops`) to `scripts/install.ps1` (`-Bundle`, `-ListBundles`), `scripts/install.sh` (`--bundle`, `--list-bundles`), `README.md`, and `README.en.md` (alongside `npx skills add`).
- **Backend Security Auditor & Engineering Discipline upgrades:**
  - `skills/apps-script-security/scripts/audit-gs.mjs` + `audit-gs.test.mjs` (wired into `npm test`): zero-dependency static auditor for `.gs`/`.js` files and `appsscript.json` (hardcoded secrets, public Drive sharing, `eval`, reflected HTML XSS, `e.headers` bug, missing `muteHttpExceptions`, service calls in loops, timing-unsafe compares, broad OAuth scopes, legacy Rhino runtime).
  - `apps-script-security`: added `references/adversarial-audit-workflow.md` (Coverage Ledger + Adversarial Disproof Pass → `CONFIRMED` / `NEEDS_VALIDATION` / `REJECTED`).
  - `apps-script-debugging-migration`: added 4-Phase Systematic Debugging Iron Law + **3-Strike Escape Hatch**.
  - `apps-script-testing` & `apps-script-builder`: added **TDD Iron Law** (Red → Verify Red → Green → Verify Green → Refactor), **Verification-Before-Completion Gate**, and **Two-Stage Review** (Spec Compliance → Code Quality).
  - `apps-script-motion`: `references/mobile-micro-interactions.md` (skeleton crossfade, bottom-sheet drawer, optimistic Undo toast, Rupiah count-up).
  - `design-references/catalog.json`: expanded to **13 app patterns** (`+pola-tagihan-spp`, `+pola-absensi-qr-kamera`, `+pola-crm-broadcast`).

### Changed

- Upgraded `apps-script-documents` with Doc Engine patterns (`references/doc-engine-scanner-approval.md`: `{{...}}` scanner, auto form builder, PIN approval, immutable `TERBIT` PDF hash, HMAC QR).
- Upgraded `apps-script-performance` with Scale Turbo 500+ users (`CacheX` chunking, Lease Cache, contiguous writes, Data Suci) and 10 Instant UX PRO principles (`references/scale-turbo-and-instant-ux.md`).
- Upgraded `apps-script-security` with Class A–D secret classification and 13 mandatory Script Properties rules (`references/secrets-script-properties-r1-r13.md`).
- Fixed `skills/apps-script-hybrid-stack/templates/cloudflare-worker-proxy.js` to pass `_proxySecret` via server-to-server query parameter instead of HTTP headers (which GAS `doGet`/`doPost` cannot read).
- Updated `apps-script-builder`, `apps-script-prd`, `apps-script-architect`, `apps-script-web-app`, `docs/IMPLEMENTATION-GUIDE.md`, `README.md`, `README.en.md`, and `.codex-plugin/plugin.json` to v1.4.0 (29 skills).

## [1.3.0] - 2026-11-23

### Added

- `apps-script-builder` (Santriverse seven gated phases & voice), `apps-script-prd`, `apps-script-auth`, `apps-script-documents`, `apps-script-notifications`, `apps-script-motion`, `apps-script-design-research`, and `apps-script-hybrid-stack`.
- `design-references/catalog.json` (initial 10 Apps Script app patterns for `hub_referensi`).
- Static HTML auditor (`skills/apps-script-ui-ux/scripts/audit-html.mjs`), UI craft/hardening/motion playbooks, and third-party no-vendoring notices.

## [1.0.0] - 2026-08-10

### Added

- Fourteen focused Google Apps Script skills.
- Codex plugin manifest and per-skill interface metadata.
- Indonesian and English installation/implementation guides.
- Cross-platform local installers.
- Dependency-free structural validator and GitHub Actions CI.
- Contribution, security, conduct, and support documentation.

### Changed

- Replaced four large prompt dumps with progressive-disclosure skill packages.
- Corrected risky guidance around secrets, OAuth, Sheets concurrency, web apps, and PWA hosting constraints.
