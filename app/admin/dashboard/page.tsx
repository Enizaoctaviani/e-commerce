'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  Package,
  ShoppingCart,
  Wallet,
  XCircle,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { SalesBarChart } from '@/components/admin/SalesBarChart';
import { PaymentStatusBadge } from '@/components/ui/StatusBadge';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';
import {
  computeAdminDashboardStats,
  fetchAllProductsAdmin,
  fetchOrders,
} from '@/lib/api-client';
import { formatRupiah, getOrderStatusLabel } from '@/lib/format';
import { Order, SalesDayPoint } from '@/lib/types';

interface DashboardData {
  stats: {
    totalSales: number;
    totalOrders: number;
    totalPaidCount: number;
    totalPendingCount: number;
    totalFailedCount: number;
    catalogDisplayCount: number;
    salesChart: SalesDayPoint[];
    avgDailyJuta: number;
  };
  recentOrders: Order[];
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { currentUser, ready, isAdmin } = useDummyAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'paid'>('all');

  useEffect(() => {
    if (!ready) return;
    if (!currentUser || !isAdmin) {
      router.replace('/admin/login');
      return;
    }
    let active = true;
    const uid = currentUser.id;
    Promise.all([fetchOrders(true), fetchAllProductsAdmin()])
      .then(([orders, products]) => {
        if (!active) return;
        const activeCount = products.filter((p) => p.isActive).length;
        setData({
          stats: computeAdminDashboardStats(orders, activeCount),
          recentOrders: orders,
        });
      })
      .finally(() => {
        if (active) setLoadedUid(uid);
      });
    return () => {
      active = false;
    };
  }, [ready, currentUser, isAdmin, router]);

  const loading = !ready || !currentUser || !isAdmin || loadedUid !== currentUser.id || !data;

  const filteredOrders = (data?.recentOrders || []).filter((o) => {
    if (filter === 'pending') return o.paymentStatus === 'PENDING';
    if (filter === 'paid') return o.paymentStatus === 'PAID';
    return true;
  });

  return (
    <AdminShell
      title="Dashboard Operasional & Transaksi"
      actionLabel="Tambah Produk"
      onAction={() => router.push('/admin/products?new=1')}
    >
      {loading || !data ? (
        <div className="grid gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-28 bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md animate-pulse"
              />
            ))}
          </div>
          <div className="h-64 bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md animate-pulse" />
        </div>
      ) : (
        <>
          <section
            aria-label="Ringkasan metrik toko"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch"
          >
            <article className="h-full bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-4 shadow-brutal-md flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-[#524345]">Total Penjualan</h2>
                <Wallet className="w-[18px] h-[18px] text-[#8E4959] shrink-0" />
              </header>
              <p className="font-bold text-xl text-[#211A1B] tabular-nums whitespace-nowrap">
                {formatRupiah(data.stats.totalSales)}
              </p>
            </article>

            <article className="h-full bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md p-4 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-[#524345]">Total Pesanan</h2>
                <ShoppingCart className="w-[18px] h-[18px] text-[#524345] shrink-0" />
              </header>
              <p className="font-bold text-2xl text-[#211A1B] tabular-nums">
                {data.stats.totalOrders}
              </p>
            </article>

            <article className="h-full bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md p-4 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-[#524345]">
                  Pembayaran Berhasil
                </h2>
                <CheckCircle2 className="w-[18px] h-[18px] text-[#146C43] shrink-0" />
              </header>
              <p className="font-bold text-2xl text-[#146C43] tabular-nums">
                {data.stats.totalPaidCount}
              </p>
            </article>

            <article className="h-full bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md p-4 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-[#524345]">Pesanan Pending</h2>
                <Clock className="w-[18px] h-[18px] text-[#995404] shrink-0" />
              </header>
              <p className="font-bold text-2xl text-[#995404] tabular-nums">
                {data.stats.totalPendingCount}
              </p>
            </article>

            <article className="h-full bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md p-4 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-[#524345]">Produk Aktif</h2>
                <Package className="w-[18px] h-[18px] text-[#8E4959] shrink-0" />
              </header>
              <p className="font-bold text-2xl text-[#211A1B] tabular-nums">
                {data.stats.catalogDisplayCount}
              </p>
            </article>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-lg text-[#211A1B]">
                    Grafik Penjualan 7 Hari Terakhir
                  </h2>
                  <p className="text-xs text-[#524345]">
                    Akumulasi transaksi berstatus settlement (dalam juta Rp)
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#8E4959] tabular-nums">
                  Rata-rata: Rp {data.stats.avgDailyJuta.toFixed(1).replace('.', ',')} jt/hari
                </span>
              </div>

              <SalesBarChart data={data.stats.salesChart} />
            </div>

            <div className="lg:col-span-4 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 flex flex-col justify-between gap-4">
              <div>
                <h2 className="font-bold text-lg text-[#211A1B]">
                  Status Pembayaran Midtrans
                </h2>
                <p className="text-xs text-[#524345]">
                  Data live tersinkronisasi dari backend Next.js API.
                </p>
              </div>
              <ul className="flex flex-col gap-2">
                <li className="flex items-center justify-between p-3 rounded bg-[#D1E7DD] text-[#0A3622] border border-[#D7C1C4]">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold">
                    <CheckCircle2 className="w-[18px] h-[18px] shrink-0" />
                    <span>Settlement / Lunas</span>
                  </span>
                  <span className="font-bold text-base tabular-nums">
                    {data.stats.totalPaidCount}
                  </span>
                </li>
                <li className="flex items-center justify-between p-3 rounded bg-[#FFF3CD] text-[#664D03] border border-[#D7C1C4]">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold">
                    <Clock className="w-[18px] h-[18px] shrink-0" />
                    <span>Pending (Menunggu)</span>
                  </span>
                  <span className="font-bold text-base tabular-nums">
                    {data.stats.totalPendingCount}
                  </span>
                </li>
                <li className="flex items-center justify-between p-3 rounded bg-[#FFDAD6] text-[#93000A] border border-[#D7C1C4]">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold">
                    <XCircle className="w-[18px] h-[18px] shrink-0" />
                    <span>Expire / Dibatalkan</span>
                  </span>
                  <span className="font-bold text-base tabular-nums">
                    {data.stats.totalFailedCount}
                  </span>
                </li>
              </ul>
            </div>
          </section>

          <section aria-label="Pesanan terbaru" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-bold text-lg text-[#211A1B]">Pesanan Terbaru (Next.js API)</h2>
              <div className="flex items-center gap-2" role="group" aria-label="Filter status pesanan">
                {[
                  { id: 'all', label: 'Semua' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'paid', label: 'Lunas' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id as 'all' | 'pending' | 'paid')}
                    className={`px-3 py-1.5 rounded-full border-2 text-xs font-semibold transition-colors ${
                      filter === tab.id
                        ? 'border-[#211A1B] bg-[#8E4959] text-white'
                        : 'border-[#D7C1C4] bg-[#FFFFFF] text-[#211A1B] hover:border-[#211A1B]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FEF0F1] border-b-2 border-[#D7C1C4]">
                      <th scope="col" className="px-4 py-3 text-xs font-semibold text-[#211A1B] whitespace-nowrap">
                        No. Pesanan
                      </th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold text-[#211A1B] whitespace-nowrap">
                        Pembeli
                      </th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold text-[#211A1B] whitespace-nowrap">
                        Metode Midtrans
                      </th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold text-[#211A1B] text-right whitespace-nowrap">
                        Total
                      </th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold text-[#211A1B] whitespace-nowrap">
                        Status Pembayaran
                      </th>
                      <th scope="col" className="px-4 py-3 text-xs font-semibold text-[#211A1B] whitespace-nowrap">
                        Status Pesanan
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D7C1C4]">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-8 text-center text-sm text-[#524345]"
                        >
                          Belum ada pesanan pada filter ini.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => (
                        <tr
                          key={order.id}
                          className="hover:bg-[#FEF0F1]/60 transition-colors"
                        >
                          <td className="px-4 py-3.5 text-xs font-semibold text-[#211A1B] tabular-nums whitespace-nowrap">
                            <Link
                              href="/admin/orders"
                              className="hover:text-[#8E4959] hover:underline"
                            >
                              #{order.orderNumber}
                            </Link>
                          </td>
                          <td className="px-4 py-3.5 text-sm text-[#211A1B] whitespace-nowrap">
                            {order.address.recipientName}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-[#524345] whitespace-nowrap">
                            {order.paymentMethodLabel}
                          </td>
                          <td className="px-4 py-3.5 text-sm text-[#211A1B] text-right tabular-nums whitespace-nowrap">
                            {formatRupiah(order.total)}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <PaymentStatusBadge status={order.paymentStatus} />
                          </td>
                          <td className="px-4 py-3.5 text-xs font-semibold whitespace-nowrap">
                            <span
                              className={
                                order.paymentStatus === 'PAID'
                                  ? 'text-[#8E4959]'
                                  : 'text-[#524345]'
                              }
                            >
                              {getOrderStatusLabel(order.orderStatus)}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </>
      )}
    </AdminShell>
  );
}
