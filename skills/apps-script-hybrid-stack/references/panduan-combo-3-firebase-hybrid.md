# Panduan Step-by-Step Combo 3 — Frontend Statis + GAS REST API + Firebase Firestore Realtime

**Arsitektur (Pola Hybrid Read-Realtime, Write-via-GAS):**
```text
Browser / HP User (Cloudflare Pages / GitHub Pages)
  │
  ├── BACA REALTIME (onSnapshot) ──► Cloud Firestore (Firebase Web SDK + Rules read-only)
  │
  └── TULIS / PDF / DRIVE / WA ────► GAS Pure REST API (doPost)
                                        │  Service Account JWT (Script Properties)
                                        ├──► Firestore REST API (write/update/delete)
                                        └──► Google Drive / Docs PDF / Email / WA
```

**Kapan pilih Combo 3:** Butuh update layar **otomatis tanpa reload** (antrean loket/kasir, papan absensi santri live, status pesanan real-time), struktur data fleksibel (NoSQL dokumen), tetap di ekosistem Google, dan hard limit Spark Plan (tidak ada tagihan kejutan).

---

## Langkah 1 — Buat Proyek Firebase & Aktifkan Firestore

1. Buka [console.firebase.google.com](https://console.firebase.google.com) → klik **Create a project (Buat proyek)**.
2. Masukkan nama proyek (misal `santri-antrean`), Google Analytics boleh dimatikan agar lebih cepat → klik **Create project**.
3. Di sidebar kiri, buka **Build → Firestore Database** → klik **Create database**.
4. Pilih lokasi terdekat: **`asia-southeast2` (Jakarta)** atau **`asia-southeast1` (Singapore)**.
5. Pilih **Start in production mode** → klik **Create**.

---

## Langkah 2 — Atur Firestore Security Rules (Baca Boleh, Tulis Ditutup dari Browser)

1. Di halaman **Firestore Database**, buka tab **Rules (Aturan)**.
2. Terapkan aturan ketat — browser hanya boleh baca koleksi publik/tertentu, dan **tidak pernah** boleh tulis langsung untuk data bisnis vital:
   ```text
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // Contoh: koleksi publik antrean / katalog hanya boleh dibaca browser
       match /antrean/{docId} {
         allow read: if true;
         allow write: if false; // Semua tulis wajib lewat GAS Service Account!
       }

       // Koleksi privat / sensitif ditutup total dari browser publik
       match /{document=**} {
         allow read, write: if false;
       }
     }
   }
   ```
3. Klik **Publish**.

---

## Langkah 3 — Buat Service Account untuk GAS & Ambil Config Web

### 3.1 Kunci Server untuk GAS (RAHASIA!)
1. Di Firebase Console, klik ikon **⚙️ Project settings (Setelan proyek)** → tab **Service accounts**.
2. Klik **Generate new private key** → unduh file `.json`.
3. Buka file `.json` secara lokal, catat 3 nilai (dan **jangan pernah upload file JSON ini ke Git/Drive publik**):
   - `project_id`
   - `client_email`
   - `private_key` (teks panjang mulai dari `-----BEGIN PRIVATE KEY-----` sampai `-----END PRIVATE KEY-----\n`).

### 3.2 Konfigurasi Web untuk Frontend (Publik)
1. Di **Project settings → tab General**, gulir ke **Your apps** → klik ikon Web `</>` → daftarkan app (misal `web-frontend`).
2. Salin objek `firebaseConfig` (`apiKey`, `authDomain`, `projectId`, `appId`). Nilai ini memang publik untuk Web SDK (keamanannya dijaga oleh Firestore Rules di Langkah 2).

---

## Langkah 4 — Pasang Adapter Firestore & Router di Apps Script

1. Buka [script.new](https://script.new), buat 2 file:
   - `Kode.gs` dari [`templates/gas-rest-router.js`](../templates/gas-rest-router.js)
   - `FirebaseAdapter.gs` dari [`templates/firebase-adapter.js`](../templates/firebase-adapter.js)
2. Klik **⚙️ Setelan Proyek → Properti Skrip → Tambahkan properti skrip**:
   - `FIREBASE_PROJECT_ID` = *(`project_id` dari Langkah 3.1)*
   - `FIREBASE_CLIENT_EMAIL` = *(`client_email` dari Langkah 3.1)*
   - `FIREBASE_PRIVATE_KEY` = *(`private_key` utuh dari Langkah 3.1)*
   - `SESSION_SECRET` = *(string acak 32+ karakter)*
3. Tambahkan cache token OAuth di `CacheService` (durasi ~50 menit) agar pembuatan JWT (~200 ms) tidak diulang di setiap request! *(Lihat `getFirebaseToken_()` di `templates/firebase-adapter.js`.)*
4. Buat handler domain untuk menulis data ke Firestore, misal:
   ```javascript
   function panggilAntreanBerikutnya_(input, actor) {
     if (actor.role !== 'petugas') throw makeAppError_('FORBIDDEN', 'Akses ditolak.');
     const docId = String(input.id || '').trim();
     return firestoreSetDocument('antrean', docId, {
       nomor: String(input.nomor),
       loket: String(input.loket),
       status: 'DIPANGGIL',
       updatedAt: new Date().toISOString(),
     });
   }
   ```
5. **Deploy Web App** (`Execute as: Me`, `Who has access: Anyone`) dan salin URL `/exec`.

---

## Langkah 5 — Hubungkan Frontend Realtime (`onSnapshot`) + Tulis via GAS

1. Di `index.html` atau `app.js` (ESM dari CDN Firebase resmi):
   ```javascript
   import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js';
   import { getFirestore, collection, query, orderBy, onSnapshot } from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js';

   const app = initializeApp(window.APP_CONFIG.FIREBASE_CONFIG);
   const db = getFirestore(app);
   const gasApi = createGasClient(window.APP_CONFIG.GAS_API_URL);

   // BACA REALTIME — layar langsung berubah otomatis saat ada data baru!
   const q = query(collection(db, 'antrean'), orderBy('updatedAt', 'desc'));
   onSnapshot(q, (snapshot) => {
     const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
     renderPapanAntrean(items);
   });

   // TULIS AMAN lewat GAS
   async function panggilNomor(payload) {
     const res = await gasApi.post('antrean.panggil', payload, { token: getSessionToken() });
     if (!res.ok) tampilkanError(res.error.message);
   }
   ```
2. Deploy frontend ke **Cloudflare Pages** atau **GitHub Pages**.

---

## Langkah 6 — Uji Koneksi & Keamanan

1. **Uji realtime 2 jendela:** buka aplikasi di 2 tab/HP berbeda. Di tab petugas, klik tombol tulis (lewat GAS) → tab layar monitor harus **berubah otomatis dalam <1 detik** tanpa tekan Refresh.
2. **Uji proteksi Rules:** pastikan percobaan tulis langsung dari browser ke Firestore ditolak dengan `PERMISSION_DENIED`.
3. **Pantau kuota Spark Plan:** batas gratis 50.000 read/hari & 20.000 write/hari. Hindari listener `onSnapshot` pada koleksi raksasa tanpa `limit(50)` karena setiap dokumen yang terkirim dihitung sebagai 1 read!
4. **Simpan file gambar/PDF:** karena Cloud Storage for Firebase tidak lagi tersedia di Spark Plan sejak Feb 2026, simpan dokumen privat di **Google Drive** (via GAS) atau gambar publik di **Cloudflare R2** (lihat [Combo 4](panduan-combo-4-cloudflare-turbo.md)).
