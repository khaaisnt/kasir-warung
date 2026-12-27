import { DailySummary, ExpenseRecord } from '../types';
import { formatRupiah } from './currency';
import { formatIndonesianDate } from './date';

export function buildWhatsAppReport(
  shopName: string,
  summary: DailySummary,
  dayExpenses: ExpenseRecord[],
  capitalBalance?: number
): string {
  const dateLabel = formatIndonesianDate(summary.businessDate);
  const statusLabel =
    summary.netProfit >= 0 ? 'Untung Bersih' : 'Belum Balik Modal';

  const lines: string[] = [
    `*BUKU KAS HARIAN ${shopName.toUpperCase()}*`,
    `Tanggal: ${dateLabel}`,
    `--------------------------------`,
    `*PEMASUKAN (${summary.transactionCount} transaksi)*`,
    `• Tunai (${summary.cashTransactionCount}x): ${formatRupiah(summary.totalCashSales)}`,
    `• QRIS (${summary.qrisTransactionCount}x): ${formatRupiah(summary.totalQrisSales)}`,
    `*Total Pemasukan: ${formatRupiah(summary.totalSales)}*`,
    ``,
    `*PENGELUARAN / BELANJA (${summary.expenseCount} catatan)*`,
    `• Dari Saldo Modal: ${formatRupiah(summary.morningCapitalExpenses)}`,
    `• Dari Laci Kasir: ${formatRupiah(summary.cashDrawerExpenses)}`,
  ];

  if (dayExpenses.length > 0) {
    lines.push(`Rincian pengeluaran:`);
    for (const exp of dayExpenses) {
      const sourceTag = exp.source === 'LACI_KASIR' ? 'Laci' : 'Modal';
      lines.push(`  - ${exp.title} (${sourceTag}): ${formatRupiah(exp.amount)}`);
    }
  }

  lines.push(`*Total Pengeluaran: ${formatRupiah(summary.totalExpenses)}*`);
  lines.push(``);
  lines.push(`--------------------------------`);
  lines.push(`*${statusLabel}: ${formatRupiah(summary.netProfit)}*`);
  lines.push(
    `*Estimasi Uang di Laci: ${formatRupiah(summary.expectedCashInDrawer)}*`
  );
  lines.push(
    `_(Tunai ${formatRupiah(summary.totalCashSales)} - Belanja Laci ${formatRupiah(summary.cashDrawerExpenses)})_`
  );

  if (typeof capitalBalance === 'number') {
    lines.push(`*Sisa Saldo Modal Warung: ${formatRupiah(capitalBalance)}*`);
  }

  lines.push(`--------------------------------`);
  lines.push(`Dicatat otomatis lewat KasirWarung`);

  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback di bawah
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
