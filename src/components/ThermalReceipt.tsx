import { SaleTransaction } from '../types';
import { formatRupiah } from '../utils/currency';
import { formatIndonesianDate, formatTime } from '../utils/date';

interface ThermalReceiptProps {
  transaction: SaleTransaction;
  shopName: string;
}

/**
 * Struk thermal standar 58mm (area cetak efektif ~48mm).
 * Dapat dipakai baik sebagai preview di layar maupun saat dicetak (window.print).
 */
export function ThermalReceipt({ transaction, shopName }: ThermalReceiptProps) {
  const totalQty = transaction.items.reduce((sum, item) => sum + item.qty, 0);
  const receiptCode = transaction.id.slice(-6).toUpperCase();
  const dateText = formatIndonesianDate(transaction.business_date, {
    short: true,
  });
  const timeText = formatTime(transaction.created_at);

  return (
    <div className="thermal-receipt mx-auto w-[58mm] max-w-full bg-white px-[3mm] py-[4mm] font-mono text-[11px] leading-[1.35] text-black">
      {/* Header Struk: Logo Warung & Identitas */}
      <div className="flex flex-col items-center text-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 64 64"
          className="mb-1.5 h-11 w-11"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="4"
            y="4"
            width="56"
            height="56"
            rx="12"
            stroke="#000"
            strokeWidth="3.5"
            fill="#fff"
          />
          <path
            d="M14 26L18 15H46L50 26H14Z"
            fill="#000"
            stroke="#000"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="16"
            y="26"
            width="32"
            height="22"
            rx="2"
            stroke="#000"
            strokeWidth="3"
            fill="#fff"
          />
          <text
            x="32"
            y="42"
            textAnchor="middle"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="14"
            fontWeight="900"
            fill="#000"
          >
            Rp
          </text>
        </svg>

        <p className="text-[13px] font-bold uppercase tracking-wide">
          {shopName}
        </p>
        <p className="text-[9.5px]">KasirWarung • Struk Pembelian</p>
      </div>

      {/* Divider */}
      <div className="my-2 border-t border-dashed border-black" />

      {/* Info Transaksi */}
      <div className="space-y-0.5 text-[10px]">
        <div className="flex justify-between gap-2">
          <span>No</span>
          <span className="font-bold">#{receiptCode}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span>Tanggal</span>
          <span className="text-right">{dateText}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span>Jam</span>
          <span>{timeText} WIB</span>
        </div>
        <div className="flex justify-between gap-2">
          <span>Bayar</span>
          <span className="font-bold">{transaction.payment_method}</span>
        </div>
      </div>

      {/* Divider */}
      <div className="my-2 border-t border-dashed border-black" />

      {/* Isi Struk: Daftar Menu, Qty, Harga */}
      <div className="space-y-2">
        {transaction.items.map((item, index) => (
          <div key={`${transaction.id}_${index}`}>
            <p className="break-words font-bold leading-snug">{item.name}</p>
            <div className="flex items-baseline justify-between gap-2 tabular-nums">
              <span>
                {item.qty} x {formatRupiah(item.price)}
              </span>
              <span className="shrink-0 font-bold">
                {formatRupiah(item.subtotal)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div className="my-2 border-t border-dashed border-black" />

      {/* Subtotal & Pembayaran */}
      <div className="space-y-1 tabular-nums">
        <div className="flex justify-between gap-2 text-[10.5px]">
          <span>Jumlah Item</span>
          <span>{totalQty} pcs</span>
        </div>
        <div className="flex justify-between gap-2 text-[12px] font-bold">
          <span>Subtotal</span>
          <span>{formatRupiah(transaction.total_amount)}</span>
        </div>

        {transaction.payment_method === 'TUNAI' &&
          transaction.cash_received !== undefined && (
            <>
              <div className="flex justify-between gap-2 pt-0.5 text-[10.5px]">
                <span>Tunai</span>
                <span>{formatRupiah(transaction.cash_received)}</span>
              </div>
              <div className="flex justify-between gap-2 text-[11px] font-bold">
                <span>Kembalian</span>
                <span>{formatRupiah(transaction.change_amount ?? 0)}</span>
              </div>
            </>
          )}
      </div>

      {/* Divider */}
      <div className="my-2.5 border-t border-dashed border-black" />

      {/* Footer: Ucapan Terima Kasih */}
      <div className="space-y-0.5 text-center text-[10px]">
        <p className="font-bold">Terima Kasih</p>
        <p>atas kunjungan &amp; belanja Anda.</p>
        <p className="pt-0.5 text-[9.5px]">Selamat menikmati!</p>
      </div>
    </div>
  );
}
