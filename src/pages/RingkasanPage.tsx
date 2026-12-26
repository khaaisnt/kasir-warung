import { useState } from 'react';
import {
  Banknote,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Printer,
  QrCode,
  Receipt,
  ShoppingBag,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { SaleTransaction } from '../types';
import { useApp } from '../context/AppContext';
import { ReceiptModal } from '../components/ReceiptModal';
import { formatRupiah } from '../utils/currency';
import {
  formatIndonesianDate,
  formatTime,
  shiftLocalDate,
} from '../utils/date';
import {
  buildWhatsAppReport,
  copyTextToClipboard,
} from '../utils/whatsapp';

export function RingkasanPage() {
  const {
    shopName,
    selectedDate,
    setSelectedDate,
    todayDate,
    daySales,
    dayExpenses,
    dailySummary,
    deleteSale,
    requestConfirm,
    showToast,
  } = useApp();

  const [expandedSaleId, setExpandedSaleId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [printingSale, setPrintingSale] = useState<SaleTransaction | null>(null);

  const isProfit = dailySummary.netProfit >= 0;
  const isToday = selectedDate === todayDate;

  const handleCopyWA = async () => {
    const report = buildWhatsAppReport(shopName, dailySummary, dayExpenses);
    const ok = await copyTextToClipboard(report);
    if (ok) {
      setCopied(true);
      showToast('Laporan siap ditempel di WhatsApp!');
      window.setTimeout(() => setCopied(false), 2500);
    } else {
      showToast('Gagal menyalin otomatis, coba ulangi', 'error');
    }
  };

  const handleDeleteSale = (saleId: string, amount: number, timeLabel: string) => {
    requestConfirm({
      title: 'Hapus Transaksi Ini?',
      message: `Transaksi pukul ${timeLabel} sebesar ${formatRupiah(amount)} akan dihapus. Keuntungan dan estimasi uang di laci akan terkoreksi otomatis.`,
      confirmLabel: 'Ya, Hapus',
      onConfirm: () => {
        deleteSale(saleId);
        if (expandedSaleId === saleId) setExpandedSaleId(null);
      },
    });
  };

  return (
    <div className="space-y-4 pb-28">
      {/* Pemilih Tanggal Lokal */}
      <div className="flex items-center justify-between gap-2 rounded-3xl border border-slate-200 bg-white p-2 shadow-card">
        <button
          type="button"
          onClick={() => setSelectedDate(shiftLocalDate(selectedDate, -1))}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition hover:bg-slate-200 active:scale-95"
          aria-label="Hari sebelumnya"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <label className="relative flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center px-2 py-1 text-center">
          <span className="flex items-center gap-1.5 text-xs font-bold text-blue-600">
            <CalendarDays className="h-3.5 w-3.5" />
            {isToday ? 'Hari Ini' : 'Tanggal Dipilih'}
          </span>
          <span className="truncate text-sm font-extrabold text-slate-900">
            {formatIndonesianDate(selectedDate)}
          </span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="Pilih tanggal laporan"
          />
        </label>

        <button
          type="button"
          onClick={() => setSelectedDate(shiftLocalDate(selectedDate, 1))}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition hover:bg-slate-200 active:scale-95"
          aria-label="Hari berikutnya"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {!isToday && (
        <button
          type="button"
          onClick={() => setSelectedDate(todayDate)}
          className="w-full rounded-2xl bg-blue-50 py-2.5 text-xs font-bold text-blue-700 ring-1 ring-blue-200 transition hover:bg-blue-100"
        >
          Kembali ke Laporan Hari Ini ({formatIndonesianDate(todayDate, { short: true })})
        </button>
      )}

      {/* Kartu Utama: Keuntungan Hari Ini */}
      <div
        className={`rounded-3xl p-5 text-white shadow-card ${
          isProfit
            ? 'bg-gradient-to-br from-emerald-600 to-teal-700'
            : 'bg-gradient-to-br from-amber-600 to-rose-600'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/85">
              Keuntungan Hari Ini
            </p>
            <p className="mt-1.5 text-3xl font-extrabold tabular-nums tracking-tight sm:text-4xl">
              {formatRupiah(dailySummary.netProfit)}
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            {isProfit ? (
              <TrendingUp className="h-7 w-7" />
            ) : (
              <TrendingDown className="h-7 w-7" />
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
            {isProfit
              ? dailySummary.totalSales === 0 && dailySummary.totalExpenses === 0
                ? 'Belum ada catatan'
                : 'Alhamdulillah, Untung'
              : 'Belum Balik Modal'}
          </span>
          <span className="text-xs font-medium text-white/85 tabular-nums">
            {formatRupiah(dailySummary.totalSales)} −{' '}
            {formatRupiah(dailySummary.totalExpenses)}
          </span>
        </div>
      </div>

      {/* Kartu Estimasi Uang Tunai di Laci */}
      <div className="rounded-3xl border-2 border-slate-900 bg-white p-5 shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-500">
              <Wallet className="h-4 w-4 text-slate-700" />
              Estimasi Uang Tunai di Laci
            </p>
            <p
              className={`mt-1.5 text-3xl font-extrabold tabular-nums ${
                dailySummary.expectedCashInDrawer < 0
                  ? 'text-rose-600'
                  : 'text-slate-900'
              }`}
            >
              {formatRupiah(dailySummary.expectedCashInDrawer)}
            </p>
          </div>
        </div>
        <div className="mt-3 rounded-2xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-600">
          Rumus: Penjualan Tunai (
          <span className="font-bold tabular-nums text-emerald-700">
            {formatRupiah(dailySummary.totalCashSales)}
          </span>
          ) − Belanja Laci Kasir (
          <span className="font-bold tabular-nums text-amber-700">
            {formatRupiah(dailySummary.cashDrawerExpenses)}
          </span>
          )
        </div>
        <p className="mt-2 text-[11px] font-medium text-slate-500">
          *Belum termasuk uang kembalian awal (modal receh) yang ditaruh di laci
          pagi hari.
        </p>
      </div>

      {/* Rincian Angka Pemasukan & Belanja */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl border border-emerald-100 bg-white p-4 shadow-card">
          <div className="flex items-center gap-2 text-emerald-700">
            <Banknote className="h-5 w-5" />
            <span className="text-xs font-bold">Penjualan Tunai</span>
          </div>
          <p className="mt-2 text-xl font-extrabold tabular-nums text-slate-900">
            {formatRupiah(dailySummary.totalCashSales)}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            {dailySummary.cashTransactionCount} transaksi
          </p>
        </div>

        <div className="rounded-3xl border border-blue-100 bg-white p-4 shadow-card">
          <div className="flex items-center gap-2 text-blue-700">
            <QrCode className="h-5 w-5" />
            <span className="text-xs font-bold">Penjualan QRIS</span>
          </div>
          <p className="mt-2 text-xl font-extrabold tabular-nums text-slate-900">
            {formatRupiah(dailySummary.totalQrisSales)}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            {dailySummary.qrisTransactionCount} transaksi
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-center gap-2 text-emerald-700">
            <Receipt className="h-5 w-5" />
            <span className="text-xs font-bold">Total Pemasukan</span>
          </div>
          <p className="mt-2 text-xl font-extrabold tabular-nums text-emerald-700">
            {formatRupiah(dailySummary.totalSales)}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            {dailySummary.transactionCount} transaksi •{' '}
            {dailySummary.totalItemsSold} porsi
          </p>
        </div>

        <div className="rounded-3xl border border-rose-100 bg-white p-4 shadow-card">
          <div className="flex items-center gap-2 text-rose-600">
            <ShoppingBag className="h-5 w-5" />
            <span className="text-xs font-bold">Total Belanja</span>
          </div>
          <p className="mt-2 text-xl font-extrabold tabular-nums text-rose-600">
            {formatRupiah(dailySummary.totalExpenses)}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-slate-500 tabular-nums">
            Modal {formatRupiah(dailySummary.morningCapitalExpenses)} • Laci{' '}
            {formatRupiah(dailySummary.cashDrawerExpenses)}
          </p>
        </div>
      </div>

      {/* Tombol Salin Laporan WA */}
      <button
        type="button"
        onClick={handleCopyWA}
        className={`flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 text-base font-extrabold text-white shadow-sm transition active:scale-[0.99] ${
          copied
            ? 'bg-emerald-700'
            : 'bg-emerald-600 hover:bg-emerald-700'
        }`}
      >
        {copied ? (
          <>
            <Check className="h-5 w-5" />
            Laporan Berhasil Disalin!
          </>
        ) : (
          <>
            <Copy className="h-5 w-5" />
            Salin Laporan WA
          </>
        )}
      </button>

      {/* Riwayat Transaksi */}
      <section className="pt-2">
        <h2 className="mb-3 text-base font-extrabold text-slate-900">
          Riwayat Transaksi ({daySales.length})
        </h2>

        {daySales.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-base font-bold text-slate-700">
              Belum ada transaksi penjualan
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Buka tab Kasir untuk mulai mencatat pesanan pembeli hari ini.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {daySales.map((sale) => {
              const isExpanded = expandedSaleId === sale.id;
              const timeLabel = formatTime(sale.created_at);
              const itemSummary = sale.items
                .map((it) => `${it.qty}x ${it.name}`)
                .join(', ');

              return (
                <li
                  key={sale.id}
                  className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card"
                >
                  <div className="flex items-center justify-between gap-2 p-4">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSaleId(isExpanded ? null : sale.id)
                      }
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            sale.payment_method === 'TUNAI'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {sale.payment_method}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {timeLabel} WIB
                        </span>
                      </div>
                      <p className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
                        {formatRupiah(sale.total_amount)}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-slate-500">
                        <span className="truncate">{itemSummary}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                        )}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteSale(sale.id, sale.total_amount, timeLabel)
                      }
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 transition hover:bg-rose-100 active:scale-95"
                      aria-label={`Hapus transaksi ${timeLabel}`}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-sm">
                      <ul className="space-y-1.5">
                        {sale.items.map((item, idx) => (
                          <li
                            key={`${sale.id}_${idx}`}
                            className="flex items-start justify-between gap-2"
                          >
                            <span className="font-semibold text-slate-700">
                              {item.qty}x {item.name}
                              {item.menu_id === null && (
                                <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                  Bebas
                                </span>
                              )}
                              <span className="block text-xs font-normal text-slate-500 tabular-nums">
                                @ {formatRupiah(item.price)}
                              </span>
                            </span>
                            <span className="font-bold tabular-nums text-slate-900">
                              {formatRupiah(item.subtotal)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      {sale.payment_method === 'TUNAI' &&
                        sale.cash_received !== undefined && (
                          <div className="mt-3 space-y-1 border-t border-slate-200 pt-2 text-xs font-semibold text-slate-600">
                            <div className="flex justify-between">
                              <span>Uang Diterima</span>
                              <span className="tabular-nums text-slate-800">
                                {formatRupiah(sale.cash_received)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Kembalian</span>
                              <span className="tabular-nums text-emerald-700">
                                {formatRupiah(sale.change_amount ?? 0)}
                              </span>
                            </div>
                          </div>
                        )}
                      <button
                        type="button"
                        onClick={() => setPrintingSale(sale)}
                        className="mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-extrabold text-slate-800 transition hover:bg-slate-100 active:scale-[0.99]"
                      >
                        <Printer className="h-4 w-4" />
                        Cetak Ulang Struk (58mm)
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ReceiptModal
        transaction={printingSale}
        onClose={() => setPrintingSale(null)}
        title="Struk Transaksi"
        closeLabel="Tutup"
      />
    </div>
  );
}
