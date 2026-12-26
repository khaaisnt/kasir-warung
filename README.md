# KasirWarung

Aplikasi web **POS (Point of Sale)** dan pencatat keuangan harian dinamis untuk warung makan, dilengkapi backend **Firebase (Authentication + Cloud Firestore real-time + cache offline)** serta fallback **Mode Lokal (`localStorage`)**.

## Fitur Utama

- **Login Aman & Multi-Warung:** Masuk dengan **Email & Password** atau **Google Sign-In** (Firebase Auth). Data setiap akun terpisah aman lewat `firestore.rules`.
- **Sinkronisasi Real-Time & Offline:** Perubahan di tab `Kasir`, `Belanja`, `Ringkasan`, dan `Menu` langsung sinkron ke Cloud Firestore (dan antar HP yang login akun sama) dengan dukungan cache offline IndexedDB.
- **Mode Lokal & Impor:** Jika `.env` Firebase belum diisi, aplikasi tetap bisa dicoba di **Mode Lokal** (`localStorage`), dan datanya bisa diunggah ke Firebase lewat tombol **Impor Data Lokal Lama ke Firebase** di tab `Menu`.
- **Anti-Bug Tanggal UTC:** Semua transaksi dan belanja memakai `getLocalDateString()` berdasarkan waktu lokal perangkat.
- **Ramah Sentuhan & PWA-Ready:** Tombol besar, angka Rupiah `tabular-nums`, navigasi bawah 4 tab, modal konfirmasi hapus, tombol **Salin Laporan WA**, serta `manifest.json` untuk *Add to Home Screen*.

## Menjalankan Secara Lokal

```powershell
npm install
npm run dev
```

Untuk menghubungkan ke Firebase, lihat panduan lengkap di [FIREBASE_SETUP.md](./FIREBASE_SETUP.md).

Build produksi:

```powershell
npm run build
npm run preview
```

## Struktur Folder

```text
src/
├── types/       # Interface TypeScript
├── utils/       # formatRupiah, getLocalDateString, kalkulasi ringkasan, laporan WA
├── services/    # firebase.ts, authService.ts, firestoreService.ts, storage.ts, seed.ts
├── context/     # State global & sinkronisasi real-time (AppContext)
├── components/  # Header, BottomNav, CurrencyInput, Modal, Toast
└── pages/       # LoginPage, KasirPage, BelanjaPage, RingkasanPage, MenuPage
```
