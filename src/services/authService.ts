import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import { AuthUserProfile } from '../types';

export function mapFirebaseUser(user: User | null): AuthUserProfile | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };
}

export function getAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi belum cocok. Mohon periksa kembali.';
    case 'auth/invalid-email':
      return 'Format email belum benar. Contoh: ibu@warung.com';
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan masuk (login) saja.';
    case 'auth/weak-password':
      return 'Kata sandi minimal 6 karakter agar akun aman.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Jendela login Google ditutup sebelum selesai.';
    case 'auth/popup-blocked':
      return 'Browser memblokir jendela login Google. Izinkan popup lalu coba lagi.';
    case 'auth/network-request-failed':
      return 'Koneksi internet sedang bermasalah. Coba lagi sebentar lagi.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.';
    case 'auth/operation-not-allowed':
      return 'Metode login ini belum diaktifkan di Firebase Console.';
    default:
      return 'Gagal masuk ke akun. Mohon coba kembali.';
  }
}

function requireAuth() {
  if (!auth) {
    throw new Error('Firebase Auth belum dikonfigurasi di file .env');
  }
  return auth;
}

export const authService = {
  subscribe(callback: (user: AuthUserProfile | null) => void): () => void {
    if (!auth) {
      callback(null);
      return () => {};
    }
    return onAuthStateChanged(auth, (user) => {
      callback(mapFirebaseUser(user));
    });
  },

  async signInWithGoogle(): Promise<AuthUserProfile> {
    const authClient = requireAuth();
    const result = await signInWithPopup(authClient, googleProvider);
    return mapFirebaseUser(result.user)!;
  },

  async signInWithEmail(
    email: string,
    password: string
  ): Promise<AuthUserProfile> {
    const authClient = requireAuth();
    const result = await signInWithEmailAndPassword(
      authClient,
      email.trim(),
      password
    );
    return mapFirebaseUser(result.user)!;
  },

  async registerWithEmail(
    name: string,
    email: string,
    password: string
  ): Promise<AuthUserProfile> {
    const authClient = requireAuth();
    const result = await createUserWithEmailAndPassword(
      authClient,
      email.trim(),
      password
    );
    const trimmedName = name.trim();
    if (trimmedName) {
      await updateProfile(result.user, { displayName: trimmedName });
    }
    return {
      uid: result.user.uid,
      email: result.user.email,
      displayName: trimmedName || result.user.displayName,
      photoURL: result.user.photoURL,
    };
  },

  async sendResetPassword(email: string): Promise<void> {
    const authClient = requireAuth();
    await sendPasswordResetEmail(authClient, email.trim());
  },

  async logout(): Promise<void> {
    if (!auth) return;
    await signOut(auth);
  },
};
