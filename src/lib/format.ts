export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatNumber(value: number, maxDecimals = 1): string {
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

/**
 * Menghitung hari ke-n (1..28) berdasarkan tanggal mulai ISO.
 */
export function getCurrentPlantDay(startDateIso: string, now = new Date()): number {
  const start = new Date(startDateIso);
  const startMidnight = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor(
    (nowMidnight.getTime() - startMidnight.getTime()) / (1000 * 60 * 60 * 24)
  );
  return Math.min(28, Math.max(1, diffDays + 1));
}
