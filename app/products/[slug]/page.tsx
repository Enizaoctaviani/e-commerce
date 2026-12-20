'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  EnrichedProduct,
  fetchActiveProducts,
  fetchProductBySlug,
} from '@/lib/api-client';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '@/lib/seed-data';
import { CustomerHeader } from '@/components/layout/CustomerHeader';
import { CustomerFooter } from '@/components/layout/CustomerFooter';
import { ProductDetailClient } from '@/components/product/ProductDetailClient';

const FALLBACK_PRODUCTS: EnrichedProduct[] = SEED_PRODUCTS.map((p) => ({
  ...p,
  category: SEED_CATEGORIES.find((c) => c.id === p.categoryId) || null,
}));

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === 'string' ? params.slug : '';

  const [product, setProduct] = useState<EnrichedProduct | null>(null);
  const [related, setRelated] = useState<EnrichedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let active = true;

    Promise.all([fetchProductBySlug(slug), fetchActiveProducts()])
      .then(([found, allActive]) => {
        if (!active) return;
        if (found) {
          setProduct(found);
          setRelated(allActive.filter((p) => p.id !== found.id).slice(0, 3));
        } else {
          const fallback = FALLBACK_PRODUCTS.find(
            (p) => p.slug === slug || p.id === slug
          );
          if (fallback) {
            setProduct(fallback);
            setRelated(
              FALLBACK_PRODUCTS.filter((p) => p.id !== fallback.id).slice(0, 3)
            );
          } else {
            setProduct(null);
          }
        }
      })
      .catch(() => {
        if (!active) return;
        const fallback = FALLBACK_PRODUCTS.find(
          (p) => p.slug === slug || p.id === slug
        );
        if (fallback) {
          setProduct(fallback);
          setRelated(
            FALLBACK_PRODUCTS.filter((p) => p.id !== fallback.id).slice(0, 3)
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8F7]">
      <CustomerHeader />
      {loading ? (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
          <div className="h-[460px] bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md animate-pulse" />
        </main>
      ) : product ? (
        <ProductDetailClient product={product} related={related} />
      ) : (
        <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-16 text-center flex flex-col items-center gap-4">
          <h1 className="font-bold text-2xl text-[#211A1B]">Produk Tidak Ditemukan</h1>
          <p className="text-sm text-[#524345]">
            Produk mungkin sudah dinonaktifkan atau alamat tautan tidak sesuai.
          </p>
          <Link
            href="/products"
            className="px-5 py-2.5 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] text-sm font-semibold hover:bg-[#D48495]"
          >
            Kembali ke Katalog
          </Link>
        </main>
      )}
      <CustomerFooter />
    </div>
  );
}
