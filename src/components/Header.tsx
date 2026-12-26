import { Cloud, CloudOff, HardDrive, Loader2, Store } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatIndonesianDate } from '../utils/date';
import { formatRupiah } from '../utils/currency';

export function Header() {
  const {
    shopName,
    todayDate,
    todaySummary,
    activeTab,
    setActiveTab,
    appMode,
    syncState,
  } = useApp();

  const renderSyncBadge = () => {
    if (appMode !== 'firebase') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
          <HardDrive className="h-3 w-3" />
          Lokal
        </span>
      );
    }

    if (syncState === 'syncing') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
          <Loader2 className="h-3 w-3 animate-spin" />
          Sinkron...
        </span>
      );
    }

    if (syncState === 'offline') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
          <CloudOff className="h-3 w-3" />
          Offline
        </span>
      );
    }

    if (syncState === 'error') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
          <CloudOff className="h-3 w-3" />
          Cek Cloud
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
        <Cloud className="h-3 w-3" />
        Cloud
      </span>
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
            <Store className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-lg font-extrabold leading-tight text-slate-900">
                KasirWarung
              </h1>
              {renderSyncBadge()}
            </div>
            <p className="truncate text-xs font-medium text-slate-500">
              {shopName} • {formatIndonesianDate(todayDate, { short: true })}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('ringkasan')}
          className={`shrink-0 rounded-2xl px-3 py-2 text-right transition active:scale-95 ${
            activeTab === 'ringkasan'
              ? 'bg-emerald-50 ring-1 ring-emerald-200'
              : 'bg-slate-100 hover:bg-slate-200/70'
          }`}
          aria-label="Lihat ringkasan penjualan hari ini"
        >
          <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Masuk Hari Ini
          </span>
          <span className="block text-sm font-extrabold tabular-nums text-emerald-700">
            {formatRupiah(todaySummary.totalSales)}
          </span>
        </button>
      </div>
    </header>
  );
}
