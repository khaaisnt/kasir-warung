import { AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ConfirmModal() {
  const { confirmDialog, closeConfirm } = useApp();

  if (!confirmDialog) return null;

  const handleConfirm = () => {
    const action = confirmDialog.onConfirm;
    closeConfirm();
    action();
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={closeConfirm}
    >
      <div
        className="animate-slide-up w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>
        <h2
          id="confirm-modal-title"
          className="text-xl font-extrabold text-slate-900"
        >
          {confirmDialog.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {confirmDialog.message}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={closeConfirm}
            className="min-h-[50px] rounded-2xl border-2 border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 active:scale-95"
          >
            {confirmDialog.cancelLabel || 'Batal'}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="min-h-[50px] rounded-2xl bg-rose-600 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 active:scale-95"
          >
            {confirmDialog.confirmLabel || 'Ya, Hapus'}
          </button>
        </div>
      </div>
    </div>
  );
}
