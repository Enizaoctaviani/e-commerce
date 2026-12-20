import { NextRequest, NextResponse } from 'next/server';
import {
  readSessionTokenFromRequest,
  requireAdminUser,
} from '@/lib/server/auth';
import { getUserBySessionToken, readDb, updateDb } from '@/lib/server/db';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = getUserBySessionToken(readSessionTokenFromRequest(req));
  if (!requireAdminUser(user)) {
    return NextResponse.json(
      { ok: false, message: 'Hanya admin yang dapat menghapus kategori.' },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const db = readDb();
  const target = db.categories.find((c) => c.id === id);
  if (!target) {
    return NextResponse.json(
      { ok: false, message: 'Kategori tidak ditemukan.' },
      { status: 404 }
    );
  }

  const usedCount = db.products.filter((p) => p.categoryId === id).length;
  if (usedCount > 0) {
    return NextResponse.json(
      {
        ok: false,
        message: `Kategori "${target.name}" masih digunakan oleh ${usedCount} produk.`,
      },
      { status: 409 }
    );
  }

  updateDb((nextDb) => {
    nextDb.categories = nextDb.categories.filter((c) => c.id !== id);
  });

  return NextResponse.json({ ok: true });
}
