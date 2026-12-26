import { useState } from 'react';
import { Minus, Plus, X, PenLine } from 'lucide-react';
import { CurrencyInput } from './CurrencyInput';
import { formatRupiah } from '../utils/currency';

interface CustomPriceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (name: string, price: number, qty: number) => void;
}

const QUICK_NAMES = [
  'Nasi Bungkus',
  'Lauk Satuan',
  'Porsi Khusus',
  'Sayur Tambahan',
  'Minuman Khusus',
];

const QUICK_PRICES = [5000, 10000, 12000, 15000, 20000, 25000];

export function CustomPriceModal({
  isOpen,
  onClose,
  onAdd,
}: CustomPriceModalProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState(0);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const resetAndClose = () => {
    setName('');
    setPrice(0);
    setQty(1);
    setError('');
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (price <= 0) {
      setError('Mohon masukkan harga lebih dari Rp 0');
      return;
    }
    onAdd(name.trim() || 'Harga Bebas', price, qty);
    resetAndClose();
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-price-title"
      onClick={resetAndClose}
    >
      <form
        onSubmit={handleSubmit}
        className="animate-slide-up max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-7 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <PenLine className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="custom-price-title"
                className="text-lg font-extrabold text-slate-900"
              >
                Input Harga Bebas
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Untuk pesanan yang belum ada di daftar menu
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <CurrencyInput
            id="custom-price-input"
            label="Harga Satuan"
            value={price}
            onChange={(val) => {
              setPrice(val);
              if (error && val > 0) setError('');
            }}
            autoFocus
            error={error}
          />

          <div>
            <p className="mb-1.5 text-xs font-bold text-slate-500">
              Pilih cepat nominal:
            </p>
            <div className="grid grid-cols-3 gap-2">
              {QUICK_PRICES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setPrice(preset);
                    setError('');
                  }}
                  className={`min-h-[44px] rounded-xl border text-sm font-bold tabular-nums transition active:scale-95 ${
                    price === preset
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {formatRupiah(preset)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="custom-name-input"
              className="mb-1.5 block text-sm font-bold text-slate-700"
            >
              Nama Pesanan{' '}
              <span className="font-normal text-slate-400">(opsional)</span>
            </label>
            <input
              id="custom-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Nasi Bungkus Lauk Telur"
              className="min-h-[48px] w-full rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-semibold text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
            />
            <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
              {QUICK_NAMES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setName(preset)}
                  className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 active:scale-95"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
            <span className="text-sm font-bold text-slate-700">Jumlah</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition active:scale-95"
                aria-label="Kurangi jumlah"
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="w-8 text-center text-xl font-extrabold tabular-nums text-slate-900">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white transition active:scale-95"
                aria-label="Tambah jumlah"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-sm font-bold text-slate-500">Subtotal</span>
            <span className="text-2xl font-extrabold tabular-nums text-emerald-700">
              {formatRupiah(price * qty)}
            </span>
          </div>

          <button
            type="submit"
            className="min-h-[54px] w-full rounded-2xl bg-emerald-600 px-5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
          >
            Tambah ke Pesanan
          </button>
        </div>
      </form>
    </div>
  );
}
