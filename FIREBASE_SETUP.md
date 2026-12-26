# Panduan Setup Firebase untuk KasirWarung

Ikuti langkah-langkah berikut agar **KasirWarung** terhubung ke **Firebase Authentication** (Login Email/Password + Google) dan **Cloud Firestore** (database real-time + cache offline).

## 1. Buat Project Firebase
1. Buka [Firebase Console](https://console.firebase.google.com/) dan login dengan akun Google Anda.
2. Klik **Add project** (Tambah project), beri nama misalnya `kasir-warung`.
3. Google Analytics boleh dimatikan (opsional), lalu klik **Create project**.

## 2. Daftarkan Aplikasi Web & Ambil Konfigurasi
1. Di halaman utama project, klik ikon **Web (`</>`)**.
2. Beri nama aplikasi (contoh: `KasirWarung Web`) lalu klik **Register app**.
3. Anda akan melihat objek `firebaseConfig` seperti ini:
   ```js
   const firebaseConfig = {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "..."
   };
   ```

## 3. Isi File `.env`
1. Di folder `kasir-warung`, salin `.env.example` menjadi `.env`.
2. Isi setiap variabel sesuai `firebaseConfig` Anda:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSy...
   VITE_FIREBASE_AUTH_DOMAIN=kasir-warung.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=kasir-warung
   VITE_FIREBASE_STORAGE_BUCKET=kasir-warung.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
   VITE_FIREBASE_APP_ID=1:1234567890:web:abc123
   ```
3. **Penting:** File `.env` sudah masuk `.gitignore` agar tidak terunggah ke GitHub.

## 4. Aktifkan Firebase Authentication
1. Di menu kiri Firebase Console, buka **Build → Authentication → Get started**.
2. Di tab **Sign-in method**, aktifkan:
   - **Email/Password** → Enable → Save
   - **Google** → Enable → pilih Support email → Save
3. (Jika nanti di-deploy ke domain selain `localhost`) Tambahkan domain Anda di tab **Settings → Authorized domains**.

## 5. Aktifkan Cloud Firestore & Pasang Security Rules
1. Di menu kiri, buka **Build → Firestore Database → Create database**.
2. Pilih lokasi terdekat (rekomendasi: `asia-southeast2 (Jakarta)` atau `asia-southeast1 (Singapore)`).
3. Pilih mode **Start in production mode** → Create.
4. Buka tab **Rules**, lalu ganti isinya dengan seluruh isi file [firestore.rules](./firestore.rules), kemudian klik **Publish**.

Struktur data otomatis dibuat saat pengguna pertama kali login:
```text
users/{uid}                         # nama warung, email pemilik
users/{uid}/menu_items/{menuId}     # daftar menu (12 menu awal otomatis dibuat)
users/{uid}/sales/{saleId}          # transaksi penjualan per tanggal lokal
users/{uid}/expenses/{expenseId}    # catatan belanja per tanggal lokal
```

## 6. Jalankan Aplikasi
```powershell
npm run dev
```
Jika Anda sebelumnya sudah mencatat data di **Mode Lokal**, masuk dengan akun Firebase Anda lalu buka tab **Menu** dan tekan tombol **Impor Data Lokal Lama ke Firebase**.

## 7. (Opsional) Deploy ke Firebase Hosting
Jika sudah menginstal Firebase CLI (`npm install -g firebase-tools`):
```powershell
firebase login
firebase use --add
npm run build
firebase deploy
```
File `firebase.json` sudah disiapkan agar SPA routing dan `firestore.rules` ikut ter-deploy.
