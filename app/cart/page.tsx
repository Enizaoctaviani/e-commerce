'use client';

import Link from 'next/link';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/components/cart/CartProvider';
import { CustomerHeader } from '@/components/layout/CustomerHeader';
import { CustomerFooter } from '@/components/layout/CustomerFooter';
import { ProductImage } from '@/components/ui/ProductImage';
import { formatRupiah } from '@/lib/format';
import { SHIPPING_FEE_REGULAR } from '@/lib/types';

export default function CartPage() {
  const { items, subtotal, totalCount, updateQuantity, removeItem, clearCart } =
    useCart();

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8F7]">
      <CustomerHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-bold text-2xl sm:text-[32px] tracking-tight text-[#211A1B]">
              Keranjang Belanja
            </h1>
            <p className="text-sm text-[#524345] mt-1 tabular-nums">
              {totalCount} item siap dilanjutkan ke checkout Midtrans Snap.
            </p>
          </div>
          {items.length > 0 ? (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-[#BA1A1A] hover:underline"
            >
              Kosongkan Keranjang
            </button>
          ) : null}
        </div>

        {items.length === 0 ? (
          <div className="bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-12 text-center shadow-brutal-md flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-md bg-[#FEF0F1] border-2 border-[#D7C1C4] flex items-center justify-center text-[#78555C]">
              <ShoppingBag className="w-7 h-7" strokeWidth={1.75} />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-bold text-lg text-[#211A1B]">
                Keranjang Anda masih kosong
              </h2>
              <p className="text-sm text-[#524345]">
                Tambahkan produk dari katalog sebelum melanjutkan ke pembayaran.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm text-sm font-semibold hover:bg-[#D48495]"
            >
              <span>Jelajahi Katalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <section className="lg:col-span-8 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md overflow-hidden">
              <ul className="divide-y-2 divide-[#D7C1C4]">
                {items.map((item) => (
                  <li
                    key={item.productId}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      className="w-24 h-20 shrink-0 rounded overflow-hidden border-2 border-[#D7C1C4]"
                    >
                      <ProductImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <Link
                        href={`/products/${item.slug}`}
                        className="font-bold text-base text-[#211A1B] hover:text-[#8E4959]"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-[#524345] tabular-nums">
                        {formatRupiah(item.price)} · Maks. {item.stock} unit
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="inline-flex items-center border-2 border-[#211A1B] rounded bg-[#FFFFFF]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          aria-label="Kurangi jumlah"
                          className="w-9 h-9 flex items-center justify-center hover:bg-[#FEF0F1]"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-10 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          aria-label="Tambah jumlah"
                          className="w-9 h-9 flex items-center justify-center hover:bg-[#FEF0F1]"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <span className="font-bold text-base text-[#211A1B] tabular-nums min-w-[100px] text-right">
                        {formatRupiah(item.price * item.quantity)}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Hapus ${item.name}`}
                        className="p-2 rounded border border-[#D7C1C4] text-[#857375] hover:text-[#BA1A1A] hover:border-[#BA1A1A] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <aside className="lg:col-span-4 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 shadow-brutal-lg flex flex-col gap-5 sticky top-24">
              <h2 className="font-bold text-lg text-[#211A1B] border-b-2 border-[#D7C1C4] pb-3">
                Ringkasan Belanja
              </h2>
              <dl className="flex flex-col gap-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-[#524345]">Subtotal ({totalCount} item)</dt>
                  <dd className="text-[#211A1B] font-semibold tabular-nums">
                    {formatRupiah(subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#524345]">Ongkos Kirim Reguler</dt>
                  <dd className="text-[#211A1B] tabular-nums">
                    {formatRupiah(SHIPPING_FEE_REGULAR)}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t-2 border-[#211A1B] pt-3 mt-1">
                  <dt className="font-bold text-[#211A1B]">Total Tagihan</dt>
                  <dd className="font-bold text-xl text-[#8E4959] tabular-nums">
                    {formatRupiah(subtotal + SHIPPING_FEE_REGULAR)}
                  </dd>
                </div>
              </dl>

              <Link
                href="/checkout"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm hover:bg-[#D48495] transition-colors text-sm font-semibold"
              >
                <span>Lanjut ke Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/products"
                className="w-full text-center text-xs font-semibold text-[#524345] hover:text-[#211A1B]"
              >
                ← Lanjut Belanja
              </Link>
            </aside>
          </div>
        )}
      </main>

      <CustomerFooter />
    </div>
  );
}
