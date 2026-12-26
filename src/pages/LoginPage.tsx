import { useState } from 'react';
import {
  AlertCircle,
  Cloud,
  HardDrive,
  Loader2,
  Lock,
  Mail,
  Store,
  User,
} from 'lucide-react';
import {
  authService,
  getAuthErrorMessage,
} from '../services/authService';
import { useApp } from '../context/AppContext';

type AuthMode = 'login' | 'register' | 'reset';

export function LoginPage() {
  const { isFirebaseConfigured, enterLocalMode, showToast } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await authService.signInWithGoogle();
      showToast('Berhasil masuk dengan Google');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Mohon masukkan alamat email.');
      return;
    }

    if (mode !== 'reset' && password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }

    if (mode === 'register' && !name.trim()) {
      setError('Mohon isi nama pemilik atau nama warung.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await authService.signInWithEmail(email, password);
        showToast('Selamat datang kembali!');
      } else if (mode === 'register') {
        await authService.registerWithEmail(name, email, password);
        showToast('Akun warung berhasil dibuat!');
      } else {
        await authService.sendResetPassword(email);
        showToast('Link reset kata sandi telah dikirim ke email Anda', 'info');
        setMode('login');
      }
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md space-y-5">
        {/* Branding */}
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-600 text-white shadow-lg">
            <Store className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            KasirWarung
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Catat penjualan, belanja, dan keuntungan harian otomatis tersimpan
            di Cloud Firebase.
          </p>
        </div>

        {/* Notifikasi jika .env Firebase belum diisi */}
        {!isFirebaseConfigured && (
          <div className="rounded-3xl border-2 border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-950">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="space-y-1">
                <p className="font-extrabold">Firebase Belum Dihubungkan</p>
                <p className="text-xs leading-relaxed text-amber-900">
                  Salin file <code className="rounded bg-amber-100 px-1 font-bold">.env.example</code>{' '}
                  menjadi <code className="rounded bg-amber-100 px-1 font-bold">.env</code> lalu isi
                  konfigurasi dari Firebase Console. Panduan lengkap tersedia di{' '}
                  <code className="rounded bg-amber-100 px-1 font-bold">FIREBASE_SETUP.md</code>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Kartu Login */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          {isFirebaseConfigured ? (
            <>
              {/* Tab Masuk / Daftar */}
              {mode !== 'reset' && (
                <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className={`min-h-[44px] rounded-xl text-sm font-extrabold transition ${
                      mode === 'login'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500'
                    }`}
                  >
                    Masuk
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError('');
                    }}
                    className={`min-h-[44px] rounded-xl text-sm font-extrabold transition ${
                      mode === 'register'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500'
                    }`}
                  >
                    Daftar Akun
                  </button>
                </div>
              )}

              {mode === 'reset' && (
                <div className="mb-4">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Lupa Kata Sandi
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Masukkan email yang terdaftar untuk menerima link ganti kata
                    sandi.
                  </p>
                </div>
              )}

              {error && (
                <div className="mb-4 flex items-start gap-2 rounded-2xl bg-rose-50 px-3.5 py-3 text-xs font-bold text-rose-700 ring-1 ring-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'register' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="mb-1.5 block text-sm font-bold text-slate-700"
                    >
                      Nama Pemilik / Warung
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                      <input
                        id="auth-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Contoh: Ibu Siti"
                        className="min-h-[52px] w-full rounded-2xl border-2 border-slate-200 pl-11 pr-4 text-base font-semibold outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="mb-1.5 block text-sm font-bold text-slate-700"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ibu@warung.com"
                      className="min-h-[52px] w-full rounded-2xl border-2 border-slate-200 pl-11 pr-4 text-base font-semibold outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                {mode !== 'reset' && (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="auth-password"
                        className="text-sm font-bold text-slate-700"
                      >
                        Kata Sandi
                      </label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('reset');
                            setError('');
                          }}
                          className="text-xs font-bold text-blue-600 hover:underline"
                        >
                          Lupa sandi?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                      <input
                        id="auth-password"
                        type="password"
                        autoComplete={
                          mode === 'login' ? 'current-password' : 'new-password'
                        }
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimal 6 karakter"
                        className="min-h-[52px] w-full rounded-2xl border-2 border-slate-200 pl-11 pr-4 text-base font-semibold outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:bg-slate-300"
                >
                  {loading && <Loader2 className="h-5 w-5 animate-spin" />}
                  {mode === 'login'
                    ? 'Masuk ke KasirWarung'
                    : mode === 'register'
                      ? 'Buat Akun Warung'
                      : 'Kirim Link Reset'}
                </button>

                {mode === 'reset' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className="min-h-[44px] w-full text-sm font-bold text-slate-600 hover:underline"
                  >
                    Kembali ke halaman Masuk
                  </button>
                )}
              </form>

              {mode !== 'reset' && (
                <>
                  <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-slate-200" />
                    <span className="text-xs font-bold text-slate-400">
                      atau
                    </span>
                    <div className="h-px flex-1 bg-slate-200" />
                  </div>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleGoogleSignIn}
                    className="flex min-h-[52px] w-full items-center justify-center gap-3 rounded-2xl border-2 border-slate-200 bg-white px-4 text-sm font-extrabold text-slate-800 transition hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                      />
                      <path
                        fill="#34A853"
                        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                      />
                    </svg>
                    Masuk dengan Akun Google
                  </button>
                </>
              )}
            </>
          ) : (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Cloud className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Siap Dihubungkan ke Firebase
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Setelah file <code className="font-bold">.env</code> diisi dan
                  server dijalankan ulang, tombol login Email & Google otomatis
                  aktif di halaman ini.
                </p>
              </div>
            </div>
          )}

          {/* Opsi Mode Lokal Sementara */}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={enterLocalMode}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 px-4 text-xs font-extrabold text-slate-700 transition hover:bg-slate-200 active:scale-[0.99]"
            >
              <HardDrive className="h-4 w-4" />
              {isFirebaseConfigured
                ? 'Pakai Mode Lokal (Tanpa Login)'
                : 'Coba Sekarang (Mode Lokal Offline)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
