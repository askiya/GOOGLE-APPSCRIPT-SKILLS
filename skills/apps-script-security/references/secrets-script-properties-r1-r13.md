# Klasifikasi Rahasia Kelas A–D & 13 Aturan Wajib Script Properties (R1–R13)

Standar penyimpanan rahasia dan konfigurasi untuk aplikasi Google Apps Script (baik arsitektur Decoupled REST/Hybrid maupun `HtmlService`).

**Aturan Emas:** Setiap nilai yang bila bocor memungkinkan pihak lain mengakses akun, mengirim pesan atas nama aplikasi, atau memalsukan sesi **HANYA** boleh disimpan di `PropertiesService.getScriptProperties()` — tidak di file `.gs`, tidak di `.html`/`config.js`, tidak di Google Sheets, tidak di Git, tidak di log, dan tidak pernah dikirim mentah ke browser.

---

## 1. Klasifikasi Data Rahasia (Kelas A–D)

| Kelas | Contoh Data | Penyimpanan Wajib | Dikirim ke Browser? | Boleh di Log / Sheets? |
|:---|:---|:---|:---|:---|
| **A — Rahasia Kritis** | `FONNTE_TOKEN`, `MIDTRANS_SERVER_KEY`, `SUPABASE_SERVICE_KEY`, `FIREBASE_PRIVATE_KEY`, `SESSION_SECRET`, `PROXY_SECRET`, `EMERGENCY_PASS_HASH`, `EMERGENCY_SALT` | **Script Properties saja** | **Tidak pernah** (hanya versi tersamar `ABCD••••••xyz` & boolean `ada: true`) | **Tidak pernah** |
| **B — Identitas Sumber Daya** | `SPREADSHEET_ID`, `DRIVE_ROOT_FOLDER_ID`, `BACKUP_FOLDER_ID`, `GOOGLE_CLIENT_ID`, `EMERGENCY_USER` | **Script Properties** (sumber kebenaran) | Hanya yang memang publik secara desain (`GOOGLE_CLIENT_ID`, `SUPABASE_ANON_KEY`) | Boleh dicatat baca-saja bila perlu |
| **C — Pengaturan Biasa** | Nama lembaga, tema warna, toggle fitur (`NOTIF_WA_AKTIF`), template pesan, ukuran batch | Sheet `Pengaturan` | Hanya yang masuk allowlist `SETTING_PUBLIK` | Boleh |
| **D — State Operasional** | `REV_<email>` (cabut sesi), `VER_<scope>` (versi cache), `*_KUNCI_SAMPAI` (lockout rate-limit) | **Script Properties / CacheService** | Tidak | Boleh dicatat sebagai ringkasan audit |

---

## 2. 13 Aturan Wajib Script Properties (R1–R13)

- **R1 — Nol Literal Rahasia:** Dilarang menaruh token, password, API key, atau hash mentah di kode, markdown, atau spreadsheet.
- **R2 — Akses Satu Pintu Bermemo:** Semua akses properties melewati helper tunggal `prop_()`, `setProp_()`, `delProp_()` dengan memoization per eksekusi (`_PROP_MEMO`) agar hemat kuota.
- **R3 — Bangkitkan Otomatis Secara Kriptografis:** Rahasia internal (`SESSION_SECRET`, salt, sandi darurat) dibuat otomatis saat setup via `Utilities.computeDigest(SHA_256, Utilities.getUuid())`, bukan `Math.random()`.
- **R4 — Sandi = Hash Iteratif + Salt + Waktu-Konstan:** Simpan `HASH` dan `SALT` terpisah (mis. 300 iterasi HMAC-SHA256), bandingkan memakai fungsi waktu-konstan (`samaAman_`), dan sediakan fungsi `resetAksesDarurat()` di editor Apps Script.
- **R5 — Allowlist Endpoint Simpan Rahasia:** Endpoint pengaturan admin hanya menerima kunci yang terdaftar di allowlist `RAHASIA_DASHBOARD`. Input kosong berarti tidak berubah; sentinel `__HAPUS__` untuk menghapus.
- **R6 — Anti Kebocoran Server:** Rahasia Kelas A tidak boleh muncul di response JSON, log error, stack trace, audit log, atau file backup Drive.
- **R7 — Verifikasi OAuth Google di Server:** Jika login Google di frontend decoupled, verifikasi ID token langsung di server ke `https://oauth2.googleapis.com/tokeninfo` dan pastikan `aud === GOOGLE_CLIENT_ID`.
- **R8 — Token Sesi HMAC Stateless:** Format `payload.base64url + "." + HMAC_SHA256(payload, SESSION_SECRET)`, dikirim lewat body POST (`_token`), tidak pernah lewat URL query string (rawan bocor di history/referer).
- **R9 — Lockout Akses Darurat:** Maksimal 5× gagal login darurat memicu penguncian 15 menit (`DARURAT_KUNCI_SAMPAI`).
- **R10 — Setup Idempoten:** Fungsi `setupAppEnvironment()` aman dijalankan berulang kali tanpa menimpa rahasia yang sudah ada.
- **R11 — Frontend Bersih:** `config.js` hanya berisi nilai publik (`GAS_API_URL`, `SUPABASE_ANON_KEY`, dll.). Semua API berbayar/rahasia dipanggil dari backend (`UrlFetchApp`).
- **R12 — Batasi Hak Edit Proyek GAS:** Deploy Web App sebagai *Execute as: Me*, dan batasi kolaborator yang memiliki izin edit proyek Apps Script (siapa pun yang bisa mengedit script dapat membaca Script Properties).
- **R13 — Hormati Kuota Script Properties:** Batas ±9 KB per nilai dan ±500 KB total per store. Jangan simpan riwayat log, sesi per user, atau data tabel di Script Properties.

---

## 3. Helper Ringkas Akses Satu Pintu & Masking

```javascript
var _PROP_MEMO = null;

function prop_(key, fallback) {
  if (!_PROP_MEMO) _PROP_MEMO = PropertiesService.getScriptProperties().getProperties();
  const v = _PROP_MEMO[key];
  return (v === undefined || v === null || v === '') ? (fallback === undefined ? '' : fallback) : v;
}

function setProp_(key, val) {
  PropertiesService.getScriptProperties().setProperty(key, String(val));
  if (_PROP_MEMO) _PROP_MEMO[key] = String(val);
}

function samaAman_(a, b) {
  const sa = String(a || ''), sb = String(b || '');
  if (sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return diff === 0;
}

function samarkanRahasia_(v) {
  const s = String(v || '');
  return !s ? '' : s.length <= 8 ? '••••••' : s.slice(0, 4) + '••••••' + s.slice(-3);
}
```
