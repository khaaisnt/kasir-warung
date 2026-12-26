/**
 * Mengembalikan tanggal lokal perangkat dalam format YYYY-MM-DD.
 * Sengaja TIDAK memakai toISOString() agar tidak terkena bug UTC
 * (misalnya jam 06:00 WIB tercatat sebagai tanggal kemarin).
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const HARI_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const BULAN_SINGKAT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatIndonesianDate(
  dateStr: string,
  options: { short?: boolean } = {}
): string {
  const date = parseLocalDate(dateStr);
  const hari = HARI_ID[date.getDay()];
  const tgl = date.getDate();
  const bulan = options.short
    ? BULAN_SINGKAT_ID[date.getMonth()]
    : BULAN_ID[date.getMonth()];
  const tahun = date.getFullYear();
  return `${hari}, ${tgl} ${bulan} ${tahun}`;
}

export function shiftLocalDate(dateStr: string, offsetDays: number): string {
  const date = parseLocalDate(dateStr);
  date.setDate(date.getDate() + offsetDays);
  return getLocalDateString(date);
}

export function formatTime(isoString: string): string {
  const date = new Date(isoString);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}
