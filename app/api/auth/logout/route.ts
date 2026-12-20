import { NextRequest, NextResponse } from 'next/server';
import {
  clearSessionCookie,
  readSessionTokenFromRequest,
} from '@/lib/server/auth';
import { deleteSessionByToken } from '@/lib/server/db';

export async function POST(req: NextRequest) {
  const token = readSessionTokenFromRequest(req);
  deleteSessionByToken(token);
  const res = NextResponse.json({
    ok: true,
    message: 'Berhasil keluar dari akun.',
  });
  clearSessionCookie(res, req);
  return res;
}
