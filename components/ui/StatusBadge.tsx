import {
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { PaymentStatus } from '@/lib/types';
import { getPaymentStatusLabel, getPaymentStatusLongLabel } from '@/lib/format';

interface PaymentBadgeProps {
  status: PaymentStatus;
  long?: boolean;
  className?: string;
}

export function PaymentStatusBadge({
  status,
  long = false,
  className = '',
}: PaymentBadgeProps) {
  const label = long ? getPaymentStatusLongLabel(status) : getPaymentStatusLabel(status);

  let styles = 'bg-[#FFF3CD] text-[#664D03]';
  let Icon = Clock;

  if (status === 'PAID') {
    styles = 'bg-[#D1E7DD] text-[#0A3622]';
    Icon = CheckCircle2;
  } else if (status === 'PENDING') {
    styles = 'bg-[#FFF3CD] text-[#664D03]';
    Icon = Clock;
  } else if (status === 'REFUNDED') {
    styles = 'bg-[#D1ECF1] text-[#084298]';
    Icon = RotateCcw;
  } else if (status === 'DENIED') {
    styles = 'bg-[#FFDAD6] text-[#93000A]';
    Icon = AlertCircle;
  } else {
    styles = 'bg-[#FFDAD6] text-[#93000A]';
    Icon = XCircle;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${styles} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
