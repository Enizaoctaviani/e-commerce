'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lock,
  LogIn,
  ReceiptText,
  Store,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useCart } from '@/components/cart/CartProvider';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';
import { createOrder, processSandboxWebhook } from '@/lib/api-client';
import { ProductImage } from '@/components/ui/ProductImage';
import { PaymentStatusBadge } from '@/components/ui/StatusBadge';
import { formatRupiah } from '@/lib/format';
import {
  PAYMENT_METHODS,
  PaymentMethodKey,
  PaymentStatus,
  SHIPPING_FEE_REGULAR,
} from '@/lib/types';

interface CreatedOrderInfo {
  orderNumber: string;
  transactionId: string;
  snapToken: string;
  paymentCode: string;
  paymentMethodLabel: string;
  total: number;
  paymentStatus: PaymentStatus;
}

const PREVIEW_CODES: Record<PaymentMethodKey, string> = {
  va_bca: '8801 2026 1220 015',
  qris: 'QRIS-SE-20261220015',
  ewallet: '0831-8247-0587 (Deep Link)',
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, totalCount, clearCart } = useCart();
  const { currentUser, ready } = useDummyAuth();

  const [recipientName, setRecipientName] = useState(
    () => currentUser?.name || 'Eniza Octaviani'
  );
  const [phone, setPhone] = useState(() =>
    currentUser?.phone && currentUser.phone !== '-'
      ? currentUser.phone
      : '083182470587'
  );
  const [email, setEmail] = useState(
    () => currentUser?.email || 'admin@shopease.id'
  );
  const [address, setAddress] = useState(
    () => currentUser?.address || 'Jl. Lorong Meunasah, Gampong Tingkeum'
  );
  const [city, setCity] = useState('Aceh Besar');
  const [postalCode, setPostalCode] = useState('23373');
  const [method, setMethod] = useState<PaymentMethodKey>('va_bca');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrderInfo | null>(null);
  const [snapOpen, setSnapOpen] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const total = subtotal + (items.length > 0 ? SHIPPING_FEE_REGULAR : 0);

  const handleCreateOrder = async () => {
    setErrorMsg(null);
    if (items.length === 0 && !createdOrder) {
      setErrorMsg('Keranjang belanja kosong. Tambahkan produk terlebih dahulu.');
      return;
    }

    if (createdOrder) {
      setSnapOpen(true);
      return;
    }

    if (!currentUser) {
      router.push('/login?next=/checkout');
      return;
    }

    if (recipientName.trim().length < 2) {
      setErrorMsg('Nama lengkap penerima minimal 2 karakter.');
      return;
    }
    if (phone.trim().length < 8) {
      setErrorMsg('Nomor WhatsApp minimal 8 digit.');
      return;
    }
    if (address.trim().length < 8) {
      setErrorMsg('Alamat lengkap pengiriman minimal 8 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const { order, snapToken } = await createOrder({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        address: {
          recipientName: recipientName.trim(),
          phone: phone.trim(),
          email: email.trim() || currentUser.email,
          address: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
        },
        paymentMethod: method,
      });

      setCreatedOrder({
        orderNumber: order.orderNumber,
        transactionId: order.transactionId,
        snapToken,
        paymentCode: order.paymentCode,
        paymentMethodLabel: order.paymentMethodLabel,
        total: order.total,
        paymentStatus: order.paymentStatus,
      });
      setSnapOpen(true);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal membuat transaksi ke backend Next.js.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulateWebhook = async (
    status: 'settlement' | 'pending' | 'expire' | 'deny'
  ) => {
    if (!createdOrder) return;
    setSimulating(true);
    setErrorMsg(null);
    try {
      const res = await processSandboxWebhook({
        orderNumber: createdOrder.orderNumber,
        transactionStatus: status,
      });

      if (!res.ok) {
        setErrorMsg(res.message || 'Gagal memproses notifikasi webhook.');
        return;
      }

      const nextStatus: PaymentStatus =
        res.order?.paymentStatus ||
        (status === 'settlement'
          ? 'PAID'
          : status === 'expire'
            ? 'EXPIRED'
            : status === 'deny'
              ? 'DENIED'
              : 'PENDING');

      setCreatedOrder((prev) => (prev ? { ...prev, paymentStatus: nextStatus } : prev));
      if (nextStatus === 'PAID') {
        clearCart();
      }
      setSnapOpen(false);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal memperbarui status pembayaran di server Next.js.';
      setErrorMsg(msg);
    } finally {
      setSimulating(false);
    }
  };

  const displayOrderNumber = createdOrder?.orderNumber || 'BARU';
  const activePaymentStatus: PaymentStatus = createdOrder?.paymentStatus || 'PENDING';
  const activeMethodLabel =
    createdOrder?.paymentMethodLabel || PAYMENT_METHODS[method].label;
  const activeMethodCode = createdOrder?.paymentCode || PREVIEW_CODES[method];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8F7]">
      <header className="bg-[#FFFFFF] border-b-2 border-[#211A1B]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#211A1B] hover:text-[#8E4959] rounded px-2 py-1 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Kembali ke Keranjang</span>
            <span className="sm:hidden">Keranjang</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded bg-[#8E4959] text-white flex items-center justify-center border-2 border-[#211A1B]">
              <Store className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="font-bold text-base text-[#211A1B] whitespace-nowrap">
              Checkout ShopEase
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF0F1] border border-[#D7C1C4] shrink-0">
            <Lock className="w-3.5 h-3.5 text-[#8E4959]" strokeWidth={2.2} aria-hidden="true" />
            <span className="text-xs font-semibold text-[#524345] whitespace-nowrap">
              Next.js + Snap
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          {ready && !currentUser ? (
            <section className="bg-[#FEF0F1] border-2 border-[#211A1B] rounded-md p-5 flex flex-wrap items-center justify-between gap-4 shadow-brutal-sm">
              <div>
                <h2 className="font-bold text-sm text-[#211A1B]">
                  Masuk untuk Menyimpan Pesanan
                </h2>
                <p className="text-xs text-[#524345] mt-0.5">
                  Data pesanan dan alamat Anda dikelola aman dengan session cookie backend Next.js.
                </p>
              </div>
              <Link
                href="/login?next=/checkout"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] text-xs font-semibold hover:bg-[#D48495] whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                <span>Masuk Sekarang</span>
              </Link>
            </section>
          ) : null}

          <section
            aria-labelledby="heading-pengiriman"
            className="bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 sm:p-8 flex flex-col gap-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#D7C1C4] pb-4">
              <div>
                <h1
                  id="heading-pengiriman"
                  className="font-bold text-2xl text-[#211A1B]"
                >
                  Data Penerima &amp; Alamat
                </h1>
                <p className="text-xs text-[#524345] mt-1">
                  Pesanan tersimpan langsung di backend Next.js terhubung ke session akun Anda.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#F4DDE0] text-[#524345] tabular-nums whitespace-nowrap">
                {createdOrder ? `Order #${displayOrderNumber}` : 'Order Baru'}
              </span>
            </div>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-[#211A1B]">
                  Nama lengkap penerima
                </span>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  disabled={Boolean(createdOrder)}
                  className="w-full px-3 py-2.5 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm disabled:bg-[#FEF0F1]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#211A1B]">
                  Nomor WhatsApp
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={Boolean(createdOrder)}
                  className="w-full px-3 py-2.5 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm tabular-nums disabled:bg-[#FEF0F1]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#211A1B]">
                  Email konfirmasi
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={Boolean(createdOrder)}
                  className="w-full px-3 py-2.5 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm disabled:bg-[#FEF0F1]"
                />
              </label>

              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-[#211A1B]">
                  Alamat lengkap pengiriman
                </span>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={Boolean(createdOrder)}
                  className="w-full px-3 py-2.5 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm disabled:bg-[#FEF0F1]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#211A1B]">
                  Kota / Kabupaten
                </span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  disabled={Boolean(createdOrder)}
                  className="w-full px-3 py-2.5 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm disabled:bg-[#FEF0F1]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#211A1B]">
                  Kode Pos
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  disabled={Boolean(createdOrder)}
                  className="w-full px-3 py-2.5 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm tabular-nums disabled:bg-[#FEF0F1]"
                />
              </label>
            </form>
          </section>

          <section
            aria-labelledby="heading-midtrans"
            className="bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 sm:p-8 shadow-brutal-lg flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#D7C1C4] pb-4">
              <div className="flex items-center gap-2.5">
                <Wallet className="w-5 h-5 text-[#8E4959]" strokeWidth={2} aria-hidden="true" />
                <div>
                  <h2 id="heading-midtrans" className="font-bold text-lg text-[#211A1B]">
                    Alur Pembayaran Midtrans Snap
                  </h2>
                  <p className="text-xs text-[#524345]">
                    Pilih metode pembayaran yang aktif pada transaksi sandbox ini.
                  </p>
                </div>
              </div>
              <PaymentStatusBadge status={activePaymentStatus} long />
            </div>

            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
              role="radiogroup"
              aria-label="Metode pembayaran Midtrans"
            >
              {(Object.keys(PAYMENT_METHODS) as PaymentMethodKey[]).map((key) => {
                const info = PAYMENT_METHODS[key];
                const selected = method === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={Boolean(createdOrder)}
                    onClick={() => setMethod(key)}
                    className={`text-left p-3 rounded border-2 flex flex-col gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E4959] disabled:opacity-80 ${
                      selected
                        ? 'border-[#8E4959] bg-[#D48495]/10'
                        : 'border-[#D7C1C4] bg-[#FFFFFF] hover:border-[#211A1B]'
                    }`}
                  >
                    <span className="text-sm font-semibold text-[#211A1B]">
                      {info.subtitle}
                    </span>
                    <span className="text-xs text-[#524345] leading-snug">
                      {info.description}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="bg-[#FEF0F1] border-2 border-[#D7C1C4] rounded p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#524345]">
                  Metode Aktif:{' '}
                  <strong className="text-[#211A1B]">{activeMethodLabel}</strong>
                </span>
                <span className="font-bold text-lg text-[#211A1B] tabular-nums">
                  {activeMethodCode}
                </span>
              </div>
              <span className="text-xs text-[#524345]">
                Disinkronkan langsung ke backend Next.js &amp; log audit webhook.
              </span>
            </div>
          </section>
        </div>

        <aside
          aria-label="Ringkasan pesanan"
          className="lg:col-span-5 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 sm:p-8 shadow-brutal-lg flex flex-col gap-6 sticky top-8"
        >
          <h2 className="font-bold text-xl text-[#211A1B] border-b-2 border-[#D7C1C4] pb-4">
            Ringkasan Pesanan
          </h2>

          {items.length === 0 && !createdOrder ? (
            <div className="py-6 text-center flex flex-col gap-3">
              <p className="text-sm text-[#524345]">
                Keranjang Anda masih kosong.
              </p>
              <Link
                href="/products"
                className="text-sm font-semibold text-[#8E4959] hover:underline"
              >
                Pilih produk di katalog →
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-[#D7C1C4]">
              {items.map((item, idx) => (
                <li
                  key={item.productId}
                  className={`flex items-center gap-4 ${idx > 0 ? 'pt-4' : 'pb-1'} ${
                    idx < items.length - 1 ? 'pb-4' : ''
                  }`}
                >
                  <div className="w-16 h-16 shrink-0 rounded overflow-hidden border border-[#D7C1C4]">
                    <ProductImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#211A1B] leading-snug">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#524345] tabular-nums mt-0.5">
                      {item.quantity} × {formatRupiah(item.price)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[#211A1B] tabular-nums whitespace-nowrap">
                    {formatRupiah(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {errorMsg ? (
            <div
              role="alert"
              className="p-3 rounded bg-[#FFDAD6] text-[#93000A] border border-[#BA1A1A] text-xs font-semibold"
            >
              {errorMsg}
            </div>
          ) : null}

          <dl className="border-t-2 border-[#D7C1C4] pt-4 flex flex-col gap-2.5 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-[#524345]">
                Subtotal Produk ({createdOrder ? 'Transaksi dibuat' : `${totalCount} item`})
              </dt>
              <dd className="text-[#211A1B] tabular-nums">
                {formatRupiah(
                  createdOrder ? createdOrder.total - SHIPPING_FEE_REGULAR : subtotal
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#524345]">Ongkos Kirim Reguler</dt>
              <dd className="text-[#211A1B] tabular-nums">
                {formatRupiah(
                  items.length > 0 || createdOrder ? SHIPPING_FEE_REGULAR : 0
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t-2 border-[#211A1B] pt-3 mt-1">
              <dt className="font-bold text-base text-[#211A1B]">Total Tagihan</dt>
              <dd className="font-bold text-2xl text-[#8E4959] tabular-nums">
                {formatRupiah(createdOrder ? createdOrder.total : total)}
              </dd>
            </div>
          </dl>

          {activePaymentStatus === 'PAID' && createdOrder ? (
            <button
              type="button"
              disabled
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-[#146C43] text-white border-2 border-[#211A1B] text-sm font-semibold"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Pembayaran Terverifikasi</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting || (items.length === 0 && !createdOrder)}
              onClick={handleCreateOrder}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm hover:bg-[#D48495] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E4959] disabled:opacity-50 transition-all text-sm font-semibold"
            >
              {currentUser ? (
                <Lock className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              ) : (
                <LogIn className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              )}
              <span>
                {submitting
                  ? 'Menyimpan ke server...'
                  : createdOrder
                    ? 'Buka Jendela Pembayaran Midtrans'
                    : currentUser
                      ? `Bayar ${formatRupiah(total)} via Midtrans`
                      : 'Masuk & Lanjutkan Bayar'}
              </span>
            </button>
          )}

          {createdOrder ? (
            <Link
              href={`/confirmation/${createdOrder.orderNumber}`}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-[#D1E7DD] text-[#0A3622] border-2 border-[#211A1B] hover:opacity-95 text-sm font-semibold transition-opacity"
            >
              <ReceiptText className="w-[18px] h-[18px]" />
              <span>Lihat Konfirmasi Pembayaran</span>
            </Link>
          ) : null}

          <p className="text-xs text-[#524345] text-center">
            Harga diverifikasi langsung oleh backend Next.js API Route Handler.
          </p>
        </aside>
      </main>

      {snapOpen && createdOrder ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211A1B]/60"
          role="dialog"
          aria-modal="true"
          aria-label="Jendela Pembayaran Midtrans Snap"
        >
          <div className="w-full max-w-md bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md shadow-brutal-lg overflow-hidden">
            <header className="bg-[#8E4959] text-white px-5 py-4 border-b-2 border-[#211A1B] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold opacity-90">Midtrans Snap Sandbox</p>
                <h3 className="font-bold text-base">ShopEase Store</h3>
              </div>
              <button
                type="button"
                onClick={() => setSnapOpen(false)}
                aria-label="Tutup jendela Snap"
                className="p-1.5 rounded bg-white/15 hover:bg-white/25 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="p-5 flex flex-col gap-5">
              <div className="bg-[#FEF0F1] border border-[#D7C1C4] rounded p-4 flex flex-col gap-1">
                <span className="text-xs text-[#524345]">
                  Order #{createdOrder.orderNumber}
                </span>
                <span className="font-bold text-2xl text-[#211A1B] tabular-nums">
                  {formatRupiah(createdOrder.total)}
                </span>
                <span className="text-xs font-mono text-[#524345] truncate">
                  Token: {createdOrder.snapToken}
                </span>
              </div>

              <div className="border-2 border-[#D7C1C4] rounded p-4 flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#524345]">
                  {createdOrder.paymentMethodLabel}
                </span>
                <span className="font-bold text-lg text-[#211A1B] tabular-nums">
                  {createdOrder.paymentCode}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold text-[#524345]">
                  Pilih hasil simulasi notifikasi webhook Midtrans (diproses oleh Next.js API):
                </p>
                <button
                  type="button"
                  disabled={simulating}
                  onClick={() => handleSimulateWebhook('settlement')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-[#146C43] text-white border-2 border-[#211A1B] text-sm font-semibold hover:opacity-95 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {simulating ? 'Memverifikasi...' : 'Selesaikan Pembayaran (Settlement)'}
                  </span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={simulating}
                    onClick={() => handleSimulateWebhook('pending')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded bg-[#FFF3CD] text-[#664D03] border-2 border-[#211A1B] text-xs font-semibold hover:opacity-95 disabled:opacity-50"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Tetap Pending</span>
                  </button>
                  <button
                    type="button"
                    disabled={simulating}
                    onClick={() => handleSimulateWebhook('expire')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded bg-[#FFDAD6] text-[#93000A] border-2 border-[#211A1B] text-xs font-semibold hover:opacity-95 disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Simulasi Expire</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
