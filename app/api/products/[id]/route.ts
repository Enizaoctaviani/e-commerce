import { NextRequest, NextResponse } from 'next/server';
import {
  readSessionTokenFromRequest,
  requireAdminUser,
} from '@/lib/server/auth';
import { getUserBySessionToken, readDb, updateDb } from '@/lib/server/db';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = getUserBySessionToken(readSessionTokenFromRequest(req));
  if (!requireAdminUser(user)) {
    return NextResponse.json(
      { ok: false, message: 'Hanya admin yang dapat mengubah produk.' },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  let body: {
    categoryId?: string;
    name?: string;
    sku?: string;
    price?: number;
    stock?: number;
    description?: string;
    imageUrl?: string;
    isActive?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Format data request tidak valid.' },
      { status: 400 }
    );
  }

  const dbSnapshot = readDb();
  const existing = dbSnapshot.products.find((p) => p.id === id);
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: 'Produk tidak ditemukan.' },
      { status: 404 }
    );
  }

  const product = updateDb((db) => {
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const current = db.products[idx];
    const nextCat = body.categoryId
      ? db.categories.find((c) => c.id === body.categoryId) || current.category
      : current.category;
    const cleanImg =
      body.imageUrl !== undefined
        ? String(body.imageUrl).trim().slice(0, 1000)
        : current.imageUrl;

    const updated = {
      ...current,
      categoryId: nextCat?.id || current.categoryId,
      categoryName: nextCat?.name || current.categoryName,
      categorySlug: nextCat?.slug || current.categorySlug,
      category: nextCat || null,
      name:
        body.name !== undefined
          ? String(body.name).trim().slice(0, 120)
          : current.name,
      sku:
        body.sku !== undefined
          ? String(body.sku)
              .trim()
              .toUpperCase()
              .replace(/[^A-Z0-9-]/g, '-')
              .slice(0, 40)
          : current.sku,
      price:
        body.price !== undefined
          ? Math.max(1000, Math.round(Number(body.price)))
          : current.price,
      stock:
        body.stock !== undefined
          ? Math.max(0, Math.round(Number(body.stock)))
          : current.stock,
      description:
        body.description !== undefined
          ? String(body.description).trim().slice(0, 1000)
          : current.description,
      imageUrl: cleanImg,
      gallery: cleanImg ? [cleanImg] : current.gallery,
      isActive:
        body.isActive !== undefined ? Boolean(body.isActive) : current.isActive,
    };
    db.products[idx] = updated;
    return updated;
  });

  return NextResponse.json({ ok: true, product });
}
