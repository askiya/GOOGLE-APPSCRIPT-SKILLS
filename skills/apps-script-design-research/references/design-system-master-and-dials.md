# Sistem Desain Persisten (`MASTER.md` + `pages/*.md`), 3 Design Dials & `preview.html`

Gunakan pola ini di **Fase 2 (Desain UI/UX)** agar seluruh halaman aplikasi Google Apps Script konsisten lintas sesi coding agent, dan member bisa **melihat dulu tampilan warna, tipografi, tombol, dan kartu di `preview.html`** sebelum seluruh kode aplikasi ditulis.

---

## 1. 3 Design Dials (Skala 1–10) untuk Mengunci Karakter Layar

Tentukan 3 angka dial bersama member sebelum menulis `MASTER.md` agar kepadatan, variasi layout, dan animasi tidak menebak-nebak:

| Dial | Rendah (1–3) | Sedang (4–7) | Tinggi (8–10) |
|:---|:---|:---|:---|
| **`Variance`** (Variasi Layout) | Simetris, tenang, fokus daftar/form | Modern seimbang (sidebar + KPI + tabel) | Asimetris, bento tegas, hero editorial/promosi |
| **`Motion`** (Intensitas Animasi) | **Tenang:** hover/press/transisi 150ms saja | Standar: skeleton crossfade, bottom sheet, toast | **Ekspresif:** GSAP ScrollTrigger/SplitText (khusus landing) |
| **`Density`** (Kepadatan Ruang) | Lega (`24–64px`, portal lembaga/landing) | Standar (`16–32px`, form/portal wali) | Padat operasional (`8–20px`, dashboard admin, kasir POS, stok) |

**Rekomendasi cepat Santriverse:**
- Dashboard Admin / Kasir POS / Rekap SPP: `Variance 4 · Motion 3 · Density 8`
- Portal Wali / Absensi HP / PPDB: `Variance 5 · Motion 4 · Density 5`
- Portal Lembaga / Landing Promosi: `Variance 8 · Motion 7 · Density 3`

---

## 2. Struktur Folder `design-system/` (Master + Page Overrides)

Simpan keputusan desain di root proyek agar AI agent di sesi berikutnya langsung membaca sumber kebenaran yang sama:

```text
design-system/
├── MASTER.md          # Sumber kebenaran global (5-Line Direction, 3 Dials, 12 token, tipografi, komponen, aturan Arab/RTL)
├── tokens.css         # Variabel CSS :root + [data-theme="dark"] siap di-include ke Index.html / frontend
├── preview.html       # Pratinjau 1 halaman (palet, font, tombol, input, 1 kartu KPI, 1 baris tabel, dark toggle)
└── pages/
    ├── kasir.md       # Override khusus halaman kasir (mis. Density 9, tombol numpad 52px)
    └── laporan.md     # Override khusus halaman laporan (1 grafik utama + tabel ringkas)
```

**Aturan pembacaan saat membangun halaman `<nama>`:**
1. Baca `design-system/MASTER.md` lebih dulu.
2. Cek apakah `design-system/pages/<nama>.md` ada — jika ada, aturannya menimpa `MASTER.md` khusus untuk halaman itu.
3. Jangan pernah menimpa `MASTER.md` yang sudah disetujui member tanpa izin eksplisit.

---

## 3. Cara Pakai `design-system/preview.html` di Gerbang Fase 2

Sebelum meminta persetujuan di akhir Fase 2 (*"Setuju, atau mau lihat gaya lain?"*), bangun `design-system/preview.html` yang mandiri (tanpa perlu server GAS) berisi:
1. Swatch 12 token warna (Light & Dark toggle live) lengkap dengan rasio kontras teks.
2. Contoh skala tipografi (`H1`, `H2`, body 16px, angka Rupiah `tabular-nums`, dan contoh teks Arab bila proyek pesantren).
3. Tombol primer/sekunder/bahaya (semua state + focus ring), 1 input form + error inline, 1 kartu KPI, dan 1 contoh baris tabel responsif.
4. Jalankan `node skills/apps-script-ui-ux/scripts/audit-html.mjs design-system/preview.html --strict` untuk memastikan preview lolos 0 P1 & 0 P2 sebelum ditunjukkan ke member!

---

## 4. Matriks 10 Prioritas UX (Urutan Evaluasi Cepat)

Saat mengambil keputusan desain atau melakukan review, dahulukan prioritas 1 → 10:
1. **Accessibility (CRITICAL):** kontras ≥ 4.5:1, keyboard nav, `:focus-visible`, `aria-label`.
2. **Touch & Interaction (CRITICAL):** target sentuh ≥ 44×44px, jarak ≥ 8px, feedback aktif/loading.
3. **Performance (HIGH):** gambar WebP terkompresi, `loading="lazy"`, CLS < 0.1.
4. **Style Selection (HIGH):** konsisten 1 arah (*Quiet Chrome + 1 Bright Element*), ikon SVG bukan emoji.
5. **Layout & Responsive (HIGH):** mobile-first 375px tanpa horizontal scroll, safe area HP.
6. **Navigation (HIGH):** bottom-nav 3–5 menu, tombol kembali terprediksi, status aktif jelas.
7. **Typography & Color (MEDIUM):** body min. 16px, line-height 1.5, token semantik.
8. **Forms & Feedback (MEDIUM):** label terlihat (bukan placeholder-only), error inline dekat field.
9. **Animation (MEDIUM):** 150–300ms, `transform`/`opacity` saja, hormati `prefers-reduced-motion`.
10. **Charts & Data (LOW):** 1 grafik utama + 1 daftar tipis, tidak mengandalkan warna saja.
