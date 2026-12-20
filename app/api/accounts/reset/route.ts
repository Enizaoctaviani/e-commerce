import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/server/auth';
import { resetDummyAccountsInDb } from '@/lib/server/db';

export async function POST(req: NextRequest) {
  const accounts = resetDummyAccountsInDb();
  const res = NextResponse.json({
    ok: true,
    message: `Data akun dummy berhasil direset ke data awal (${accounts.length} akun).`,
    accounts,
  });
  clearSessionCookie(res, req);
  return res;
}
