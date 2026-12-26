import { useEffect, useState } from 'react';
import { Banknote, CheckCircle2, QrCode, X } from 'lucide-react';
import { CartItem, PaymentMethod } from '../types';
import { formatRupiah } from '../utils/currency';
import { CurrencyInput } from './CurrencyInput';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  total: number;
  onConfirmSale: (
    paymentMethod: PaymentMethod,
    cashReceived?: number
  ) => void;
}

export function CheckoutModal({
  isOpen,
  onClose,
  cart,
  total,
  onConfirmSale,
}: CheckoutModalProps) {
  const [method, setMethod] = useState<PaymentMethod>('TUNAI');
  const [cashReceived, setCashReceived] = useState<number>(0);

  useEffect(() => {
    if (isOpen) {
      setMethod('TUNAI');
      setCashReceived(total);
    }
  }, [isOpen, total]);

  if (!isOpen) return null;

  const isCash = method === 'TUNAI';
  const isCashShort = isCash && cashReceived > 0 && cashReceived < total;
  const changeAmount = isCash ? cashReceived - total : 0;

  const quickCashOptions = Array.from(
    new Set([
      total,
      ...[10000, 20000, 50000, 100000].filter((nom) => nom >= total),
      Math.ceil(total / 5000) * 5000,
      Math.ceil(total / 10000) * 10000,
    ])
  )
    .sort((a, b) => a - b)
    .slice(0, 5);

  const handleComplete = () => {
    if (isCash && cashReceived < total) {
      return;
    }
    onConfirmSale(method, isCash ? cashReceived : undefined);
    onClose();
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-slide-up max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-7 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2
              id="checkout-modal-title"
              className="text-xl font-extrabold text-slate-900"
            >
              Pembayaran
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Periksa total dan pilih cara bayar pembeli
            </p>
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

        {/* Ringkasan item singkat */}
        <div className="mb-4 max-h-36 overflow-y-auto rounded-2xl border border-slate-100 bg-slate-50 p-3">
          <ul className="space-y-1.5 text-sm">
            {cart.map((item) => (
              <li
                key={item.cart_key}
                className="flex items-start justify-between gap-2"
              >
                <span className="font-semibold text-slate-700">
                  {item.qty}x {item.name}
                  {item.menu_id === null && (
                    <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                      Bebas
                    </span>
                  )}
                </span>
                <span className="shrink-0 font-bold tabular-nums text-slate-900">
                  {formatRupiah(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Total Tagihan */}
        <div className="mb-4 flex items-center justify-between rounded-2xl bg-emerald-50 px-4 py-3.5 ring-1 ring-emerald-200">
          <span className="text-sm font-bold text-emerald-800">
            Total Tagihan
          </span>
          <span className="text-3xl font-extrabold tabular-nums text-emerald-700">
            {formatRupiah(total)}
          </span>
        </div>

        {/* Metode Bayar */}
        <div className="mb-4">
          <p className="mb-2 text-sm font-bold text-slate-700">
            Metode Pembayaran
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMethod('TUNAI')}
              className={`flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border-2 px-3 text-base font-extrabold transition active:scale-95 ${
                method === 'TUNAI'
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Banknote className="h-6 w-6" />
              TUNAI
            </button>
            <button
              type="button"
              onClick={() => setMethod('QRIS')}
              className={`flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border-2 px-3 text-base font-extrabold transition active:scale-95 ${
                method === 'QRIS'
                  ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <QrCode className="h-6 w-6" />
              QRIS
            </button>
          </div>
        </div>

        {/* Uang Tunai & Kembalian */}
        {isCash ? (
          <div className="mb-5 space-y-3">
            <CurrencyInput
              id="cash-received-input"
              label="Uang Diterima dari Pembeli"
              value={cashReceived}
              onChange={setCashReceived}
            />
            <div className="flex flex-wrap gap-2">
              {quickCashOptions.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setCashReceived(amount)}
                  className={`min-h-[40px] rounded-xl border px-3 text-xs font-bold tabular-nums transition active:scale-95 ${
                    cashReceived === amount
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {amount === total ? 'Uang Pas' : formatRupiah(amount)}
                </button>
              ))}
            </div>

            <div
              className={`flex items-center justify-between rounded-2xl px-4 py-3 ${
                isCashShort || cashReceived === 0
                  ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                  : 'bg-slate-100 text-slate-900'
              }`}
            >
              <span className="text-sm font-bold">
                {cashReceived < total ? 'Uang Kurang' : 'Kembalian'}
              </span>
              <span className="text-2xl font-extrabold tabular-nums">
                {formatRupiah(
                  cashReceived < total ? total - cashReceived : changeAmount
                )}
              </span>
            </div>
          </div>
        ) : (
          <div className="mb-5 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm font-medium text-blue-900">
            Pastikan pembayaran QRIS sebesar{' '}
            <strong className="font-extrabold tabular-nums">
              {formatRupiah(total)}
            </strong>{' '}
            sudah masuk di HP/notifikasi Anda sebelum menyimpan.
            <p className="mt-1 text-xs text-blue-700">
              Uang QRIS dicatat terpisah dan tidak menambah estimasi uang tunai
              di laci.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={handleComplete}
          disabled={isCash && cashReceived < total}
          className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-lg font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
        >
          <CheckCircle2 className="h-6 w-6" />
          Selesai & Simpan
        </button>
      </div>
    </div>
  );
}
