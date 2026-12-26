/**
 * Memformat angka ke format Rupiah Indonesia tanpa desimal `,00`.
 * Contoh:
 *   formatRupiah(15000)  => "Rp 15.000"
 *   formatRupiah(-15000) => "-Rp 15.000"
 *   formatRupiah(0)      => "Rp 0"
 */
export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const isNegative = safe < 0;
  const absFormatted = Math.abs(safe)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return isNegative ? `-Rp ${absFormatted}` : `Rp ${absFormatted}`;
}

/**
 * Memformat angka dengan pemisah titik ribuan tanpa awalan "Rp ".
 * Contoh: 15000 => "15.000", 0 => ""
 */
export function formatThousands(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '';
  return Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Mengambil angka bulat non-negatif dari input teks bertitik.
 * Contoh: "15.000" => 15000
 */
export function parseRupiahInput(raw: string): number {
  const digitsOnly = raw.replace(/\D/g, '');
  if (!digitsOnly) return 0;
  return parseInt(digitsOnly, 10);
}
