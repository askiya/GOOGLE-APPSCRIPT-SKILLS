# Motion recipes for Apps Script HTML Service

Versions below were current on 2026-11-23. Pin them, and upgrade deliberately.

| Library | Pinned tag |
|---|---|
| Tailwind (browser, prototypes) | `https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.3.5` |
| Motion (vanilla, global `Motion`) | `https://cdn.jsdelivr.net/npm/motion@14.14.0/dist/motion.js` |
| GSAP | `https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js` |
| GSAP ScrollTrigger / SplitText / Flip | `…/gsap@3.15.1/dist/ScrollTrigger.min.js`, `SplitText.min.js`, `Flip.min.js` |
| Lenis | `https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js` + `lenis.css` |
| auto-animate (ES module) | `https://cdn.jsdelivr.net/npm/@formkit/auto-animate@0.10.3/index.mjs` |

## 1. HTML Service shell

```js
// Code.gs
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Nama Aplikasi')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}
```

```html
<!-- Index.html -->
<!DOCTYPE html>
<html lang="id">
<head>
  <base target="_top">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet">
  <?!= include('Styles'); ?>
</head>
<body class="min-h-dvh bg-slate-50 font-sans text-slate-900 antialiased">
  <main id="app"></main>
  <script src="https://cdn.jsdelivr.net/npm/motion@14.14.0/dist/motion.js"></script>
  <?!= include('App'); ?>
</body>
</html>
```

`Styles.html` holds `<style>…</style>` (or the Tailwind browser script while
prototyping); `App.html` holds `<script>…</script>`.

## 2. Tailwind

**Prototype** (`Styles.html`):

```html
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.3.5"></script>
<style type="text/tailwindcss">
  @theme {
    --font-sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
    --color-brand-500: oklch(0.62 0.17 155);
    --color-brand-600: oklch(0.55 0.16 155);
    --ease-out-soft: cubic-bezier(0.2, 0.8, 0.2, 1);
  }
</style>
```

**Production**: compile once, inline the CSS. With clasp and Node 20+:

```css
/* tailwind.input.css */
@import "tailwindcss";
@source "./src";
@theme { --font-sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif; }
```

```js
// scripts/build-css.mjs: wrap compiled CSS into an Apps Script HTML partial
import { readFileSync, writeFileSync } from 'node:fs';
writeFileSync('src/Styles.html', `<style>\n${readFileSync('build/tailwind.css', 'utf8')}\n</style>\n`);
```

```json
{
  "scripts": {
    "css": "tailwindcss -i tailwind.input.css -o build/tailwind.css --minify && node scripts/build-css.mjs",
    "push": "npm run css && clasp push"
  },
  "devDependencies": { "@tailwindcss/cli": "4.3.5", "tailwindcss": "4.3.5" }
}
```

Component markup can come from Flowbite, daisyUI, or HyperUI; keep their
license notes and remove JavaScript you do not use.

Useful classes: `transition`, `duration-200`, `ease-out`, `motion-safe:animate-…`,
`motion-reduce:transition-none`, `animate-pulse` (skeleton), `active:scale-95`.

## 3. Motion (vanilla) patterns

```html
<script>
  const M = window.Motion; // undefined if the CDN failed: every helper below becomes a no-op
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = [0.2, 0.8, 0.2, 1];

  // Entrance for a freshly rendered list (cards, products, students)
  function enterList(selector) {
    if (!M || reduce) return;
    M.animate(selector, { opacity: [0, 1], y: [8, 0] }, { duration: 0.25, delay: M.stagger(0.04), ease: EASE });
  }

  // Press feedback on buttons and chips
  if (M && !reduce) {
    M.press('[data-press]', (el) => {
      M.animate(el, { scale: 0.96 }, { duration: 0.1 });
      return () => M.animate(el, { scale: 1 }, { type: M.spring, bounce: 0.4 });
    });
  }

  // Count-up for KPI numbers
  function countUp(el, to) {
    if (!M || reduce) { el.textContent = to.toLocaleString('id-ID'); return; }
    M.animate(0, to, { duration: 0.6, ease: EASE, onUpdate: (v) => { el.textContent = Math.round(v).toLocaleString('id-ID'); } });
  }

  // Saved: brief success pulse on the affected row
  function flashSaved(row) {
    if (!M || reduce) return;
    M.animate(row, { backgroundColor: ['#dcfce7', '#ffffff'] }, { duration: 0.8 });
  }

  // Reveal sections on scroll (landing/profile pages)
  if (M && !reduce) {
    M.inView('[data-reveal]', (el) => {
      M.animate(el, { opacity: [0, 1], y: [16, 0] }, { duration: 0.45, ease: EASE });
    });
  }
</script>
```

Set initial hidden state only when motion will run, or content stays invisible
if the library fails: add a class such as `js-motion` to `<html>` after
`window.Motion` loads and scope `opacity: 0` styles to `.js-motion [data-reveal]`.

## 4. Async action with honest feedback

```html
<script>
  function save(btn, payload) {
    btn.disabled = true;
    const label = btn.textContent;
    btn.textContent = 'Menyimpan…';
    google.script.run
      .withSuccessHandler((res) => { btn.textContent = label; btn.disabled = false; toast('Tersimpan'); flashSaved(document.getElementById(res.rowId)); })
      .withFailureHandler((err) => { btn.textContent = label; btn.disabled = false; toast(err.message || 'Gagal menyimpan', 'error'); })
      .saveRecord(payload);
  }

  function toast(text, tone = 'ok') {
    const t = document.createElement('div');
    t.setAttribute('role', 'status');
    t.className = `fixed bottom-4 left-1/2 -translate-x-1/2 rounded-xl px-4 py-2 text-sm text-white shadow-lg ${tone === 'error' ? 'bg-red-600' : 'bg-slate-900'}`;
    t.textContent = text;
    document.body.append(t);
    if (window.Motion && !reduce) Motion.animate(t, { opacity: [0, 1], y: [8, 0] }, { duration: 0.2 });
    setTimeout(() => t.remove(), 2400);
  }
</script>
```

## 5. View switching with View Transitions

```html
<script>
  function showView(render) {
    if (!document.startViewTransition || reduce) return render();
    document.startViewTransition(render);
  }
  // showView(() => { app.replaceChildren(renderRekap()); });
</script>
<style>
  ::view-transition-old(root), ::view-transition-new(root) { animation-duration: 200ms; }
</style>
```

## 6. Lists with auto-animate

```html
<ul id="cart" class="divide-y"></ul>
<script type="module">
  import autoAnimate from 'https://cdn.jsdelivr.net/npm/@formkit/auto-animate@0.10.3/index.mjs';
  autoAnimate(document.getElementById('cart'), { duration: 180 });
</script>
```

Test once in your deployment that module scripts load inside HTML Service.

## 7. GSAP for landing and profile pages

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/SplitText.min.js"></script>
<script>
  if (window.gsap) {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const split = SplitText.create('.hero-title', { type: 'lines', mask: 'lines' });
      gsap.from(split.lines, { yPercent: 100, duration: 0.7, ease: 'power3.out', stagger: 0.08 });
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, { y: 24, opacity: 0, duration: 0.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
      });
      return () => split.revert();
    });
  }
</script>
```

Optional smooth scrolling for long landing pages only:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.css">
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js"></script>
<script>
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({ autoRaf: true });
    if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
  }
</script>
```

## 8. Advanced: React + Framer Motion in one HTML file

Use when the member wants React components (shadcn-style UI, Framer Motion
`AnimatePresence`, layout animations) inside Apps Script.

1. Create a Vite React app; add `motion` and `vite-plugin-singlefile`.
2. Use `import { motion, AnimatePresence } from "motion/react"` in components.
3. Wrap server calls:

   ```js
   export const server = (fn, ...args) => new Promise((resolve, reject) => {
     window.google.script.run.withSuccessHandler(resolve).withFailureHandler(reject)[fn](...args);
   });
   ```

4. `vite build` produces one `dist/index.html`; copy it into the clasp folder as
   `Index.html` and serve it with
   `HtmlService.createHtmlOutputFromFile('Index')` (not a template).
5. Keep the bundle small (code-split nothing, avoid heavy icon packs), and
   test on a mid-range phone.

## 9. Checklist

- [ ] Versions pinned; app works with animations blocked.
- [ ] Reduced motion: no movement beyond opacity; state is still clear.
- [ ] No animation on scroll inside dialogs, tables, or forms.
- [ ] Mid-range Android: no dropped frames on the main task.
- [ ] Idle page uses no continuous animation frames.
