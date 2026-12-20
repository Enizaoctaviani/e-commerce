import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookie } from '@/lib/server/auth';
import {
  createSessionForUser,
  readDb,
  toPublicAccount,
} from '@/lib/server/db';

export async function POST(req: NextRequest) {
  let body: { accountId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Format data request tidak valid.' },
      { status: 400 }
    );
  }

  const accountId = String(body.accountId || '').trim();
  const account = readDb().accounts.find((a) => a.id === accountId);

  if (!account) {
    return NextResponse.json(
      { ok: false, message: 'Akun tidak ditemukan.' },
      { status: 404 }
    );
  }
  if (account.status !== 'ACTIVE') {
    return NextResponse.json(
      { ok: false, message: `Akun "${account.name}" berstatus nonaktif.` },
      { status: 403 }
    );
  }

  const session = createSessionForUser(account.id);
  const user = toPublicAccount(account);
  const res = NextResponse.json({
    ok: true,
    message: `Berhasil masuk sebagai ${user.name}.`,
    user,
  });
  attachSessionCookie(res, session.token, req);
  return res;
}
