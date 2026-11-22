# Changelog

All notable changes follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and semantic versioning.

## [Unreleased]

### Added

- `apps-script-motion` for Tailwind v4 design systems and animation with Motion, GSAP (ScrollTrigger, SplitText), View Transitions, auto-animate, Lenis, and single-file React + Framer Motion builds; recipes verified in a browser.
- `design-references/catalog.json`: ten Apps Script app patterns with build notes, component and animation libraries, and verified reference links for `hub_referensi`.
- `apps-script-builder`, the Santriverse opening skill: the same seven gated phases and voice as `santriverse-builder`, with Apps Script specifics.
- A "Santriverse delivery" section with the matching phase gate in every skill.
- `apps-script-prd` for one-page, decision-ready PRDs before architecture.
- `apps-script-auth` for login, sessions, roles, ownership rules, rate limiting, and password reset.
- `apps-script-documents` for Docs/Slides template documents, PDF export, and checkpointed bulk generation.
- `apps-script-notifications` for email, Telegram, and WhatsApp notifications with an outbox, retries, and deduplication.
- Santriverse delivery guidance ("Santriverse merekomendasikan …") in architect, design research, UI/UX, security, and the new skills; design research starts from the `hub_referensi` catalog when available.
- `apps-script-design-research` for attributable Dribbble inspiration research and original, implementation-ready UI briefs.
- Dribbble connection guidance covering public search, OAuth boundaries, content rights, and anti-scraping safeguards.
- Apps Script-specific UI craft, hardening, motion, and third-party source-compatibility playbooks.
- A dependency-free static HTML auditor for accessibility, motion, injection, and `google.script.run` integration checks.
- Third-party research notices and an explicit no-vendoring policy for local upstream snapshots.

### Changed

- Coordinated `apps-script-ui-ux` with the new research workflow and updated the plugin catalog to fifteen skills.
- Expanded `apps-script-ui-ux` to cover polish, release audits, resilient content, purposeful motion, and bounded visual QA.

### Planned

- More Google Workspace add-on examples.
- Additional trigger and quota evaluation cases.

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
