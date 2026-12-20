'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ChevronRight,
  Minus,
  Plus,
  ShoppingCart,
} from 'lucide-react';
import { Category, Product } from '@/lib/types';
import { formatRupiah } from '@/lib/format';
import { useCart } from '@/components/cart/CartProvider';
import { ProductImage } from '@/components/ui/ProductImage';
import { ProductCard } from '@/components/product/ProductCard';

interface ProductDetailClientProps {
  product: Product & { category?: Category | null };
  related: (Product & { category?: Category | null })[];
}

export function ProductDetailClient({ product, related }: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const gallery = product.gallery.length > 0 ? product.gallery : [product.imageUrl];

  const [selectedImage, setSelectedImage] = useState(gallery[0]);
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleAddToCart = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        stock: product.stock,
        imageUrl: product.imageUrl,
      },
      qty
    );
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1200);
  };

  const handleBuyNow = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        stock: product.stock,
        imageUrl: product.imageUrl,
      },
      qty
    );
    router.push('/checkout');
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
        <Link href="/" className="text-[#524345] hover:text-[#211A1B]">
          Beranda
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#524345]" aria-hidden="true" />
        <Link
          href={`/products?category=${product.category?.slug || 'all'}`}
          className="text-[#524345] hover:text-[#211A1B]"
        >
          {product.category?.name || 'Katalog'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#524345]" aria-hidden="true" />
        <span className="font-semibold text-[#211A1B] truncate">{product.name}</span>
      </nav>

      {/* Detail Produk Grid (Verbatim parity with Stitch Detail_Produk.html) */}
      <section
        aria-label="Informasi detail produk"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left: Gallery */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md overflow-hidden shadow-brutal-lg">
            <ProductImage
              src={selectedImage}
              alt={`Tampilan utama ${product.name}`}
              fallbackLabel={product.name}
              className="w-full h-[360px] sm:h-[420px] object-cover"
            />
          </div>

          {gallery.length > 1 ? (
            <div className="grid grid-cols-3 gap-4">
              {gallery.slice(0, 3).map((imgUrl, idx) => {
                const isSelected = selectedImage === imgUrl;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(imgUrl)}
                    aria-label={`Lihat foto ${product.name} ke-${idx + 1}`}
                    className={`bg-[#FFFFFF] border-2 rounded overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E4959] transition-colors ${
                      isSelected
                        ? 'border-[#8E4959]'
                        : 'border-[#D7C1C4] hover:border-[#211A1B]'
                    }`}
                  >
                    <ProductImage
                      src={imgUrl}
                      alt={`${product.name} foto ${idx + 1}`}
                      className="w-full h-24 object-cover"
                    />
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Right: Info, Specs, Stepper, Actions */}
        <div className="lg:col-span-6 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F4DDE0] text-[#524345]">
              {product.category?.name || 'Katalog'}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tabular-nums ${
                product.stock > 0
                  ? 'bg-[#D1E7DD] text-[#0A3622]'
                  : 'bg-[#FFDAD6] text-[#93000A]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
              <span>
                {product.stock > 0
                  ? `Stok Tersedia: ${product.stock} unit`
                  : 'Stok Habis'}
              </span>
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-bold text-2xl sm:text-[32px] sm:leading-[38px] tracking-tight text-[#211A1B] text-balance">
              {product.name}
            </h1>
            <div className="flex items-baseline gap-4 flex-wrap">
              <p className="font-bold text-2xl text-[#8E4959] tabular-nums">
                {formatRupiah(product.price)}
              </p>
              <span className="text-xs font-semibold text-[#524345]">
                SKU: {product.sku}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="border-t-2 border-[#D7C1C4] pt-4 flex flex-col gap-3">
            <h2 className="text-base font-semibold text-[#211A1B]">
              Deskripsi Produk
            </h2>
            <p className="text-sm leading-relaxed text-[#524345] max-w-prose">
              {product.description}
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="bg-[#FEF0F1] rounded p-3 border border-[#D7C1C4]"
                >
                  <dt className="text-xs font-semibold text-[#524345]">
                    {spec.label}
                  </dt>
                  <dd className="text-sm font-semibold text-[#211A1B] tabular-nums mt-0.5">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Quantity & Actions */}
          <div className="border-t-2 border-[#D7C1C4] pt-4 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-[#211A1B]">
                  Jumlah Pembelian
                </span>
                <span className="text-xs text-[#524345] tabular-nums">
                  Maksimal {product.stock} unit sesuai stok
                </span>
              </div>

              <div className="inline-flex items-center border-2 border-[#211A1B] rounded bg-[#FFFFFF]">
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  aria-label="Kurangi jumlah"
                  disabled={qty <= 1 || product.stock === 0}
                  className="w-10 h-10 flex items-center justify-center text-[#211A1B] hover:bg-[#FEF0F1] disabled:opacity-40 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-base font-semibold text-[#211A1B] tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQty((prev) => Math.min(Math.max(1, product.stock), prev + 1))
                  }
                  aria-label="Tambah jumlah"
                  disabled={qty >= product.stock || product.stock === 0}
                  className="w-10 h-10 flex items-center justify-center text-[#211A1B] hover:bg-[#FEF0F1] disabled:opacity-40 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between py-2.5 px-3.5 rounded bg-[#FEF0F1] border border-[#D7C1C4]">
              <span className="text-sm text-[#524345]">Subtotal</span>
              <span className="text-lg font-bold text-[#211A1B] tabular-nums">
                {formatRupiah(qty * product.price)}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={handleAddToCart}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm hover:bg-[#D48495] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E4959] disabled:opacity-50 transition-all text-sm font-semibold whitespace-nowrap"
              >
                <ShoppingCart className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                <span>
                  {addedFeedback ? 'Tersimpan di Keranjang' : 'Tambah ke Keranjang'}
                </span>
              </button>
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={handleBuyNow}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#211A1B] hover:bg-[#FEF0F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E4959] disabled:opacity-50 transition-colors text-sm font-semibold whitespace-nowrap"
              >
                <span>Beli Langsung</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 ? (
        <section className="flex flex-col gap-5 pt-4 border-t-2 border-[#D7C1C4]">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-[#211A1B]">
              Produk Pilihan Lainnya
            </h2>
            <Link
              href="/products"
              className="text-sm font-semibold text-[#8E4959] hover:underline whitespace-nowrap"
            >
              Lihat Semua
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
