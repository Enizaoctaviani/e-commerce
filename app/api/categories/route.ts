import { NextRequest, NextResponse } from 'next/server';
import {
  readSessionTokenFromRequest,
  requireAdminUser,
} from '@/lib/server/auth';
import { generateId, getUserBySessionToken, readDb, updateDb } from '@/lib/server/db';
import { slugify } from '@/lib/format';

export async function GET() {
  const db = readDb();
  const categories = db.categories.map((cat) => ({
    ...cat,
    productCount: db.products.filter((p) => p.categoryId === cat.id).length,
  }));
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const user = getUserBySessionToken(readSessionTokenFromRequest(req));
  if (!requireAdminUser(user)) {
    return NextResponse.json(
      { ok: false, message: 'Hanya admin yang dapat menambah kategori.' },
      { status: 403 }
    );
  }

  let body: { name?: string; description?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Format data request tidak valid.' },
      { status: 400 }
    );
  }

  const cleanName = String(body.name || '').trim().slice(0, 60);
  if (cleanName.length < 2) {
    return NextResponse.json(
      { ok: false, message: 'Nama kategori minimal 2 karakter.' },
      { status: 400 }
    );
  }

  const slug = slugify(cleanName) || 'kategori';
  const description = (
    String(body.description || '').trim() || 'Koleksi produk pilihan ShopEase.'
  ).slice(0, 240);

  const category = updateDb((db) => {
    const record = {
      id: generateId(`cat-${slug}`),
      name: cleanName,
      slug,
      description,
    };
    db.categories.push(record);
    return record;
  });

  return NextResponse.json({ ok: true, category }, { status: 201 });
}
