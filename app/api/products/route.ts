import { NextRequest, NextResponse } from 'next/server';
import {
  readSessionTokenFromRequest,
  requireAdminUser,
} from '@/lib/server/auth';
import { generateId, getUserBySessionToken, readDb, updateDb } from '@/lib/server/db';
import { slugify } from '@/lib/format';

export async function GET(req: NextRequest) {
  const db = readDb();
  const activeOnly = req.nextUrl.searchParams.get('activeOnly') !== 'false';
  const slug = req.nextUrl.searchParams.get('slug');

  if (slug) {
    const found = db.products.find(
      (p) => (p.slug === slug || p.id === slug) && (!activeOnly || p.isActive)
    );
    return NextResponse.json({ product: found || null });
  }

  const user = getUserBySessionToken(readSessionTokenFromRequest(req));
  const includeInactive = !activeOnly && requireAdminUser(user);

  const products = db.products
    .filter((p) => (includeInactive ? true : p.isActive))
    .map((p) => ({
      ...p,
      category: db.categories.find((c) => c.id === p.categoryId) || p.category || null,
    }))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const user = getUserBySessionToken(readSessionTokenFromRequest(req));
  if (!requireAdminUser(user)) {
    return NextResponse.json(
      { ok: false, message: 'Hanya admin yang dapat menambah produk.' },
      { status: 403 }
    );
  }

  let body: {
    categoryId?: string;
    name?: string;
    sku?: string;
    price?: number;
    stock?: number;
    description?: string;
    imageUrl?: string;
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
  const cat = dbSnapshot.categories.find((c) => c.id === body.categoryId);
  if (!cat) {
    return NextResponse.json(
      { ok: false, message: 'Kategori tidak ditemukan.' },
      { status: 400 }
    );
  }

  const cleanName = String(body.name || '').trim().slice(0, 120);
  const cleanSku = String(body.sku || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '-')
    .slice(0, 40);
  const cleanDesc = String(body.description || '').trim().slice(0, 1000);
  const safePrice = Math.max(1000, Math.round(Number(body.price || 0)));
  const safeStock = Math.max(0, Math.round(Number(body.stock || 0)));
  const cleanImg = String(body.imageUrl || '').trim().slice(0, 1000);

  if (cleanName.length < 3 || cleanDesc.length < 10) {
    return NextResponse.json(
      {
        ok: false,
        message: 'Nama produk minimal 3 karakter dan deskripsi minimal 10 karakter.',
      },
      { status: 400 }
    );
  }

  const id = generateId('prod');
  const slugBase = slugify(cleanName) || 'produk-shopease';

  const product = updateDb((db) => {
    const record = {
      id,
      categoryId: cat.id,
      categoryName: cat.name,
      categorySlug: cat.slug,
      category: cat,
      name: cleanName,
      slug: `${slugBase}-${id.slice(-4)}`,
      sku: cleanSku || `SE-${Date.now().toString().slice(-4)}`,
      description: cleanDesc,
      price: safePrice,
      stock: safeStock,
      imageUrl: cleanImg,
      gallery: cleanImg ? [cleanImg] : [],
      specs: [
        { label: 'Material', value: 'Kulit & Aksesori Pilihan' },
        { label: 'Garansi Toko', value: 'Resmi 12 Bulan' },
      ],
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    db.products.push(record);
    return record;
  });

  return NextResponse.json({ ok: true, product }, { status: 201 });
}
