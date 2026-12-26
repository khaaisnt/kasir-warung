import { CheckCircle2 } from 'lucide-react';
import { SaleTransaction } from '../types';
import { formatRupiah } from '../utils/currency';
import { formatTime } from '../utils/date';

interface ReceiptModalProps {
  transaction: SaleTransaction | null;
  onClose: () => void;
}

export function ReceiptModal({ transaction, onClose }: ReceiptModalProps) {
  if (!transaction) return null;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-slide-up w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h2
          id="receipt-modal-title"
          className="text-xl font-extrabold text-slate-900"
        >
          Transaksi Tersimpan!
        </h2>
        <p className="mt-1 text-xs font-semibold text-slate-500">
          {formatTime(transaction.created_at)} WIB •{' '}
          {transaction.payment_method === 'TUNAI' ? 'Bayar Tunai' : 'Bayar QRIS'}
        </p>

        <div className="mt-5 space-y-2 rounded-2xl bg-slate-50 p-4 text-left text-sm">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-600">Total Belanja</span>
            <span className="text-lg font-extrabold tabular-nums text-slate-900">
              {formatRupiah(transaction.total_amount)}
            </span>
          </div>
          {transaction.payment_method === 'TUNAI' && (
            <>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-600">
                  Uang Diterima
                </span>
                <span className="font-bold tabular-nums text-slate-800">
                  {formatRupiah(
                    transaction.cash_received ?? transaction.total_amount
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-2">
                <span className="font-bold text-emerald-700">Kembalian</span>
                <span className="text-2xl font-extrabold tabular-nums text-emerald-700">
                  {formatRupiah(transaction.change_amount ?? 0)}
                </span>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 min-h-[54px] w-full rounded-2xl bg-emerald-600 px-5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
        >
          Lanjut Layani Pembeli
        </button>
      </div>
    </div>
  );
}
