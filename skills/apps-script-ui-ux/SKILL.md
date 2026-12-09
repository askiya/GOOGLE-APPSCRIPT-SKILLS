---
name: apps-script-ui-ux
version: 1.5.1
description: Design, implement, polish, unslop, harden, or audit user interfaces for Google Apps Script HTML Service web apps, decoupled REST frontends, dialogs, and sidebars. Includes Anti-AI-Slop discipline, 24 ready-to-use styles plus 8 Indonesian domain presets, a production responsive app-shell template (sidebar + safe-area mobile bottom-nav + table-to-card), accessible forms, async states, and a static HTML auditor. Do not use for backend routing or PWA service-worker architecture except to coordinate visible states.
---

# Apps Script UI/UX

## Goal

Create an accessible, responsive, and fast interface that communicates asynchronous Apps Script behavior clearly and works for keyboard, touch, and assistive-technology users.

## Inputs to establish

- Users, top tasks, device mix, language, and accessibility needs.
- Existing HTML/CSS/JS, brand constraints, and component patterns.
- Data density and expected loading times.
- Client/server actions and their validation, permission, and failure states.
- Whether the surface is a web app, sidebar, or dialog.
- Whether the task is operational, persuasive, reading-focused, or experiential.

## Workflow

1. Inspect the current UI and task flow before choosing a visual style.
2. If the user requests inspiration, a moodboard, or Dribbble references, use `apps-script-design-research` first when available; otherwise establish an attributable visual brief inline. Treat references as evidence rather than a layout to clone.
3. Define page hierarchy, user flow, and the smallest reusable token/component set.
4. Design mobile-first layouts that also handle dense desktop workflows.
5. Implement semantic HTML and native controls before custom widgets.
6. Give every asynchronous action idle, loading, success, empty, validation, forbidden, and failure states.
7. Preserve focus, label controls, announce status changes, and support keyboard interaction.
8. Prevent duplicate actions and make destructive actions explicit and reversible where possible.
9. Minimize client payload and server round trips; batch related data requests.
10. Harden the result against extreme content, locales, permissions, concurrency, and partial failures.
11. Test responsive widths, zoom, keyboard-only navigation, reduced motion, and realistic slow responses in a bounded visual-QA pass.

## 24 ready-to-use styles

When the user has no design of their own, read [references/gaya-css.md](references/gaya-css.md) before writing UI. Offer two or three styles that fit the app, wait for the choice, then copy that style's CSS block and build its layout and signature detail. If the user says "terserah", use the first style in the matching row and say which one. The 8 domain presets are the fallback when only a palette is needed. Keep an existing approved design.

[templates/galeri-gaya.html](templates/galeri-gaya.html) shows all 24 styles in light and dark. When files can be opened locally, let the user choose from it.

## Design-system minimum & Anti-AI-Slop discipline

Define tokens for color roles, type scale, spacing, radius, elevation, borders, motion, and focus. Components should use semantic state names such as `success`, `warning`, and `danger`, not raw colors as meaning.

Apply [references/anti-slop-and-domain-presets.md](references/anti-slop-and-domain-presets.md) on every new build or UI polish:
- **Assess first:** classify existing screens as *Heavy Slop* (full 9-pass redesign), *Light Slop* (targeted polish), or *No Slop* (do not churn a good screen).
- **5-Line Direction & Quiet Chrome:** write `Product · Character · World · Moments · Signature` (ban empty adjectives like "modern, clean, sleek, minimal, premium") before coding; keep chrome quiet (1 tinted neutral ramp + 1 accent) and put visual richness into 1–2 real content moments.
- **8 Indonesian domain presets & 9-Pass Craft:** follow the ordered passes (`Spacing 4px -> Color -> SVG Icons -> Copy -> Type -> Layout -> Details/Nested Radius -> Visuals -> Motion/Comment Hygiene`), avoid `transition-all`, pure `#000000` dark surfaces, raw emoji icons, `"Welcome back 👋"`, and leaked `"DEMO MODE"`/`"MOCKED PREVIEW"` banners.
- **Arabic / RTL Pesantren support:** when rendering Quranic verses, kitab titles, or bilingual Arabic–Indonesian screens, apply [references/arabic-rtl-pesantren.md](references/arabic-rtl-pesantren.md) (`dir="rtl"`, `lang="ar"`, `<bdi>`, mandatory `letter-spacing: 0` on Arabic text, logical CSS properties).
- **Hard/Purpose Gates & Delivery Gate:** close every UI delivery with a `PASS/FAIL` Delivery Gate report + Template Test + `audit-html.mjs --strict`.
- Start from [templates/modern-app-shell.html](templates/modern-app-shell.html) when scaffolding a responsive operational shell.

## Accessibility baseline

- One clear page heading and logical heading order.
- Visible labels, instructions, and error associations.
- Sufficient contrast and a visible focus indicator.
- No color-only status communication.
- Touch targets large enough for the intended users.
- Dialog focus trap and focus restoration.
- Live-region announcements only for important dynamic updates.
- Respect `prefers-reduced-motion`.

## Apps Script-specific guidance

- Treat `google.script.run` as asynchronous and potentially slow.
- Keep client state separate from server response objects.
- Serialize dates and format them with an explicit locale/time-zone policy.
- Do not place secrets, privileged configuration, or authorization decisions in HTML.
- Avoid many short server calls; compose useful view models on the server.

## Optional static audit

Run `node scripts/audit-html.mjs <file-or-directory>` from this skill directory when local HTML files are available. Treat its output as candidate findings and verify them in context. Add `--json` for machine-readable output or `--strict` to return a failing exit code when P1 findings remain.

## Required output

Return the user flow, surface mode, component/state inventory, token choices, implementation files, accessibility notes, responsive and hardening behavior, source/license decisions for third-party material, and verification evidence.

## References

- [references/gaya-css.md](references/gaya-css.md) — 24 styles: chooser by app type, CSS tokens for light and dark, layout, signature detail, and the DESIGN.md format.
- [references/anti-slop-and-domain-presets.md](references/anti-slop-and-domain-presets.md) — Quiet Chrome philosophy, 5-Line Direction, 9-Pass Unslop order, Hard/Purpose/Delivery Gates, 8 Indonesian domain presets, and natural microcopy.
- [references/arabic-rtl-pesantren.md](references/arabic-rtl-pesantren.md) — Arabic script, bilingual `<bdi>`, `letter-spacing: 0`, logical CSS properties, and RTL rules for pesantren/madrasah web apps.
- [references/ui-review.md](references/ui-review.md) — full UI/UX review checklist.
- [references/ui-craft-and-hardening.md](references/ui-craft-and-hardening.md) — polish, audit rubric, resilient content, and bounded visual QA.
- [references/motion-and-effects.md](references/motion-and-effects.md) — motion budget, smooth scrolling, GSAP, and advanced visuals.
- [templates/modern-app-shell.html](templates/modern-app-shell.html) — production-ready responsive app shell (desktop sidebar + safe-area mobile bottom-nav, dark/light tokens, table-to-card, skeleton, toast).

## Modern stack

For a Tailwind design system and animation with Motion, GSAP, View Transitions, or a React + Framer Motion build, use `apps-script-motion`. For visual direction and app patterns (kasir, absensi, form bertahap, LMS, portal), call `hub_referensi` with `jenis="appscript"` when the MCP `santri-skills` is available.

## Santriverse delivery

Inside Santriverse/SantriHub, start style choices from `hub_referensi` and phrase decisions as "Santriverse merekomendasikan …, karena … Setuju?". Report UI review results as numbered findings with the recommended fix and a short question about implementing them.
