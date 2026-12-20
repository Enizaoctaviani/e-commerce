import Link from 'next/link';
import { ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { HERO_BANNER_IMAGE } from '@/lib/client-constants';
import { CustomerHeader } from '@/components/layout/CustomerHeader';
import { CustomerFooter } from '@/components/layout/CustomerFooter';
import { HomeCatalogClient } from '@/components/home/HomeCatalogClient';
import { ProductImage } from '@/components/ui/ProductImage';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8F7]">
      <CustomerHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-12">
        {/* Editorial Storefront Hero */}
        <section
          aria-label="Koleksi unggulan ShopEase"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
        >
          <div className="lg:col-span-5 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 sm:p-8 shadow-brutal-lg flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-4">
              <p className="text-xs font-semibold text-[#8E4959] tracking-wide">
                Koleksi Kurasi 2026 · Jam, Kulit &amp; Aksesori
              </p>
              <h1 className="font-bold text-3xl sm:text-[40px] sm:leading-[46px] tracking-tight text-[#211A1B] text-balance">
                Aksesori Harian Bergaya Minimalis &amp; Tahan Lama
              </h1>
              <p className="text-sm sm:text-base text-[#524345] leading-relaxed max-w-prose">
                Temukan jam tangan analog, dompet kulit nabati, dan tas kanvas pilihan
                dengan data katalog langsung dari backend Next.js API dan checkout Midtrans Snap.
              </p>
            </div>

            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/products/jam-tangan-analog-kulit-40mm"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm hover:bg-[#D48495] transition-colors text-sm font-semibold whitespace-nowrap"
                >
                  <span>Lihat Produk Unggulan</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#211A1B] hover:bg-[#FEF0F1] transition-colors text-sm font-semibold whitespace-nowrap"
                >
                  <span>Buka Katalog</span>
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t-2 border-[#D7C1C4]">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#8E4959] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-[#211A1B]">Next.js API &amp; Midtrans</p>
                    <p className="text-xs text-[#524345]">VA, QRIS &amp; E-Wallet</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Truck className="w-4 h-4 text-[#8E4959] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-[#211A1B]">Ongkir Tetap</p>
                    <p className="text-xs text-[#524345] tabular-nums">Rp 18.000 Reguler</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md overflow-hidden shadow-brutal-lg min-h-[280px] lg:min-h-0">
            <ProductImage
              src={HERO_BANNER_IMAGE}
              alt="Koleksi jam tangan analog, dompet kulit nabati, dan kacamata asetat ShopEase"
              fallbackLabel="Koleksi ShopEase"
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* Catalog Section */}
        <section id="katalog" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-bold text-2xl text-[#211A1B]">
                Katalog Produk Pilihan
              </h2>
              <p className="text-sm text-[#524345] mt-1">
                Harga dan stok diperbarui langsung dari server Next.js.
              </p>
            </div>
            <Link
              href="/orders"
              className="text-xs font-semibold text-[#8E4959] hover:underline whitespace-nowrap"
            >
              Riwayat Pesanan Saya →
            </Link>
          </div>

          <HomeCatalogClient />
        </section>
      </main>

      <CustomerFooter />
    </div>
  );
}
