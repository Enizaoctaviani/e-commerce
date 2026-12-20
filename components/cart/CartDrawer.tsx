'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useCart } from './CartProvider';
import { formatRupiah } from '@/lib/format';
import { SHIPPING_FEE_REGULAR } from '@/lib/types';
import { ProductImage } from '@/components/ui/ProductImage';

export function CartDrawer() {
  const { items, subtotal, isDrawerOpen, closeDrawer, updateQuantity, removeItem } =
    useCart();

  return (
    <AnimatePresence>
      {isDrawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang Belanja"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeDrawer}
            className="absolute inset-0 bg-[#211A1B]/50"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            className="relative z-10 w-full max-w-md bg-[#FFFFFF] border-l-2 border-[#211A1B] h-full flex flex-col"
          >
            <header className="px-6 h-16 border-b-2 border-[#211A1B] flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#8E4959]" strokeWidth={2} />
                <h2 className="text-lg font-bold text-[#211A1B]">Keranjang Belanja</h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Tutup keranjang"
                className="w-9 h-9 rounded border-2 border-[#D7C1C4] flex items-center justify-center text-[#211A1B] hover:border-[#211A1B] transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-12">
                  <div className="w-14 h-14 rounded-md bg-[#FEF0F1] border-2 border-[#D7C1C4] flex items-center justify-center text-[#78555C]">
                    <ShoppingBag className="w-6 h-6" strokeWidth={1.75} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-base font-semibold text-[#211A1B]">
                      Keranjang masih kosong
                    </p>
                    <p className="text-sm text-[#524345]">
                      Pilih produk dari katalog untuk mulai berbelanja.
                    </p>
                  </div>
                  <Link
                    href="/products"
                    onClick={closeDrawer}
                    className="px-5 py-2.5 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm text-sm font-semibold hover:bg-[#D48495] transition-colors"
                  >
                    Jelajahi Katalog
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[#D7C1C4] flex flex-col gap-4">
                  {items.map((item, idx) => (
                    <li
                      key={item.productId}
                      className={`flex items-start gap-4 ${idx > 0 ? 'pt-4' : ''}`}
                    >
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeDrawer}
                        className="w-16 h-16 shrink-0 rounded overflow-hidden border border-[#D7C1C4]"
                      >
                        <ProductImage
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={closeDrawer}
                            className="text-sm font-semibold text-[#211A1B] hover:text-[#8E4959] leading-snug"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            aria-label={`Hapus ${item.name}`}
                            className="text-[#857375] hover:text-[#BA1A1A] p-0.5 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={1.8} />
                          </button>
                        </div>
                        <p className="text-xs text-[#524345] tabular-nums">
                          {formatRupiah(item.price)}
                        </p>
                        <div className="flex items-center justify-between pt-1">
                          <div className="inline-flex items-center border-2 border-[#211A1B] rounded bg-[#FFFFFF]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              aria-label="Kurangi jumlah"
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#FEF0F1]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              aria-label="Tambah jumlah"
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#FEF0F1]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-[#211A1B] tabular-nums">
                            {formatRupiah(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 ? (
              <footer className="border-t-2 border-[#211A1B] p-6 bg-[#FEF0F1] flex flex-col gap-3 shrink-0">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#524345]">Subtotal Produk</span>
                  <span className="font-semibold text-[#211A1B] tabular-nums">
                    {formatRupiah(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#524345]">Ongkos Kirim Reguler</span>
                  <span className="text-[#211A1B] tabular-nums">
                    {formatRupiah(SHIPPING_FEE_REGULAR)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#D7C1C4]">
                  <span className="text-sm font-bold text-[#211A1B]">Estimasi Total</span>
                  <span className="text-lg font-bold text-[#8E4959] tabular-nums">
                    {formatRupiah(subtotal + SHIPPING_FEE_REGULAR)}
                  </span>
                </div>
                <div className="flex flex-col gap-2 pt-1">
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm text-sm font-semibold hover:bg-[#D48495] transition-colors"
                  >
                    <span>Lanjut ke Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="w-full inline-flex items-center justify-center px-5 py-2.5 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#211A1B] text-sm font-semibold hover:bg-[#F8EBEC] transition-colors"
                  >
                    Lihat Halaman Keranjang
                  </Link>
                </div>
              </footer>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
