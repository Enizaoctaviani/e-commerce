'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  EnrichedProduct,
  fetchActiveProducts,
  fetchCategories,
} from '@/lib/api-client';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '@/lib/seed-data';
import { Category } from '@/lib/types';
import { CustomerHeader } from '@/components/layout/CustomerHeader';
import { CustomerFooter } from '@/components/layout/CustomerFooter';
import { CatalogClient } from '@/components/product/CatalogClient';

const FALLBACK_PRODUCTS: EnrichedProduct[] = SEED_PRODUCTS.map((p) => ({
  ...p,
  category: SEED_CATEGORIES.find((c) => c.id === p.categoryId) || null,
}));

function ProductsContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [products, setProducts] = useState<EnrichedProduct[]>(FALLBACK_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);

  useEffect(() => {
    let active = true;
    Promise.all([fetchActiveProducts(), fetchCategories()])
      .then(([prodList, catList]) => {
        if (!active) return;
        if (prodList.length > 0) setProducts(prodList);
        if (catList.length > 0) setCategories(catList);
      })
      .catch(() => {
        // Keep fallback catalog preview
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-bold text-2xl sm:text-[32px] tracking-tight text-[#211A1B]">
          Katalog Produk
        </h1>
        <p className="text-sm text-[#524345]">
          Telusuri koleksi jam tangan, dompet kulit, dan tas selempang ShopEase dari backend Next.js API.
        </p>
      </div>

      <CatalogClient
        key={`${initialCategory}-${initialQuery}`}
        initialProducts={products}
        categories={categories}
        initialCategory={initialCategory}
        initialQuery={initialQuery}
      />
    </main>
  );
}

export default function ProductsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8F7]">
      <CustomerHeader />
      <Suspense
        fallback={
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
            <div className="h-64 bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md animate-pulse" />
          </main>
        }
      >
        <ProductsContent />
      </Suspense>
      <CustomerFooter />
    </div>
  );
}
