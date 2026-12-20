'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExternalLink, X } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { PaymentStatusBadge } from '@/components/ui/StatusBadge';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';
import {
  fetchOrders,
  updateOrderStatusAdmin,
} from '@/lib/api-client';
import { formatRupiah, formatWibDate, getOrderStatusLabel } from '@/lib/format';
import { Order, OrderStatus } from '@/lib/types';

export default function AdminOrdersPage() {
  const router = useRouter();
  const { currentUser, ready, isAdmin } = useDummyAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'paid' | 'failed'>('all');
  const [selected, setSelected] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const loadOrders = async () => {
    if (!currentUser) return;
    const list = await fetchOrders(true);
    setOrders(list);
  };

  useEffect(() => {
    if (!ready) return;
    if (!currentUser || !isAdmin) {
      router.replace('/admin/login');
      return;
    }
    let active = true;
    const uid = currentUser.id;
    fetchOrders(true)
      .then((list) => {
        if (active) setOrders(list);
      })
      .finally(() => {
        if (active) setLoadedUid(uid);
      });
    return () => {
      active = false;
    };
  }, [ready, currentUser, isAdmin, router]);

  const loading = !ready || !currentUser || !isAdmin || loadedUid !== currentUser.id;

  const visibleOrders = orders.filter((o) => {
    if (filter === 'pending') return o.paymentStatus === 'PENDING';
    if (filter === 'paid') return o.paymentStatus === 'PAID';
    if (filter === 'failed') {
      return ['EXPIRED', 'CANCELLED', 'DENIED', 'REFUNDED'].includes(o.paymentStatus);
    }
    return true;
  });

  const handleUpdateOrderStatus = async (orderNumber: string, orderStatus: OrderStatus) => {
    setUpdating(true);
    setErrorMsg(null);
    try {
      await updateOrderStatusAdmin(orderNumber, orderStatus);
      setSelected((prev) => (prev ? { ...prev, orderStatus } : prev));
      await loadOrders();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memperbarui status pesanan.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <AdminShell title="Manajemen Pesanan">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'pending', label: 'Pending' },
            { id: 'paid', label: 'Lunas' },
            { id: 'failed', label: 'Expire / Batal' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setFilter(tab.id as 'all' | 'pending' | 'paid' | 'failed')
              }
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
        <span className="text-xs font-semibold text-[#524345] tabular-nums">
          {visibleOrders.length} pesanan
        </span>
      </div>

      <div className="w-full bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FEF0F1] border-b-2 border-[#D7C1C4]">
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B]">No. Pesanan</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B]">Pembeli</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B]">Metode</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] text-right">Total</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B]">Pembayaran</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B]">Status Pesanan</th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D7C1C4]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-[#524345]">
                    Memuat pesanan dari backend Next.js...
                  </td>
                </tr>
              ) : visibleOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-[#524345]">
                    Tidak ada pesanan pada status ini.
                  </td>
                </tr>
              ) : (
                visibleOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FEF0F1]/60">
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#211A1B] tabular-nums whitespace-nowrap">
                      #{order.orderNumber}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-[#211A1B] whitespace-nowrap">
                      {order.address.recipientName}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#524345] whitespace-nowrap">
                      {order.paymentMethodLabel}
                    </td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-right tabular-nums whitespace-nowrap">
                      {formatRupiah(order.total)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#8E4959] whitespace-nowrap">
                      {getOrderStatusLabel(order.orderStatus)}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg(null);
                          setSelected(order);
                        }}
                        className="px-3 py-1 rounded border-2 border-[#D7C1C4] hover:border-[#211A1B] text-xs font-semibold"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selected ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211A1B]/60"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md shadow-brutal-lg">
            <header className="px-6 py-4 border-b-2 border-[#211A1B] flex items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-lg text-[#211A1B] tabular-nums">
                  Pesanan #{selected.orderNumber}
                </h2>
                <p className="text-xs text-[#524345] tabular-nums">
                  {formatWibDate(selected.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded border border-[#D7C1C4]"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="p-6 flex flex-col gap-5">
              {errorMsg ? (
                <div className="p-3 rounded bg-[#FFDAD6] text-[#93000A] text-xs font-semibold">
                  {errorMsg}
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-2">
                <PaymentStatusBadge status={selected.paymentStatus} long />
                <Link
                  href={`/confirmation/${selected.orderNumber}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8E4959] hover:underline"
                >
                  <span>Lihat Struk</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="bg-[#FEF0F1] border border-[#D7C1C4] rounded p-4 text-xs flex flex-col gap-1">
                <p className="font-semibold text-[#211A1B]">
                  {selected.address.recipientName} · {selected.address.phone}
                </p>
                <p className="text-[#524345]">
                  {selected.address.address}, {selected.address.city}{' '}
                  {selected.address.postalCode}
                </p>
              </div>

              <ul className="divide-y divide-[#D7C1C4] text-sm">
                {selected.items.map((item, idx) => (
                  <li key={`${item.productId}-${idx}`} className="py-2 flex justify-between gap-2">
                    <span className="text-[#211A1B]">
                      {item.productName} × {item.quantity}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </li>
                ))}
                <li className="pt-3 flex justify-between font-bold">
                  <span>Total Tagihan</span>
                  <span className="text-[#8E4959] tabular-nums">
                    {formatRupiah(selected.total)}
                  </span>
                </li>
              </ul>

              <div className="border-t-2 border-[#D7C1C4] pt-4 flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#211A1B]">
                  Perbarui Status Pemrosesan / Pengiriman:
                </span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      'PROCESSING',
                      'SHIPPED',
                      'COMPLETED',
                      'CANCELLED',
                    ] as OrderStatus[]
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={updating}
                      onClick={() => handleUpdateOrderStatus(selected.orderNumber, st)}
                      className={`px-3 py-1.5 rounded border-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                        selected.orderStatus === st
                          ? 'border-[#211A1B] bg-[#8E4959] text-white'
                          : 'border-[#D7C1C4] bg-[#FFFFFF] text-[#211A1B] hover:border-[#211A1B]'
                      }`}
                    >
                      {getOrderStatusLabel(st)}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-[#524345]">
                  Perubahan status langsung divalidasi dan disimpan oleh backend Next.js API.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
