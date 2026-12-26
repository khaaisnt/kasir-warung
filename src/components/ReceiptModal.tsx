import { createPortal } from 'react-dom';
import { CheckCircle2, Printer } from 'lucide-react';
import { SaleTransaction } from '../types';
import { useApp } from '../context/AppContext';
import { formatRupiah } from '../utils/currency';
import { formatTime } from '../utils/date';
import { ThermalReceipt } from './ThermalReceipt';

interface ReceiptModalProps {
  transaction: SaleTransaction | null;
  onClose: () => void;
  title?: string;
  closeLabel?: string;
}

export function ReceiptModal({
  transaction,
  onClose,
  title = 'Transaksi Tersimpan!',
  closeLabel = 'Lanjut Layani Pembeli',
}: ReceiptModalProps) {
  const { shopName } = useApp();

  if (!transaction) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <div
        className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-modal-title"
        onClick={onClose}
      >
        <div
          className="animate-slide-up flex max-h-[92vh] w-full max-w-sm flex-col rounded-3xl bg-white p-5 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header status */}
          <div className="shrink-0 text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2
              id="receipt-modal-title"
              className="text-lg font-extrabold text-slate-900"
            >
              {title}
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-slate-500">
              {formatTime(transaction.created_at)} WIB •{' '}
              {transaction.payment_method === 'TUNAI'
                ? 'Bayar Tunai'
                : 'Bayar QRIS'}
            </p>

            {/* Sorotan Kembalian untuk transaksi tunai */}
            {transaction.payment_method === 'TUNAI' &&
              transaction.cash_received !== undefined && (
                <div className="mt-3 flex items-center justify-between rounded-2xl bg-emerald-50 px-4 py-2.5 ring-1 ring-emerald-200">
                  <span className="text-xs font-bold text-emerald-800">
                    Kembalian
                  </span>
                  <span className="text-xl font-extrabold tabular-nums text-emerald-700">
                    {formatRupiah(transaction.change_amount ?? 0)}
                  </span>
                </div>
              )}
          </div>

          {/* Preview Struk Thermal 58mm */}
          <div className="my-4 min-h-0 flex-1 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-100 p-3">
            <div className="overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-slate-200">
              <ThermalReceipt transaction={transaction} shopName={shopName} />
            </div>
            <p className="mt-2 text-center text-[11px] font-medium text-slate-500">
              Pratinjau ukuran kertas thermal 58mm
            </p>
          </div>

          {/* Tombol Aksi */}
          <div className="shrink-0 space-y-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 text-base font-extrabold text-white shadow-sm transition hover:bg-slate-800 active:scale-95"
            >
              <Printer className="h-5 w-5" />
              Cetak Struk (58mm)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[50px] w-full rounded-2xl bg-emerald-600 px-5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
            >
              {closeLabel}
            </button>
          </div>
        </div>
      </div>

      {/* Salinan khusus print yang dipasang langsung di body */}
      {createPortal(
        <div id="thermal-print-area">
          <ThermalReceipt transaction={transaction} shopName={shopName} />
        </div>,
        document.body
      )}
    </>
  );
}
