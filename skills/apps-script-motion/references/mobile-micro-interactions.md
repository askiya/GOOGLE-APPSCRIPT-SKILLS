# Resep Mikro-Interaksi Mobile-First untuk Apps Script (HtmlService & Hybrid Frontend)

Kumpulan resep animasi ringan berbasis `transform` dan `opacity` (60 fps di HP kelas menengah, 100% menghormati `prefers-reduced-motion`, dan tetap berfungsi penuh bila library CDN gagal dimuat).

---

## 1. Skeleton → Content Crossfade (Anti-Kedip Saat Data Tiba)

```css
.fade-in {
  animation: fadeSlideUp 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  .fade-in { animation: none; }
}
```
> Terapkan kelas `.fade-in` pada container hasil setelah skeleton diganti konten nyata (bukan pada setiap sel tabel!).

---

## 2. Mobile Bottom Sheet Drawer (Pengganti Modal Kaku di HP)

```css
.sheet-backdrop {
  position: fixed; inset: 0; z-index: 50;
  background: rgba(15, 23, 42, 0.48);
  opacity: 0; pointer-events: none;
  transition: opacity 200ms ease;
}
.sheet-backdrop.open { opacity: 1; pointer-events: auto; }
.sheet-panel {
  position: fixed; inset-inline: 0; bottom: 0; z-index: 51;
  background: var(--surface, #fff);
  border-radius: 18px 18px 0 0;
  padding: 16px 18px calc(18px + env(safe-area-inset-bottom));
  transform: translateY(100%);
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}
.sheet-backdrop.open .sheet-panel { transform: translateY(0); }
```
> Selalu render `.sheet-backdrop` langsung di dalam `<body>` (bukan di dalam kartu/section) dan kembalikan fokus ke tombol pemicu saat ditutup (`Escape` atau klik backdrop).

---

## 3. Optimistic Toast dengan Tombol "Urungkan (Undo)"

Berikan umpan balik instan (<50 ms) pada aksi yang aman dibatalkan (mis. arsipkan/tandai selesai) sebelum server selesai merespons:
```javascript
function showUndoToast(message, onUndo, onCommit, delayMs = 4500) {
  let undone = false;
  const region = document.getElementById('toastRegion');
  const box = document.createElement('div');
  box.className = 'toast fade-in';
  const text = document.createElement('span');
  text.textContent = message + ' ';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Urungkan';
  btn.onclick = () => {
    undone = true;
    clearTimeout(timer);
    box.remove();
    onUndo();
  };
  box.append(text, btn);
  region.appendChild(box);
  const timer = setTimeout(() => {
    box.remove();
    if (!undone) onCommit();
  }, delayMs);
}
```

---

## 4. Count-Up Angka KPI Rupiah (Reduced-Motion Safe)

```javascript
function animateRupiah(el, targetValue, durationMs = 450) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const format = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
  if (reduced || durationMs <= 0) {
    el.textContent = format(targetValue);
    return;
  }
  const start = performance.now();
  function tick(now) {
    const p = Math.min(1, (now - start) / durationMs);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = format(targetValue * eased);
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
```

---

## 5. Catatan untuk Hybrid Decoupled Frontend (Combo 1–6)
Jika frontend di-host di Cloudflare Pages / GitHub Pages / Vite / Next.js (`apps-script-hybrid-stack`), kamu dapat mem-bundle Tailwind CSS v4 + `motion` (atau `gsap`) langsung lewat build tool tanpa bergantung pada CDN runtime, sambil tetap menjaga anggaran animasi (Tenang untuk operasional, Ekspresif untuk landing).
