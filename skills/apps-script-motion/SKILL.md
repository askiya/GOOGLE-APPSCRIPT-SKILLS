---
name: apps-script-motion
description: Build modern, animated Apps Script HTML Service interfaces with Tailwind CSS, Motion (the library behind Framer Motion, vanilla build), GSAP with ScrollTrigger and SplitText, View Transitions, auto-animate, and Lenis, plus an advanced React + Framer Motion single-file build. Use for micro-interactions, page and list transitions, skeletons, count-ups, scroll reveals, landing-page animation, and choosing which library fits. Keeps motion purposeful, fast on low-end phones, and safe with reduced-motion.
---

# Apps Script Motion

## Goal

Apps Script apps that feel current, not "jadul": a consistent Tailwind design system and motion that explains what happened (saved, moved, appeared, failed) without slowing the task, breaking on slow phones, or failing when a CDN is blocked.

## Choose the tool

| Need | Use | Notes |
|---|---|---|
| Styling, tokens, dark mode | **Tailwind CSS v4** (+ Flowbite, daisyUI, or HyperUI markup) | Browser CDN for prototypes; compiled CSS for production. |
| Micro-interactions, stagger, count-up, spring, press feedback | **Motion** vanilla (`Motion.animate`, `stagger`, `inView`, `press`, `spring`) | Same team as Framer Motion, no React needed. |
| Scroll storytelling, split text, timelines | **GSAP** + ScrollTrigger / SplitText | All GSAP plugins are free under the GSAP standard license. |
| Lists that add/remove/reorder | **auto-animate** | One line per list container. |
| Switching views inside the SPA | **View Transitions API** with a fallback | Chromium today; plain swap elsewhere. |
| Smooth scrolling on long landing pages | **Lenis** | Never in dashboards, forms, dialogs, or sidebars. |
| Full React UI with Framer Motion components | **React + `motion` built into one HTML file** | Advanced: needs a build step and clasp. |

Default for operational screens (kasir, absensi, admin): Tailwind + Motion, CSS transitions for the rest. Reserve GSAP and Lenis for landing/profile pages.

## Workflow

1. Read the chosen style from the design step (`hub_referensi` or the project design notes) and write motion tokens: durations (120/200/300 ms), easing, distances, stagger.
2. Set up the HTML Service shell with `include()` partials, pinned CDN versions, and a viewport meta tag.
3. Build components with Tailwind; give every async action its loading, empty, error, and success state.
4. Add motion per purpose: feedback on press, state change on save, entrance for new content, reveal on scroll (landing only).
5. Respect reduced motion everywhere (`motion-safe:` / `motion-reduce:` variants, `gsap.matchMedia`, Motion checks).
6. Make motion optional: the app must work if `window.Motion` or `window.gsap` failed to load.
7. Test on a mid-range Android phone, with slow network, keyboard only, and reduced motion on. Check idle CPU is near zero.
8. For production, compile Tailwind and inline it, and keep library versions pinned in one place.

## Rules

- Animate `transform` and `opacity`; avoid animating layout properties, large blurs, and box-shadows on many elements.
- One authored motion moment per screen plus small feedback. No page-load sequence that blocks work.
- Pin exact versions (`gsap@3.15.1`, not `gsap@latest`); load from a reputable CDN and note the license.
- A built single-file React bundle must be served with `HtmlService.createHtmlOutputFromFile`, not as a template, because bundled code can contain `<?` sequences.
- Never hide server latency behind decorative animation; show real progress.
- Keep the general motion budget and validation rules from `apps-script-ui-ux` (reference "motion-and-effects").

## Santriverse delivery

Inside Santriverse/SantriHub, offer a motion level before building: "Santriverse merekomendasikan animasi **Tenang** (feedback dan transisi halus) untuk aplikasi kasir ini, atau **Ekspresif** (scroll reveal, teks bergerak) untuk halaman promosinya. Mau yang mana?" Then report what was added and how it was tested.

## Required output

Library choice with reasons, motion tokens, HTML Service setup (includes, pinned CDN tags or build script), implemented interactions, reduced-motion behavior, fallback when libraries fail, and test evidence on mobile.

## Reference

Read [references/motion-recipes.md](references/motion-recipes.md) for setup and copy-ready patterns.
