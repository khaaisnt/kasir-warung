import { useState } from 'react';
import {
  CalendarDays,
  PlusCircle,
  Settings2,
  ShoppingBag,
  Trash2,
  Wallet,
  Banknote,
} from 'lucide-react';
import { ExpenseCategory, ExpenseSource } from '../types';
import { useApp } from '../context/AppContext';
import { CurrencyInput } from '../components/CurrencyInput';
import { CapitalModal } from '../components/CapitalModal';
import { formatRupiah } from '../utils/currency';
import { formatIndonesianDate, formatTime } from '../utils/date';

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Bahan Baku',
  'Gas & Kemasan',
  'Lainnya',
];

const QUICK_EXPENSE_TITLES = [
  'Ayam & Daging',
  'Sayuran & Bumbu',
  'Beras',
  'Minyak Goreng',
  'Gas LPG 3kg',
  'Plastik & Kotak',
  'Es Batu',
  'Telur',
];

export function BelanjaPage() {
  const {
    selectedDate,
    setSelectedDate,
    todayDate,
    capitalBalance,
    setCapitalBalance,
    addCapitalBalance,
    dayExpenses,
    dailySummary,
    addExpense,
    deleteExpense,
    requestConfirm,
  } = useApp();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState(0);
  const [category, setCategory] = useState<ExpenseCategory>('Bahan Baku');
  const [source, setSource] = useState<ExpenseSource>('MODAL_PAGI');
  const [titleError, setTitleError] = useState('');
  const [amountError, setAmountError] = useState('');
  const [isCapitalOpen, setIsCapitalOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let valid = true;

    if (!title.trim()) {
      setTitleError('Mohon tulis nama barang belanjaan');
      valid = false;
    } else {
      setTitleError('');
    }

    if (amount <= 0) {
      setAmountError('Mohon masukkan nominal lebih dari Rp 0');
      valid = false;
    } else {
      setAmountError('');
    }

    if (!valid) return;

    addExpense({
      title: title.trim(),
      category,
      amount,
      source,
      business_date: selectedDate,
    });

    setTitle('');
    setAmount(0);
    setTitleError('');
    setAmountError('');
  };

  const handleDelete = (
    id: string,
    expTitle: string,
    expAmount: number,
    expSource: ExpenseSource
  ) => {
    const impactMsg =
      expSource === 'MODAL_PAGI'
        ? `Nominal ${formatRupiah(expAmount)} akan dikembalikan ke Saldo Modal warung.`
        : `Estimasi uang tunai di laci akan terkoreksi otomatis.`;
    requestConfirm({
      title: 'Hapus Catatan Belanja?',
      message: `Catatan "${expTitle}" sebesar ${formatRupiah(expAmount)} akan dihapus. ${impactMsg}`,
      confirmLabel: 'Ya, Hapus',
      onConfirm: () => deleteExpense(id),
    });
  };

  return (
    <div className="space-y-5 pb-28">
      {/* Header Tanggal & Total Belanja */}
      <div className="rounded-3xl bg-gradient-to-br from-rose-600 to-amber-600 p-5 text-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-rose-100">
              Total Belanja
            </p>
            <p className="mt-1 text-3xl font-extrabold tabular-nums">
              {formatRupiah(dailySummary.totalExpenses)}
            </p>
          </div>
          <label className="relative flex cursor-pointer items-center gap-2 rounded-2xl bg-white/15 px-3 py-2 text-xs font-bold backdrop-blur">
            <CalendarDays className="h-4 w-4" />
            <span>
              {selectedDate === todayDate
                ? 'Hari Ini'
                : formatIndonesianDate(selectedDate, { short: true })}
            </span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              aria-label="Pilih tanggal belanja"
            />
          </label>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/20 pt-3 text-xs">
          <div className="rounded-2xl bg-white/15 px-3 py-2">
            <span className="block font-medium text-rose-100">
              Dari Saldo Modal
            </span>
            <span className="text-base font-extrabold tabular-nums">
              {formatRupiah(dailySummary.morningCapitalExpenses)}
            </span>
          </div>
          <div className="rounded-2xl bg-white/15 px-3 py-2">
            <span className="block font-medium text-rose-100">
              Dari Laci Kasir
            </span>
            <span className="text-base font-extrabold tabular-nums">
              {formatRupiah(dailySummary.cashDrawerExpenses)}
            </span>
          </div>
        </div>

        {/* Sisa Saldo Modal Selamanya */}
        <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-black/20 px-3.5 py-2.5">
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wide text-rose-100">
              Sisa Saldo Modal (Selamanya)
            </span>
            <span className="text-base font-extrabold tabular-nums">
              {formatRupiah(capitalBalance)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCapitalOpen(true)}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl bg-white px-3 text-xs font-extrabold text-rose-700 shadow-sm transition hover:bg-rose-50 active:scale-95"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Atur Modal
          </button>
        </div>
      </div>

      {/* Form Catat Belanja */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-card"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Catat Belanja Baru
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Otomatis tersimpan untuk tanggal{' '}
              {formatIndonesianDate(selectedDate, { short: true })}
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="expense-title-input"
            className="mb-1.5 block text-sm font-bold text-slate-700"
          >
            Nama Belanjaan
          </label>
          <input
            id="expense-title-input"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (titleError && e.target.value.trim()) setTitleError('');
            }}
            placeholder="Contoh: Beli ayam 2 kg, Gas 3 kg"
            className={`min-h-[52px] w-full rounded-2xl border-2 bg-white px-4 text-base font-semibold text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 ${
              titleError ? 'border-rose-500' : 'border-slate-200'
            }`}
          />
          {titleError && (
            <p className="mt-1 text-xs font-semibold text-rose-600">
              {titleError}
            </p>
          )}
          <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
            {QUICK_EXPENSE_TITLES.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setTitle(preset);
                  setTitleError('');
                  if (preset === 'Gas LPG 3kg' || preset === 'Plastik & Kotak') {
                    setCategory('Gas & Kemasan');
                  } else {
                    setCategory('Bahan Baku');
                  }
                }}
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 active:scale-95"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <CurrencyInput
          id="expense-amount-input"
          label="Jumlah Uang Belanja"
          value={amount}
          onChange={(val) => {
            setAmount(val);
            if (amountError && val > 0) setAmountError('');
          }}
          error={amountError}
        />

        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">Kategori</p>
          <div className="grid grid-cols-3 gap-2">
            {EXPENSE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[48px] rounded-2xl border-2 px-2 text-xs font-bold leading-tight transition active:scale-95 ${
                  category === cat
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">
            Uang Diambil Dari Mana?
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setSource('MODAL_PAGI')}
              className={`flex min-h-[64px] items-start gap-3 rounded-2xl border-2 p-3 text-left transition active:scale-[0.98] ${
                source === 'MODAL_PAGI'
                  ? 'border-blue-600 bg-blue-50 text-blue-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Wallet
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  source === 'MODAL_PAGI' ? 'text-blue-600' : 'text-slate-400'
                }`}
              />
              <div>
                <span className="block text-sm font-extrabold">Saldo Modal</span>
                <span className="block text-xs font-medium text-slate-500">
                  Mengurangi saldo modal selamanya ({formatRupiah(capitalBalance)}),
                  tidak mengurangi uang laci
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSource('LACI_KASIR')}
              className={`flex min-h-[64px] items-start gap-3 rounded-2xl border-2 p-3 text-left transition active:scale-[0.98] ${
                source === 'LACI_KASIR'
                  ? 'border-amber-600 bg-amber-50 text-amber-950'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Banknote
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  source === 'LACI_KASIR' ? 'text-amber-600' : 'text-slate-400'
                }`}
              />
              <div>
                <span className="block text-sm font-extrabold">Laci Kasir</span>
                <span className="block text-xs font-medium text-slate-500">
                  Mengurangi estimasi uang di laci hari ini
                </span>
              </div>
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
        >
          <PlusCircle className="h-5 w-5" />
          Simpan Belanja
        </button>
      </form>

      {/* Daftar Belanja Hari Ini */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">
            Catatan Belanja ({dayExpenses.length})
          </h2>
          {selectedDate !== todayDate && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayDate)}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Kembali ke Hari Ini
            </button>
          )}
        </div>

        {dayExpenses.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-base font-bold text-slate-700">
              Belum ada catatan belanja
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Catat pembelian bahan baku, gas, atau kemasan agar keuntungan
              harian langsung terhitung.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {dayExpenses.map((exp) => (
              <li
                key={exp.id}
                className="flex items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-card"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        exp.source === 'LACI_KASIR'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {exp.source === 'LACI_KASIR'
                        ? 'Laci Kasir'
                        : 'Saldo Modal'}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {exp.category}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {formatTime(exp.created_at)}
                    </span>
                  </div>
                  <h3 className="mt-1.5 truncate text-base font-extrabold text-slate-900">
                    {exp.title}
                  </h3>
                  <p className="mt-0.5 text-lg font-extrabold tabular-nums text-rose-600">
                    {formatRupiah(-exp.amount)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleDelete(exp.id, exp.title, exp.amount, exp.source)
                  }
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 transition hover:bg-rose-100 active:scale-95"
                  aria-label={`Hapus belanja ${exp.title}`}
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <CapitalModal
        isOpen={isCapitalOpen}
        initialMode="add"
        currentBalance={capitalBalance}
        onClose={() => setIsCapitalOpen(false)}
        onSetBalance={setCapitalBalance}
        onAddBalance={addCapitalBalance}
      />
    </div>
  );
}
