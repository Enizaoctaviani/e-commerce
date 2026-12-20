'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Product } from '@/lib/types';
import { formatRupiah } from '@/lib/format';
import { useCart } from '@/components/cart/CartProvider';
import { ProductImage } from '@/components/ui/ProductImage';

interface ProductCardProps {
  product: Product & { category?: { name: string; slug: string } | null };
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();

  return (
    <article className="group h-full bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-brutal-md">
      <Link
        href={`/products/${product.slug}`}
        className="block aspect-[4/3] w-full overflow-hidden border-b-2 border-[#211A1B] bg-[#FEF0F1]"
      >
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          fallbackLabel={product.name}
          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#524345]">
            <span className="font-semibold truncate">
              {product.category?.name || 'Koleksi ShopEase'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums shrink-0">
              {product.stock > 0 ? `Stok ${product.stock}` : 'Habis'}
            </span>
          </div>
          <Link
            href={`/products/${product.slug}`}
            className="font-bold text-base text-[#211A1B] hover:text-[#8E4959] leading-snug line-clamp-2 transition-colors"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#D7C1C4]">
          <span className="font-bold text-base text-[#8E4959] tabular-nums whitespace-nowrap">
            {formatRupiah(product.price)}
          </span>
          <button
            type="button"
            disabled={product.stock === 0}
            onClick={() =>
              addItem({
                productId: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                stock: product.stock,
                imageUrl: product.imageUrl,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] text-xs font-semibold hover:bg-[#D48495] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
            <span>Tambah</span>
          </button>
        </div>
      </div>
    </article>
  );
}
