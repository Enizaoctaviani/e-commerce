import { NextRequest, NextResponse } from 'next/server';
import {
  attachSessionCookie,
  normalizeEmail,
  verifyPassword,
} from '@/lib/server/auth';
import {
  createSessionForUser,
  readDb,
  toPublicAccount,
} from '@/lib/server/db';

export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Format data request tidak valid.' },
      { status: 400 }
    );
  }

  const email = normalizeEmail(String(body.email || ''));
  const password = String(body.password || '');

  if (!email || !password) {
    return NextResponse.json(
      { ok: false, message: 'Email dan password wajib diisi.' },
      { status: 400 }
    );
  }

  const db = readDb();
  const account = db.accounts.find((a) => normalizeEmail(a.email) === email);

  if (!account) {
    return NextResponse.json(
      { ok: false, message: 'Akun dengan email tersebut tidak ditemukan.' },
      { status: 401 }
    );
  }

  if (!verifyPassword(password, account.passwordHash)) {
    return NextResponse.json(
      { ok: false, message: 'Password yang Anda masukkan salah.' },
      { status: 401 }
    );
  }

  if (account.status !== 'ACTIVE') {
    return NextResponse.json(
      {
        ok: false,
        message: `Akun "${account.name}" sedang nonaktif. Aktifkan di menu Kelola Akun terlebih dahulu.`,
      },
      { status: 403 }
    );
  }

  const session = createSessionForUser(account.id);
  const user = toPublicAccount(account);
  const res = NextResponse.json({
    ok: true,
    message: `Selamat datang kembali, ${user.name}!`,
    user,
  });
  attachSessionCookie(res, session.token, req);
  return res;
}
