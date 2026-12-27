import { useEffect, useState } from 'react';
import { PlusCircle, Settings2, Wallet, X } from 'lucide-react';
import { CurrencyInput } from './CurrencyInput';
import { formatRupiah } from '../utils/currency';

export type CapitalModalMode = 'add' | 'set';

interface CapitalModalProps {
  isOpen: boolean;
  initialMode?: CapitalModalMode;
  currentBalance: number;
  onClose: () => void;
  onSetBalance: (amount: number) => void;
  onAddBalance: (amount: number) => void;
}

const QUICK_AMOUNTS = [100000, 200000, 500000, 1000000];

export function CapitalModal({
  isOpen,
  initialMode = 'add',
  currentBalance,
  onClose,
  onSetBalance,
  onAddBalance,
}: CapitalModalProps) {
  const [mode, setMode] = useState<CapitalModalMode>(initialMode);
  const [amount, setAmount] = useState<number>(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setAmount(initialMode === 'set' ? Math.max(0, currentBalance) : 0);
      setError('');
    }
  }, [isOpen, initialMode, currentBalance]);

  if (!isOpen) return null;

  const previewBalance =
    mode === 'add' ? currentBalance + amount : amount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'add' && amount <= 0) {
      setError('Masukkan nominal tambahan modal lebih dari Rp 0');
      return;
    }
    if (mode === 'add') {
      onAddBalance(amount);
    } else {
      onSetBalance(amount);
    }
    onClose();
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="capital-modal-title"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="animate-slide-up max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-7 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="capital-modal-title"
                className="text-lg font-extrabold text-slate-900"
              >
                Kelola Saldo Modal
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Saldo ini tersimpan selamanya (tidak reset harian)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('add');
              setAmount(0);
              setError('');
            }}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition ${
              mode === 'add'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500'
            }`}
          >
            <PlusCircle className="h-4 w-4 text-emerald-600" />
            Tambah Modal
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('set');
              setAmount(Math.max(0, currentBalance));
              setError('');
            }}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition ${
              mode === 'set'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500'
            }`}
          >
            <Settings2 className="h-4 w-4 text-blue-600" />
            Atur Ulang Saldo
          </button>
        </div>

        <div className="mb-4 rounded-2xl bg-slate-50 px-4 py-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-500">
              Saldo Modal Saat Ini
            </span>
            <span
              className={`text-sm font-extrabold tabular-nums ${
                currentBalance < 0 ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {formatRupiah(currentBalance)}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <CurrencyInput
            id="capital-amount-input"
            label={
              mode === 'add'
                ? 'Nominal Tambahan Modal'
                : 'Nominal Saldo Modal Sekarang'
            }
            value={amount}
            onChange={(val) => {
              setAmount(val);
              if (error) setError('');
            }}
            autoFocus
            error={error}
          />

          <div className="grid grid-cols-2 gap-2">
            {QUICK_AMOUNTS.map((nom) => (
              <button
                key={nom}
                type="button"
                onClick={() => {
                  setAmount(nom);
                  setError('');
                }}
                className={`min-h-[42px] rounded-xl border text-xs font-bold tabular-nums transition active:scale-95 ${
                  amount === nom
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {formatRupiah(nom)}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-blue-50 px-4 py-3 ring-1 ring-blue-200">
            <span className="text-xs font-bold text-blue-900">
              Saldo Modal Setelah Disimpan
            </span>
            <span
              className={`text-xl font-extrabold tabular-nums ${
                previewBalance < 0 ? 'text-rose-600' : 'text-blue-700'
              }`}
            >
              {formatRupiah(previewBalance)}
            </span>
          </div>

          <button
            type="submit"
            className="min-h-[54px] w-full rounded-2xl bg-emerald-600 px-5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
          >
            {mode === 'add' ? 'Simpan Tambahan Modal' : 'Simpan Saldo Modal'}
          </button>
        </div>
      </form>
    </div>
  );
}
