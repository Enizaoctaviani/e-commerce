'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  XCircle,
} from 'lucide-react';
import { Order } from '@/lib/types';
import { processSandboxWebhook } from '@/lib/api-client';
import { formatRupiah, formatWibDate, getOrderStatusLabel } from '@/lib/format';
import { ProductImage } from '@/components/ui/ProductImage';
import { PaymentStatusBadge } from '@/components/ui/StatusBadge';

interface ConfirmationClientProps {
  initialOrder: Order;
  signatureValid: boolean;
}

export function ConfirmationClient({
  initialOrder,
  signatureValid: initialSignatureValid,
}: ConfirmationClientProps) {
  const [order, setOrder] = useState(initialOrder);
  const [signatureValid, setSignatureValid] = useState(initialSignatureValid);
  const [updating, setUpdating] = useState(false);

  const handleTriggerSettlement = async () => {
    setUpdating(true);
    try {
      const res = await processSandboxWebhook({
        orderNumber: order.orderNumber,
        transactionStatus: 'settlement',
      });
      if (res.ok && res.order) {
        setOrder(res.order);
        setSignatureValid(true);
      }
    } finally {
      setUpdating(false);
    }
  };

  const isPaid = order.paymentStatus === 'PAID';
  const isPending = order.paymentStatus === 'PENDING';
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8F7]">
      {/* Task Flow Header (Verbatim parity with Konfirmasi_Pembayaran.html) */}
      <header className="bg-[#FFFFFF] border-b-2 border-[#211A1B]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#211A1B] hover:text-[#8E4959] rounded px-2 py-1 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Kembali ke Katalog</span>
            <span className="sm:hidden">Katalog</span>
          </Link>

          <Link href="/" className="flex items-center gap-2">
            <span className="w-7 h-7 rounded bg-[#8E4959] text-white flex items-center justify-center border-2 border-[#211A1B]">
              <Store className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="font-bold text-base text-[#211A1B]">ShopEase</span>
          </Link>

          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#D7C1C4] shrink-0 ${
              isPaid
                ? 'bg-[#D1E7DD] text-[#0A3622]'
                : isPending
                  ? 'bg-[#FFF3CD] text-[#664D03]'
                  : 'bg-[#FFDAD6] text-[#93000A]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
            <span className="text-xs font-semibold whitespace-nowrap">
              {isPaid ? 'Midtrans Terverifikasi' : 'Menunggu Verifikasi'}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
        {/* Confirmation Status Banner */}
        <section
          aria-labelledby="heading-konfirmasi"
          className="bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 sm:p-8 shadow-brutal-lg flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 shrink-0 rounded-md border-2 border-[#211A1B] flex items-center justify-center ${
                isPaid
                  ? 'bg-[#D1E7DD] text-[#0A3622]'
                  : isPending
                    ? 'bg-[#FFF3CD] text-[#664D03]'
                    : 'bg-[#FFDAD6] text-[#93000A]'
              }`}
            >
              {isPaid ? (
                <CheckCircle2 className="w-7 h-7" strokeWidth={2.2} />
              ) : isPending ? (
                <Clock className="w-7 h-7" strokeWidth={2.2} />
              ) : (
                <XCircle className="w-7 h-7" strokeWidth={2.2} />
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <PaymentStatusBadge status={order.paymentStatus} long />
                <span className="text-xs font-semibold text-[#524345] tabular-nums">
                  {formatWibDate(order.paidAt || order.createdAt)}
                </span>
              </div>
              <h1
                id="heading-konfirmasi"
                className="font-bold text-xl sm:text-2xl text-[#211A1B] text-balance"
              >
                {isPaid
                  ? `Pembayaran Pesanan #${order.orderNumber} Berhasil`
                  : isPending
                    ? `Menunggu Pembayaran Pesanan #${order.orderNumber}`
                    : `Pesanan #${order.orderNumber} ${order.paymentStatus}`}
              </h1>
              <p className="text-sm text-[#524345] max-w-prose">
                {isPaid ? (
                  <>
                    Konfirmasi transaksi telah dikirim ke{' '}
                    <strong className="text-[#211A1B] font-semibold">
                      {order.address.email}
                    </strong>
                    . Pesanan Anda sedang disiapkan untuk pengiriman.
                  </>
                ) : isPending ? (
                  <>
                    Selesaikan pembayaran menggunakan {order.paymentMethodLabel}. Status
                    akan diperbarui otomatis setelah notifikasi webhook diterima.
                  </>
                ) : (
                  <>
                    Transaksi tidak diselesaikan. Stok produk telah dikembalikan secara
                    otomatis oleh sistem.
                  </>
                )}
              </p>

              {isPending ? (
                <div className="pt-2">
                  <button
                    type="button"
                    disabled={updating}
                    onClick={handleTriggerSettlement}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] text-xs font-semibold hover:bg-[#D48495] disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${updating ? 'animate-spin' : ''}`} />
                    <span>
                      {updating
                        ? 'Memverifikasi...'
                        : 'Verifikasi Settlement (Simulasi Webhook)'}
                    </span>
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-1 shrink-0 bg-[#FEF0F1] border-2 border-[#D7C1C4] rounded px-4 py-3">
            <span className="text-xs font-semibold text-[#524345]">
              {isPaid ? 'Total Dibayar' : 'Total Tagihan'}
            </span>
            <span className="font-bold text-2xl text-[#8E4959] tabular-nums whitespace-nowrap">
              {formatRupiah(order.total)}
            </span>
          </div>
        </section>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <section
              aria-labelledby="heading-transaksi"
              className="bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 sm:p-8 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#D7C1C4] pb-4">
                <div className="flex items-center gap-2">
                  <ReceiptText className="w-5 h-5 text-[#8E4959]" strokeWidth={2} />
                  <h2 id="heading-transaksi" className="font-bold text-lg text-[#211A1B]">
                    Rincian Pembayaran Midtrans
                  </h2>
                </div>
                <span className="text-xs font-semibold text-[#524345] tabular-nums">
                  {order.transactionId}
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <dt className="text-xs font-semibold text-[#524345]">
                    Metode Pembayaran
                  </dt>
                  <dd className="text-base font-semibold text-[#211A1B]">
                    {order.paymentMethodLabel}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="text-xs font-semibold text-[#524345]">
                    Nomor Virtual Account / Referensi
                  </dt>
                  <dd className="text-base font-semibold text-[#211A1B] tabular-nums">
                    {order.paymentCode}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="text-xs font-semibold text-[#524345]">
                    Waktu Settlement
                  </dt>
                  <dd className="text-sm text-[#211A1B] tabular-nums">
                    {order.paidAt ? formatWibDate(order.paidAt) : 'Menunggu settlement'}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="text-xs font-semibold text-[#524345]">
                    Verifikasi Webhook
                  </dt>
                  <dd
                    className={`text-sm font-semibold inline-flex items-center gap-1.5 ${
                      signatureValid ? 'text-[#146C43]' : 'text-[#995404]'
                    }`}
                  >
                    {signatureValid ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Signature Valid</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-4 h-4" />
                        <span>Menunggu Notifikasi</span>
                      </>
                    )}
                  </dd>
                </div>
              </dl>
            </section>

            <section
              aria-labelledby="heading-tujuan"
              className="bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 sm:p-8 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#D7C1C4] pb-4">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#8E4959]" strokeWidth={2} />
                  <h2 id="heading-tujuan" className="font-bold text-lg text-[#211A1B]">
                    Tujuan Pengiriman
                  </h2>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#F4DDE0] text-[#524345]">
                  {order.orderStatus === 'PROCESSING'
                    ? 'Sedang Diproses'
                    : getOrderStatusLabel(order.orderStatus)}
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <dt className="text-xs font-semibold text-[#524345]">
                    Nama Penerima
                  </dt>
                  <dd className="text-base font-semibold text-[#211A1B]">
                    {order.address.recipientName}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="text-xs font-semibold text-[#524345]">
                    Nomor WhatsApp
                  </dt>
                  <dd className="text-sm text-[#211A1B] tabular-nums">
                    {order.address.phone}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <dt className="text-xs font-semibold text-[#524345]">
                    Alamat Lengkap
                  </dt>
                  <dd className="text-sm text-[#211A1B]">
                    {order.address.address}, {order.address.city}{' '}
                    {order.address.postalCode}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <dt className="text-xs font-semibold text-[#524345]">
                    Layanan &amp; Estimasi Tiba
                  </dt>
                  <dd className="text-sm text-[#211A1B]">
                    Kurir Reguler — Estimasi 2–4 hari kerja setelah resi diterbitkan
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          {/* Right Column */}
          <aside
            aria-label="Ringkasan pesanan lunas"
            className="lg:col-span-5 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 sm:p-8 shadow-brutal-lg flex flex-col gap-6"
          >
            <div className="flex items-center justify-between gap-2 border-b-2 border-[#D7C1C4] pb-4">
              <h2 className="font-bold text-xl text-[#211A1B]">Detail Pesanan</h2>
              <span className="text-xs font-semibold text-[#524345] tabular-nums">
                {itemCount} item
              </span>
            </div>

            <ul className="flex flex-col divide-y divide-[#D7C1C4]">
              {order.items.map((item, idx) => (
                <li
                  key={`${item.productId}-${idx}`}
                  className={`flex items-center gap-4 ${idx > 0 ? 'pt-4' : 'pb-1'} ${
                    idx < order.items.length - 1 ? 'pb-4' : ''
                  }`}
                >
                  <div className="w-16 h-16 shrink-0 rounded overflow-hidden border border-[#D7C1C4]">
                    <ProductImage
                      src={item.imageUrl}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#211A1B] leading-snug">
                      {item.productName}
                    </p>
                    <p className="text-xs text-[#524345] tabular-nums mt-0.5">
                      {item.quantity} × {formatRupiah(item.unitPrice)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[#211A1B] tabular-nums whitespace-nowrap">
                    {formatRupiah(item.subtotal)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="border-t-2 border-[#D7C1C4] pt-4 flex flex-col gap-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[#524345]">Subtotal Produk ({itemCount} item)</dt>
                <dd className="text-[#211A1B] tabular-nums">
                  {formatRupiah(order.subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#524345]">Ongkos Kirim Reguler</dt>
                <dd className="text-[#211A1B] tabular-nums">
                  {formatRupiah(order.shippingCost)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t-2 border-[#211A1B] pt-3 mt-1">
                <dt className="font-bold text-base text-[#211A1B]">
                  {isPaid ? 'Total Dibayar' : 'Total Tagihan'}
                </dt>
                <dd className="font-bold text-2xl text-[#8E4959] tabular-nums">
                  {formatRupiah(order.total)}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-2.5">
              <Link
                href="/products"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm hover:bg-[#D48495] transition-colors text-sm font-semibold"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Lanjut Belanja di Katalog</span>
              </Link>
              <Link
                href="/orders"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#D7C1C4] hover:border-[#211A1B] transition-colors text-sm font-semibold"
              >
                <Truck className="w-4 h-4" />
                <span>Lihat Status Pesanan</span>
              </Link>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
