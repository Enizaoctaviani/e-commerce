'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, LogIn, ReceiptText } from 'lucide-react';
import { CustomerHeader } from '@/components/layout/CustomerHeader';
import { CustomerFooter } from '@/components/layout/CustomerFooter';
import { PaymentStatusBadge } from '@/components/ui/StatusBadge';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';
import { fetchOrders } from '@/lib/api-client';
import { Order } from '@/lib/types';
import { formatRupiah, formatWibDate, getOrderStatusLabel } from '@/lib/format';

export default function OrdersPage() {
  const { currentUser, ready, isAdmin } = useDummyAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'PAID' | 'PENDING'>('all');

  useEffect(() => {
    if (!ready || !currentUser) return;
    let active = true;
    const uid = currentUser.id;
    fetchOrders(isAdmin)
      .then((list) => {
        if (active) setOrders(list);
      })
      .finally(() => {
        if (active) setLoadedUid(uid);
      });
    return () => {
      active = false;
    };
  }, [ready, currentUser, isAdmin]);

  const loading = !ready || (Boolean(currentUser) && loadedUid !== currentUser?.id);
  const visibleOrders =
    filter === 'all' ? orders : orders.filter((o) => o.paymentStatus === filter);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8F7]">
      <CustomerHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-bold text-2xl sm:text-[32px] tracking-tight text-[#211A1B]">
              Pesanan Saya
            </h1>
            <p className="text-sm text-[#524345] mt-1">
              Pantau status pembayaran Midtrans dan pengiriman setiap pesanan dari backend Next.js.
            </p>
          </div>

          {currentUser ? (
            <div className="flex items-center gap-2" role="group" aria-label="Filter pesanan">
              {[
                { id: 'all', label: 'Semua' },
                { id: 'PENDING', label: 'Pending' },
                { id: 'PAID', label: 'Lunas' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id as 'all' | 'PAID' | 'PENDING')}
                  className={`px-3.5 py-1.5 rounded-full border-2 text-xs font-semibold transition-colors ${
                    filter === tab.id
                      ? 'border-[#211A1B] bg-[#8E4959] text-white'
                      : 'border-[#D7C1C4] bg-[#FFFFFF] text-[#211A1B] hover:border-[#211A1B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {ready && !currentUser ? (
          <div className="bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-10 text-center shadow-brutal-md flex flex-col items-center gap-4">
            <ReceiptText className="w-9 h-9 text-[#8E4959]" />
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-bold text-[#211A1B]">
                Masuk untuk Melihat Riwayat Pesanan
              </h2>
              <p className="text-sm text-[#524345] max-w-md">
                Data pesanan dilindungi session autentikasi Next.js sehingga hanya pemilik akun atau admin yang dapat melihatnya.
              </p>
            </div>
            <Link
              href="/login?next=/orders"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm text-sm font-semibold hover:bg-[#D48495]"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk Sekarang</span>
            </Link>
          </div>
        ) : loading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md animate-pulse"
              />
            ))}
          </div>
        ) : visibleOrders.length === 0 ? (
          <div className="bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md p-12 text-center flex flex-col items-center gap-3">
            <ReceiptText className="w-8 h-8 text-[#78555C]" />
            <p className="text-base font-bold text-[#211A1B]">Belum ada pesanan</p>
            <p className="text-sm text-[#524345]">
              Mulai belanja di katalog untuk melihat riwayat transaksi Anda.
            </p>
            <Link
              href="/products"
              className="mt-1 px-5 py-2.5 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] text-xs font-semibold hover:bg-[#D48495]"
            >
              Buka Katalog
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {visibleOrders.map((order) => (
              <article
                key={order.id}
                className="bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-brutal-sm transition-shadow"
              >
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#211A1B] tabular-nums">
                      #{order.orderNumber}
                    </span>
                    <PaymentStatusBadge status={order.paymentStatus} />
                    <span className="text-xs text-[#524345] tabular-nums">
                      · {formatWibDate(order.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-[#211A1B] font-semibold truncate">
                    {order.items.map((i) => `${i.productName} (×${i.quantity})`).join(', ')}
                  </p>
                  <p className="text-xs text-[#524345]">
                    {order.address.recipientName} · {order.paymentMethodLabel} ·{' '}
                    <span className="font-semibold text-[#8E4959]">
                      {getOrderStatusLabel(order.orderStatus)}
                    </span>
                  </p>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-5 shrink-0">
                  <div className="text-left md:text-right">
                    <p className="text-xs text-[#524345]">Total Tagihan</p>
                    <p className="font-bold text-lg text-[#211A1B] tabular-nums">
                      {formatRupiah(order.total)}
                    </p>
                  </div>
                  <Link
                    href={`/confirmation/${order.orderNumber}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#211A1B] hover:bg-[#FEF0F1] text-xs font-semibold whitespace-nowrap"
                  >
                    <span>Detail</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <CustomerFooter />
    </div>
  );
}
