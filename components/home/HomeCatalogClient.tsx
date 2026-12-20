'use client';

import { useEffect, useState } from 'react';
import {
  EnrichedProduct,
  fetchActiveProducts,
  fetchCategories,
} from '@/lib/api-client';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '@/lib/seed-data';
import { Category } from '@/lib/types';
import { CatalogClient } from '@/components/product/CatalogClient';

const FALLBACK_PRODUCTS: EnrichedProduct[] = SEED_PRODUCTS.map((p) => ({
  ...p,
  category: SEED_CATEGORIES.find((c) => c.id === p.categoryId) || null,
}));

export function HomeCatalogClient() {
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
        // Keep fallback catalog preview if request fails
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <CatalogClient initialProducts={products} categories={categories} />
    </div>
  );
}
