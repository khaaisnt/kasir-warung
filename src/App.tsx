import { Loader2, Store } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { ConfirmModal } from './components/ConfirmModal';
import { Toast } from './components/Toast';
import { KasirPage } from './pages/KasirPage';
import { BelanjaPage } from './pages/BelanjaPage';
import { RingkasanPage } from './pages/RingkasanPage';
import { MenuPage } from './pages/MenuPage';
import { LoginPage } from './pages/LoginPage';

function LoadingScreen({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-600 text-white shadow-lg">
        <Store className="h-9 w-9" />
      </div>
      <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
        <span>{label}</span>
      </div>
    </div>
  );
}

function AppShell() {
  const { activeTab, appMode, authLoading, dataLoading } = useApp();

  if (authLoading) {
    return <LoadingScreen label="Menyiapkan KasirWarung..." />;
  }

  if (appMode === null) {
    return (
      <>
        <Toast />
        <LoginPage />
      </>
    );
  }

  if (appMode === 'firebase' && dataLoading) {
    return (
      <>
        <Toast />
        <LoadingScreen label="Memuat data warung dari Cloud..." />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />
      <Toast />
      <main className="mx-auto max-w-2xl px-4 pt-4">
        {activeTab === 'kasir' && <KasirPage />}
        {activeTab === 'belanja' && <BelanjaPage />}
        {activeTab === 'ringkasan' && <RingkasanPage />}
        {activeTab === 'menu' && <MenuPage />}
      </main>
      <BottomNav />
      <ConfirmModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
