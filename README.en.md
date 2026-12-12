![Santriman Apps Script Skills Ecosystem](8bb19e71-88ac-40d1-87bb-5a5638513f9e.png)

# Google Apps Script Skills

A production-focused collection of **30 modular agent skills** for researching visual direction, designing, building, securing, testing, optimizing, deploying, and **scaling** Google Apps Script applications.

[Bahasa Indonesia](README.md) · [Implementation guide](docs/IMPLEMENTATION-GUIDE.md) · [Contributing](CONTRIBUTING.md)

## Catalog

| Skill | Purpose |
| --- | --- |
| [`apps-script-builder`](skills/apps-script-builder/) | **Start here for new projects.** The Santriverse seven-phase flow (PRD, UI/UX, architecture, build, security, tests, deploy) with one gate per phase, matching `santriverse-builder` in the Monorepo pack. |
| [`apps-script-prd`](skills/apps-script-prd/) | One-page PRD: roles, MVP features, sheet inventory, and platform-fit notes. |
| [`apps-script-architect`](skills/apps-script-architect/) | Requirements, boundaries, data flow, quotas, structure, and implementation plans. |
| [`apps-script-web-app`](skills/apps-script-web-app/) | HTML Service, web apps, ContentService endpoints, and `google.script.run`. |
| [`apps-script-sheets-data-layer`](skills/apps-script-sheets-data-layer/) | Schemas, repositories, batch I/O, locking, indexes, and migrations in Sheets. |
| [`apps-script-automation`](skills/apps-script-automation/) | Triggers, scheduled/event workflows, queues, retries, and idempotency. |
| [`apps-script-design-research`](skills/apps-script-design-research/) | Safe Dribbble inspiration research translated into original, implementation-ready UI briefs. |
| [`apps-script-ui-ux`](skills/apps-script-ui-ux/) | Responsive, accessible, fast HTML Service experiences. |
| [`apps-script-motion`](skills/apps-script-motion/) | Modern UI with Tailwind v4 and animation via Motion (vanilla Framer Motion), GSAP ScrollTrigger/SplitText, View Transitions, auto-animate, Lenis, and an optional single-file React + Framer Motion build. |
| [`apps-script-pwa`](skills/apps-script-pwa/) | PWA feasibility, installability, offline design, and hosting boundaries. |
| [`apps-script-auth`](skills/apps-script-auth/) | Login, sessions, roles, and server-checked ownership rules. |
| [`apps-script-documents`](skills/apps-script-documents/) | Invoices, report cards, certificates, and letters from Docs/Slides/Sheets templates, including Doc Engine placeholder scanning, auto form builder, PIN approval, immutable `TERBIT` PDF hash, and HMAC QR verification. |
| [`apps-script-notifications`](skills/apps-script-notifications/) | Email, Telegram, and WhatsApp notifications with an outbox, retries, and quota checks. |
| [`apps-script-security`](skills/apps-script-security/) | Threat modeling, auth/authz, OAuth scopes, Class A–D secret classification & 13 Script Properties rules (R1–R13), XSS, formula injection, and abuse controls. |
| [`apps-script-security-reliability`](skills/apps-script-security-reliability/) | Production safety under load: rate limiting, caching, timeouts, exponential backoff, idempotency, race conditions (LockService), N+1 calls, queues, JWT, CORS, CI/CD, monitoring, and which server topics do not apply to Apps Script. |
| [`apps-script-performance`](skills/apps-script-performance/) | Batching, Scale Turbo 500+ user patterns (`CacheX` chunking, Lease Cache, contiguous writes, Data Suci), Instant UX PRO (SWR, bootstrap/batch, `reqId`), and quota-aware optimization. |
| [`apps-script-testing`](skills/apps-script-testing/) | Unit/integration tests, fakes, fixtures, smoke tests, and release gates. |
| [`apps-script-clasp-deployment`](skills/apps-script-clasp-deployment/) | Local development, clasp, manifests, CI, versioning, deployments, and rollback. |
| [`apps-script-integrations`](skills/apps-script-integrations/) | Workspace services, Advanced Services, webhooks, and external REST APIs. |
| [`apps-script-saas`](skills/apps-script-saas/) | Multi-tenant boundaries, roles, entitlements, isolation, audit, and lifecycle. |
| [`apps-script-ai-integration`](skills/apps-script-ai-integration/) | Secure AI calls, structured output, budgets, privacy, and fallbacks. |
| [`apps-script-debugging-migration`](skills/apps-script-debugging-migration/) | Diagnosis and controlled migration for auth, quotas, triggers, deployment, and V8. |
| [`apps-script-hybrid-stack`](skills/apps-script-hybrid-stack/) | Six $0 free-tier 3-layer combinations (Frontend + Backend + Database/Storage) with step-by-step setup guides, CORS-safe templates, and quota monitoring. |
| [`apps-script-payments-billing`](skills/apps-script-payments-billing/) | Tuition/monthly & one-off billing, `GrupBayar` multi-bill verification, scholarships, browser `jsPDF` HMAC QR receipts, H-3/H-0 reminders, and Indonesian payment gateways (Midtrans, Xendit, Duitku, Tripay, QRIS). |
| [`apps-script-thermal-printing`](skills/apps-script-thermal-printing/) | 58mm/80mm thermal receipt & shipping label printing via Web Bluetooth ESC/POS, RawBT Android, `@page` print dialog, live Owner directive template editor, Code128 barcode, and HMAC QR verification. |
| [`apps-script-qr-barcode-attendance`](skills/apps-script-qr-barcode-attendance/) | Mobile camera QR/barcode scanning, anti-fraud GPS geofenced dynamic-QR attendance, offline sync queue, bulk QR ID cards, and public HMAC verification pages. |
| [`apps-script-file-uploads-drive`](skills/apps-script-file-uploads-drive/) | Client-side Canvas photo compression (<200KB), server magic-byte validation, private structured Drive storage, broken Drive `<img>` URL fixes, and Cloudflare R2 public media offloading. |
| [`apps-script-data-migration-backup`](skills/apps-script-data-migration-backup/) | Non-destructive Spreadsheet upgrades (header-based upsert, dry-run, delta-sync), scheduled Drive backups + restore drills, and formula-injection-safe Excel/CSV import-export. |
| [`apps-script-crm-broadcast`](skills/apps-script-crm-broadcast/) | Multi-source CRM contact book, 3-point Indonesian phone normalization, Fonnte `/validate`, anti-ban batched WhatsApp/Email blasts with Lease Cache, and Opt-Out compliance. |
| [`apps-script-analytics-reporting`](skills/apps-script-analytics-reporting/) | Fast KPI dashboards with pre-computed summary sheets and versioned caching, responsive Chart.js/ECharts, date-range filters, and Excel (`.xlsx`) / print-ready PDF report exports. |

## Install

### One-line install (`npx skills add`)

Compatible with Antigravity, Codex, Claude Code, Cursor, and Gemini CLI via the [`agentskills.io`](https://agentskills.io) spec (machine-readable catalog in [`index.json`](index.json)):

```bash
npx skills add askiya/GOOGLE-APPSCRIPT-SKILLS
```

### Curated Bundles (Keep Agent Context Lean)

Install only the bundle matching your project (`starter`, `pesantren-sekolah`, `kasir-umkm`, `hybrid-scale`, `ui-craft`, or `audit-ops`):

```powershell
.\scripts\install.ps1 -ListBundles
.\scripts\install.ps1 -Bundle hybrid-scale
```

```bash
./scripts/install.sh --list-bundles
./scripts/install.sh --bundle hybrid-scale
```

### Local clone & installer (all 30 skills)

```bash
git clone https://github.com/askiya/GOOGLE-APPSCRIPT-SKILLS.git
cd GOOGLE-APPSCRIPT-SKILLS
```

PowerShell:

```powershell
.\scripts\install.ps1
```

macOS/Linux:

```bash
chmod +x scripts/install.sh
./scripts/install.sh
```

Install one skill by passing its name to the installer. The default target is `~/.agents/skills`. Restart Codex if the new skill does not appear.

For repository-only discovery, copy selected skills into `<your-repo>/.agents/skills/`. The root [plugin manifest](.codex-plugin/plugin.json) also makes this repository ready for a skills-only plugin workflow.

### Antigravity IDE / Gemini CLI (Google)

Antigravity uses **customization discovery** to automatically load skills from specific locations:

**Option 1 — Global (all projects):**

```powershell
# Windows
Copy-Item -Recurse .\skills\* "$env:USERPROFILE\.gemini\config\skills\"
```

```bash
# macOS/Linux
cp -r skills/* ~/.gemini/config/skills/
```

**Option 2 — Per-workspace (one project only):**

```bash
mkdir -p .agents/skills
cp -r /path/to/GOOGLE-APPSCRIPT-SKILLS/skills/* .agents/skills/
```

**Option 3 — Open this repo as workspace (easiest):**

Open the cloned `GOOGLE-APPSCRIPT-SKILLS/` folder directly in Antigravity IDE. Since the repo has `AGENTS.md` and `skills/`, all 30 skills are discovered automatically.

Verify installation — Antigravity lists available skills at the start of each conversation.

## Use

### Codex / ChatGPT

Invoke a skill explicitly:

```text
$apps-script-architect Design a role-based inventory approval web app backed by Sheets.
```

```text
$apps-script-security Audit this Apps Script deployment for scope, identity, authorization, and data leaks.
```

```text
$apps-script-performance Refactor this 50,000-row job to avoid timeouts and duplicate processing.
```

Codex can also select a skill implicitly when the request matches its description. Use `/skills` in Codex CLI or the IDE extension to inspect available skills.

### Antigravity IDE / Gemini CLI (Google)

In Antigravity, skills are loaded based on their YAML frontmatter description. The agent auto-selects the most relevant skill, or you can ask explicitly:

```text
Read the apps-script-hybrid-stack skill, then design a hybrid architecture
for an app using Firestore for data, Google Drive for files, and
Cloudflare Pages for the frontend. Budget must be $0.
```

```text
Read the apps-script-security skill, then audit this project's
OAuth scopes, credential storage, and input validation.
```

> **How it works:** Antigravity injects skill names and descriptions at conversation start. When your request matches a skill's description, the agent reads its `SKILL.md` and follows its instructions automatically.

## Validate

Node.js 20+ is required; there are no package dependencies.

```bash
npm test
```

`apps-script-ui-ux` includes a dependency-free static audit for local Apps Script HTML:

```bash
node skills/apps-script-ui-ux/scripts/audit-html.mjs path/to/Index.html --strict
```

Third-party UI repositories are research inputs rather than vendored dependencies. Code and assets must pass license, HTML Service compatibility, security, size, and maintenance checks; see the [third-party research notices](docs/THIRD-PARTY-NOTICES.md).

## Safety notes

- Review generated code and OAuth scopes before deployment.
- Confirm the execution identity for web apps and trigger ownership.
- Never commit `.clasp.json`, `.clasprc.json`, tokens, Script IDs, or credentials.
- Batch service calls, design for quotas, and lock contested writes.
- Treat a full PWA on Apps Script as a feasibility question, not an assumption.
- Verify changing platform behavior against [official resources](docs/OFFICIAL-RESOURCES.md).

See the [Indonesian README](README.md) for the full end-to-end tutorial.

## License

[MIT](LICENSE)
