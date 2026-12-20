import { OrderStatus, PaymentStatus } from './types';

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return 'Rp ' + safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatWibDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  // Format deterministically in WIB (UTC+7)
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const d = wib.getUTCDate();
  const m = months[wib.getUTCMonth()];
  const y = wib.getUTCFullYear();
  const hh = String(wib.getUTCHours()).padStart(2, '0');
  const mm = String(wib.getUTCMinutes()).padStart(2, '0');
  return `${d} ${m} ${y}, ${hh}:${mm} WIB`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function getPaymentStatusLabel(status: PaymentStatus): string {
  switch (status) {
    case 'PAID':
      return 'Lunas';
    case 'PENDING':
      return 'Pending';
    case 'EXPIRED':
      return 'Kedaluwarsa';
    case 'CANCELLED':
      return 'Dibatalkan';
    case 'DENIED':
      return 'Ditolak';
    case 'REFUNDED':
      return 'Refund';
  }
}

export function getPaymentStatusLongLabel(status: PaymentStatus): string {
  switch (status) {
    case 'PAID':
      return 'Status: LUNAS (Settlement)';
    case 'PENDING':
      return 'Status: PENDING';
    case 'EXPIRED':
      return 'Status: KEDALUWARSA (Expire)';
    case 'CANCELLED':
      return 'Status: DIBATALKAN (Cancel)';
    case 'DENIED':
      return 'Status: DITOLAK (Deny)';
    case 'REFUNDED':
      return 'Status: REFUND';
  }
}

export function getOrderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case 'AWAITING_PAYMENT':
      return 'Menunggu Bayar';
    case 'PROCESSING':
      return 'Diproses';
    case 'SHIPPED':
      return 'Dikirim';
    case 'COMPLETED':
      return 'Selesai';
    case 'CANCELLED':
      return 'Dibatalkan';
  }
}
