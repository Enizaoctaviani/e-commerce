'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Category, Product } from '@/lib/types';
import { ProductCard } from '@/components/product/ProductCard';

interface CatalogClientProps {
  initialProducts: (Product & { category?: Category | null })[];
  categories: Category[];
  initialCategory?: string;
  initialQuery?: string;
}

export function CatalogClient({
  initialProducts,
  categories,
  initialCategory = 'all',
  initialQuery = '',
}: CatalogClientProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');

  const filtered = useMemo(() => {
    let list = [...initialProducts];

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category?.slug === selectedCategory);
    }

    const trimmed = query.trim().toLowerCase();
    if (trimmed) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.description.toLowerCase().includes(trimmed) ||
          p.sku.toLowerCase().includes(trimmed)
      );
    }

    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [initialProducts, selectedCategory, query, sortBy]);

  return (
    <div className="flex flex-col gap-6">
      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b-2 border-[#D7C1C4]">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter kategori produk"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full border-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'border-[#211A1B] bg-[#8E4959] text-white'
                : 'border-[#D7C1C4] bg-[#FFFFFF] text-[#211A1B] hover:border-[#211A1B]'
            }`}
          >
            Semua Produk
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-4 py-2 rounded-full border-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedCategory === cat.slug
                  ? 'border-[#211A1B] bg-[#8E4959] text-white'
                  : 'border-[#D7C1C4] bg-[#FFFFFF] text-[#211A1B] hover:border-[#211A1B]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <label className="relative flex items-center min-w-[220px]">
            <span className="sr-only">Cari di katalog</span>
            <Search className="w-4 h-4 text-[#524345] absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama atau SKU..."
              className="w-full pl-9 pr-3 py-2 rounded bg-[#FFFFFF] text-[#211A1B] placeholder:text-[#524345] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-xs"
            />
          </label>

          <label className="inline-flex items-center gap-2 bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded px-3 py-2 text-xs font-semibold text-[#211A1B]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#524345]" />
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'newest' | 'price_asc' | 'price_desc')
              }
              aria-label="Urutkan produk"
              className="bg-transparent focus:outline-none text-xs font-semibold text-[#211A1B]"
            >
              <option value="newest">Terbaru</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
            </select>
          </label>
        </div>
      </div>

      {/* Count */}
      <p className="text-xs text-[#524345] tabular-nums">
        Menampilkan <strong className="text-[#211A1B]">{filtered.length}</strong> produk aktif
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md p-12 text-center flex flex-col items-center gap-3">
          <p className="text-base font-bold text-[#211A1B]">
            Produk tidak ditemukan
          </p>
          <p className="text-sm text-[#524345]">
            Ubah kata kunci pencarian atau pilih kategori lain.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setQuery('');
            }}
            className="mt-1 px-4 py-2 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] text-xs font-semibold hover:bg-[#D48495]"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
