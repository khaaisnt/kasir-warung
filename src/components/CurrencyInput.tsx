import { X } from 'lucide-react';
import { formatThousands, parseRupiahInput } from '../utils/currency';

interface CurrencyInputProps {
  id?: string;
  label?: string;
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  autoFocus?: boolean;
  size?: 'md' | 'lg';
  error?: string;
}

export function CurrencyInput({
  id,
  label,
  value,
  onChange,
  placeholder = '0',
  autoFocus = false,
  size = 'lg',
  error,
}: CurrencyInputProps) {
  const displayValue = formatThousands(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseRupiahInput(e.target.value);
    // Batas wajar 999.999.999 agar tidak overflow
    onChange(Math.min(parsed, 999_999_999));
  };

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-bold text-slate-700"
        >
          {label}
        </label>
      )}
      <div
        className={`flex items-center rounded-2xl border-2 bg-white px-4 transition focus-within:border-emerald-600 focus-within:ring-4 focus-within:ring-emerald-100 ${
          error ? 'border-rose-500' : 'border-slate-200'
        } ${size === 'lg' ? 'min-h-[56px]' : 'min-h-[48px]'}`}
      >
        <span
          className={`mr-2 select-none font-extrabold text-slate-400 ${
            size === 'lg' ? 'text-xl' : 'text-lg'
          }`}
        >
          Rp
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          pattern="[0-9.]*"
          autoComplete="off"
          autoFocus={autoFocus}
          value={displayValue}
          onChange={handleChange}
          placeholder={placeholder}
          className={`w-full min-w-0 bg-transparent font-extrabold tabular-nums text-slate-900 outline-none placeholder:text-slate-300 ${
            size === 'lg' ? 'text-2xl' : 'text-xl'
          }`}
        />
        {value > 0 && (
          <button
            type="button"
            onClick={() => onChange(0)}
            className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
            aria-label="Hapus nominal"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {error && (
        <p className="mt-1 text-xs font-semibold text-rose-600">{error}</p>
      )}
    </div>
  );
}
