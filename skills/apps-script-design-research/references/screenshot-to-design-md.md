# Panduan Ekstraksi Referensi Gambar / Screenshot → `DESIGN.md` Bertoken

Gunakan alur ini saat member mengirim **1–5 gambar/screenshot inspirasi** (dari Pinterest, Mobbin, Dribbble, atau aplikasi favorit) dan ingin menerapkan **rasa visual yang setara** pada aplikasi Google Apps Script miliknya tanpa menjiplak merek, logo, teks, atau aset orang lain.

---

## 1. Ekstraksi Visual DNA 9 Langkah

Analisis gambar referensi secara terstruktur (tandai nilai yang diperkirakan secara visual dengan simbol `≈` jika tidak diukur dari piksel langsung):

1. **Kanvas & Grid:** proporsi sidebar/topbar/bottom-nav, lebar maksimum konten (`1080–1280px`), kepadatan kartu (`compact` vs `airy`).
2. **12 Token Warna Semantik:** `--bg`, `--surface`, `--surface-2`, `--ink`, `--ink-muted`, `--border`, `--accent`, `--accent-ink`, `--success`, `--warning`, `--danger`, dan varian Dark Mode bertingkat.
3. **Tipografi & Google Fonts Terdekat:** identifikasi karakter heading (geometric sans, neo-grotesque, humanis, atau serif editorial) dan pasangkan dengan Google Fonts gratis yang ringan (`Plus Jakarta Sans`, `Outfit`, `DM Sans`, `Fraunces`, `Inter`, `IBM Plex Sans`).
4. **Radius, Border & Shadow:** ukur kesan sudut (`8px` tajam vs `16px` lembut), gaya pemisah (`1px` border tipis vs shadow lembut — hindari menumpuk keduanya berlebihan).
5. **Anatomi Komponen Kunci:** tombol primer/sekunder, kartu KPI, input form, tabel/list, badge status, dan modal/drawer.
6. **Gaya Ikon & Media:** konsistensi stroke ikon SVG (Lucide/Heroicons), rasio foto/ilustrasi, dan perlakuan avatar.
7. **Ritme Spacing:** jarak dalam kartu (`16–20px`), antar elemen terkait (`8–12px`), dan antar bagian besar (`24–32px`).
8. **3–5 Signature Elements:** elemen khas yang membuat tampilan referensi terasa punya karakter (mis. strip indikator aktif tipis, chip filter pill, header sticky transparan lembut, angka KPI `tabular-nums` besar).
9. **Batas Orisinalitas & Kendala GAS:** nyatakan apa yang **TIDAK** boleh ditiru (logo, copywriting, foto berhak cipta, animasi berat yang bikin HP lemot) dan penyesuaian untuk `HtmlService` atau Decoupled Frontend (Combo 1–6 `apps-script-hybrid-stack`).

---

## 2. Format Output `DESIGN.md` Siap Pakai Coding Agent

Hasilkan file `DESIGN.md` ringkas yang langsung bisa dibaca oleh `apps-script-ui-ux` dan `apps-script-motion`:

```markdown
---
style_name: "Nama Arah Visual Orisinal"
surface_mode: "operate" # operate | persuade | read | experience
fonts:
  heading: "Plus Jakarta Sans"
  body: "Inter"
tokens:
  bg: "≈#F8FAF8"
  surface: "#FFFFFF"
  ink: "#0F172A"
  accent: "≈#0F766E"
  radius_md: "12px"
---

# DESIGN.md — <Nama Aplikasi>

## Style DNA (Ringkas)
- Kesan utama: tenang, bersih, kontras angka tinggi.
- Signature element: kartu KPI dengan bar progres tipis + tabel responsif jadi kartu di HP.

## Aturan Warna & Mode Gelap
- 60% kanvas `--bg`, 30% kartu `--surface`, 10% aksi primer `--accent`.
- Dark mode memakai surface bertingkat (`#0B1210` -> `#131E1B`), bukan hitam `#000000`.

## Peta Komponen & 4 State Data
- Setiap layar memuat state: loading (skeleton), kosong (empty CTA), error (tombol coba lagi), dan sukses (toast).
```

---

## 3. Aturan Etika & Hak Cipta
- Referensi adalah bukti arah rasa visual, **bukan template untuk dikloning 1:1**.
- Selalu gunakan 100% konten, struktur menu, dan alur kerja dari `PRD.md` milik member.
- Bila member memakai Google Stitch atau tool prototyping lain, `DESIGN.md` ini langsung menjadi sumber token agar hasil UI tetap konsisten di semua layar.
