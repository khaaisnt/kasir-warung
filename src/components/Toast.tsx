import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Toast() {
  const { toast, dismissToast } = useApp();

  if (!toast) return null;

  const styles =
    toast.type === 'error'
      ? 'bg-rose-700 text-white'
      : toast.type === 'info'
        ? 'bg-slate-800 text-white'
        : 'bg-emerald-700 text-white';

  const Icon =
    toast.type === 'error'
      ? AlertCircle
      : toast.type === 'info'
        ? Info
        : CheckCircle2;

  return (
    <div
      className="pointer-events-none fixed left-0 right-0 top-[76px] z-50 flex justify-center px-4"
      role="status"
      aria-live="polite"
    >
      <div
        className={`animate-slide-up pointer-events-auto flex max-w-md items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-bold shadow-float ${styles}`}
      >
        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={dismissToast}
          className="ml-1 rounded-full p-1 opacity-80 hover:opacity-100"
          aria-label="Tutup notifikasi"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
