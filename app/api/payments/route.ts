import { NextRequest, NextResponse } from 'next/server';
import {
  readSessionTokenFromRequest,
  requireAdminUser,
} from '@/lib/server/auth';
import { getUserBySessionToken, readDb } from '@/lib/server/db';

export async function GET(req: NextRequest) {
  const user = getUserBySessionToken(readSessionTokenFromRequest(req));
  if (!requireAdminUser(user)) {
    return NextResponse.json(
      { ok: false, message: 'Hanya admin yang dapat mengakses data pembayaran.' },
      { status: 403 }
    );
  }

  const db = readDb();
  const payments = [...db.payments].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  const webhookEvents = [...db.webhookEvents].sort((a, b) =>
    b.processedAt.localeCompare(a.processedAt)
  );

  return NextResponse.json({ payments, webhookEvents });
}
