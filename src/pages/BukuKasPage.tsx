import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  PlusCircle,
  Printer,
  QrCode,
  Receipt,
  Settings2,
  ShoppingBag,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { ExpenseRecord, SaleTransaction } from '../types';
import { useApp } from '../context/AppContext';
import { ReceiptModal } from '../components/ReceiptModal';
import { CapitalModal, CapitalModalMode } from '../components/CapitalModal';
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

type CashbookFilter = 'semua' | 'masuk' | 'keluar';

type CashbookEntry =
  | { kind: 'sale'; created_at: string; data: SaleTransaction }
  | { kind: 'expense'; created_at: string; data: ExpenseRecord };

export function BukuKasPage() {
  const {
    shopName,
    selectedDate,
    setSelectedDate,
    todayDate,
    capitalBalance,
    capitalConfigured,
    capitalUpdatedAt,
    setCapitalBalance,
    addCapitalBalance,
    daySales,
    dayExpenses,
    dailySummary,
    deleteSale,
    deleteExpense,
    requestConfirm,
    showToast,
  } = useApp();

  const [filter, setFilter] = useState<CashbookFilter>('semua');
  const [expandedSaleId, setExpandedSaleId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [printingSale, setPrintingSale] = useState<SaleTransaction | null>(null);
  const [capitalModalState, setCapitalModalState] = useState<{
    open: boolean;
    mode: CapitalModalMode;
  }>({ open: false, mode: 'add' });

  const isProfit = dailySummary.netProfit >= 0;
  const isToday = selectedDate === todayDate;

  // Gabungkan pemasukan & pengeluaran harian secara kronologis (terbaru di atas)
  const entries = useMemo<CashbookEntry[]>(() => {
    const merged: CashbookEntry[] = [];
    if (filter === 'semua' || filter === 'masuk') {
      for (const s of daySales) {
        merged.push({ kind: 'sale', created_at: s.created_at, data: s });
      }
    }
    if (filter === 'semua' || filter === 'keluar') {
      for (const e of dayExpenses) {
        merged.push({ kind: 'expense', created_at: e.created_at, data: e });
      }
    }
    return merged.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [daySales, dayExpenses, filter]);

  const handleCopyWA = async () => {
    const report = buildWhatsAppReport(
      shopName,
      dailySummary,
      dayExpenses,
      capitalBalance
    );
    const ok = await copyTextToClipboard(report);
    if (ok) {
      setCopied(true);
      showToast('Laporan Buku Kas siap ditempel di WhatsApp!');
      window.setTimeout(() => setCopied(false), 2500);
    } else {
      showToast('Gagal menyalin otomatis, coba ulangi', 'error');
    }
  };

  const handleDeleteSale = (
    saleId: string,
    amount: number,
    timeLabel: string
  ) => {
    requestConfirm({
      title: 'Hapus Pemasukan Ini?',
      message: `Transaksi pukul ${timeLabel} sebesar ${formatRupiah(amount)} akan dihapus. Angka keuntungan dan estimasi uang di laci akan terkoreksi otomatis.`,
      confirmLabel: 'Ya, Hapus',
      onConfirm: () => {
        deleteSale(saleId);
        if (expandedSaleId === saleId) setExpandedSaleId(null);
      },
    });
  };

  const handleDeleteExpense = (exp: ExpenseRecord) => {
    const impactText =
      exp.source === 'MODAL_PAGI'
        ? `Nominal ${formatRupiah(exp.amount)} akan dikembalikan ke Saldo Modal warung.`
        : `Estimasi uang tunai di laci hari ini akan terkoreksi otomatis.`;

    requestConfirm({
      title: 'Hapus Pengeluaran Ini?',
      message: `Catatan belanja "${exp.title}" (${formatRupiah(exp.amount)}) akan dihapus. ${impactText}`,
      confirmLabel: 'Ya, Hapus',
      onConfirm: () => deleteExpense(exp.id),
    });
  };

  const capitalUpdatedLabel = capitalUpdatedAt
    ? `${formatIndonesianDate(
        `${new Date(capitalUpdatedAt).getFullYear()}-${String(
          new Date(capitalUpdatedAt).getMonth() + 1
        ).padStart(2, '0')}-${String(
          new Date(capitalUpdatedAt).getDate()
        ).padStart(2, '0')}`,
        { short: true }
      )} • ${formatTime(capitalUpdatedAt)}`
    : null;

  return (
    <div className="space-y-4 pb-28">
      {/* Kartu Saldo Modal Warung (Selamanya / Tidak Reset Harian) */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-blue-900 p-5 text-white shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                Saldo Modal Warung
              </p>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-blue-100">
                Selamanya
              </span>
            </div>
            <p
              className={`mt-1.5 text-3xl font-extrabold tabular-nums tracking-tight sm:text-4xl ${
                capitalBalance < 0 ? 'text-rose-300' : 'text-white'
              }`}
            >
              {formatRupiah(capitalBalance)}
            </p>
            <p className="mt-1 text-[11px] font-medium text-blue-200/90">
              {capitalConfigured
                ? 'Otomatis berkurang saat belanja pakai Saldo Modal.'
                : 'Belum diatur. Tekan Atur Saldo untuk memasukkan modal awal Anda.'}
            </p>
            {capitalUpdatedLabel && (
              <p className="mt-1 text-[10px] font-medium text-blue-300/80">
                Diperbarui: {capitalUpdatedLabel} WIB
              </p>
            )}
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <Wallet className="h-6 w-6" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setCapitalModalState({ open: true, mode: 'add' })}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl bg-emerald-500 px-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-400 active:scale-95"
          >
            <PlusCircle className="h-4 w-4" />
            Tambah Modal
          </button>
          <button
            type="button"
            onClick={() => setCapitalModalState({ open: true, mode: 'set' })}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl bg-white/15 px-3 text-xs font-extrabold text-white transition hover:bg-white/25 active:scale-95"
          >
            <Settings2 className="h-4 w-4" />
            Atur Saldo
          </button>
        </div>
      </div>

      {/* Pemilih Tanggal Lokal untuk Buku Kas Harian */}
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
            {isToday ? 'Buku Kas Hari Ini' : 'Tanggal Dipilih'}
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
            aria-label="Pilih tanggal Buku Kas"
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
          Kembali ke Buku Kas Hari Ini (
          {formatIndonesianDate(todayDate, { short: true })})
        </button>
      )}

      {/* Kartu Keuntungan Bersih Harian */}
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
              Selisih Kas (Untung Bersih)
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

      {/* Estimasi Uang Tunai di Laci */}
      <div className="rounded-3xl border-2 border-slate-900 bg-white p-4 shadow-card">
        <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-500">
          <Banknote className="h-4 w-4 text-slate-700" />
          Estimasi Uang Tunai di Laci
        </p>
        <p
          className={`mt-1 text-2xl font-extrabold tabular-nums ${
            dailySummary.expectedCashInDrawer < 0
              ? 'text-rose-600'
              : 'text-slate-900'
          }`}
        >
          {formatRupiah(dailySummary.expectedCashInDrawer)}
        </p>
        <div className="mt-2 rounded-2xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
          Tunai (
          <span className="font-bold tabular-nums text-emerald-700">
            {formatRupiah(dailySummary.totalCashSales)}
          </span>
          ) − Belanja Laci (
          <span className="font-bold tabular-nums text-amber-700">
            {formatRupiah(dailySummary.cashDrawerExpenses)}
          </span>
          )
        </div>
      </div>

      {/* Ringkasan Angka Pemasukan & Pengeluaran */}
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
            <span className="text-xs font-bold">Total Pengeluaran</span>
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
        className={`flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 text-base font-extrabold text-white shadow-sm transition active:scale-[0.99] ${
          copied ? 'bg-emerald-700' : 'bg-emerald-600 hover:bg-emerald-700'
        }`}
      >
        {copied ? (
          <>
            <Check className="h-5 w-5" />
            Laporan Buku Kas Disalin!
          </>
        ) : (
          <>
            <Copy className="h-5 w-5" />
            Salin Laporan WA
          </>
        )}
      </button>

      {/* Catatan Rinci Buku Kas (Pemasukan & Pengeluaran) */}
      <section className="pt-2">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-slate-900">
            Catatan Rinci Harian
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            {daySales.length + dayExpenses.length} catatan
          </span>
        </div>

        {/* Filter Mutasi Buku Kas */}
        <div className="mb-3 grid grid-cols-3 gap-2">
          {(
            [
              {
                id: 'semua',
                label: `Semua (${daySales.length + dayExpenses.length})`,
              },
              { id: 'masuk', label: `Masuk (${daySales.length})` },
              { id: 'keluar', label: `Keluar (${dayExpenses.length})` },
            ] as { id: CashbookFilter; label: string }[]
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[44px] rounded-2xl border-2 px-2 text-xs font-extrabold transition active:scale-95 ${
                  active
                    ? tab.id === 'masuk'
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : tab.id === 'keluar'
                        ? 'border-rose-600 bg-rose-600 text-white'
                        : 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {entries.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-base font-bold text-slate-700">
              {filter === 'masuk'
                ? 'Belum ada pemasukan'
                : filter === 'keluar'
                  ? 'Belum ada pengeluaran'
                  : 'Buku kas hari ini masih kosong'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Catat penjualan di tab Kasir atau belanja di tab Belanja agar
              otomatis tercatat di sini.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {entries.map((entry) => {
              if (entry.kind === 'sale') {
                const sale = entry.data;
                const isExpanded = expandedSaleId === sale.id;
                const timeLabel = formatTime(sale.created_at);
                const itemSummary = sale.items
                  .map((it) => `${it.qty}x ${it.name}`)
                  .join(', ');

                return (
                  <li
                    key={`sale_${sale.id}`}
                    className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-card"
                  >
                    <div className="flex items-center justify-between gap-2 p-4">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSaleId(isExpanded ? null : sale.id)
                        }
                        className="flex min-w-0 flex-1 items-start gap-3 text-left"
                      >
                        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                          <ArrowDownLeft className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                              Masuk
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                sale.payment_method === 'TUNAI'
                                  ? 'bg-slate-100 text-slate-700'
                                  : 'bg-blue-100 text-blue-800'
                              }`}
                            >
                              {sale.payment_method}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-400">
                              {timeLabel} WIB
                            </span>
                          </div>
                          <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-700">
                            +{formatRupiah(sale.total_amount)}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-slate-500">
                            <span className="truncate">{itemSummary}</span>
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                            )}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteSale(
                            sale.id,
                            sale.total_amount,
                            timeLabel
                          )
                        }
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 transition hover:bg-rose-100 active:scale-95"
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
              }

              // Baris Pengeluaran (Belanja)
              const exp = entry.data;
              const timeLabel = formatTime(exp.created_at);
              return (
                <li
                  key={`exp_${exp.id}`}
                  className="flex items-center justify-between gap-2 rounded-3xl border border-rose-100 bg-white p-4 shadow-card"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                      <ArrowUpRight className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200">
                          Keluar
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            exp.source === 'LACI_KASIR'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {exp.source === 'LACI_KASIR'
                            ? 'Laci Kasir'
                            : 'Saldo Modal'}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400">
                          {timeLabel} WIB
                        </span>
                      </div>
                      <h3 className="mt-1 truncate text-sm font-extrabold text-slate-900">
                        {exp.title}
                      </h3>
                      <p className="text-xl font-extrabold tabular-nums text-rose-600">
                        {formatRupiah(-exp.amount)}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {exp.category} •{' '}
                        {exp.source === 'LACI_KASIR'
                          ? 'Mengurangi uang di laci'
                          : 'Mengurangi Saldo Modal'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteExpense(exp)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 transition hover:bg-rose-100 active:scale-95"
                    aria-label={`Hapus belanja ${exp.title}`}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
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

      <CapitalModal
        isOpen={capitalModalState.open}
        initialMode={capitalModalState.mode}
        currentBalance={capitalBalance}
        onClose={() =>
          setCapitalModalState((prev) => ({ ...prev, open: false }))
        }
        onSetBalance={setCapitalBalance}
        onAddBalance={addCapitalBalance}
      />
    </div>
  );
}
