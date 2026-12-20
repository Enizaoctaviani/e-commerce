import { NextRequest, NextResponse } from 'next/server';
import {
  attachSessionCookie,
  hashPassword,
  isValidEmail,
  normalizeEmail,
} from '@/lib/server/auth';
import {
  createSessionForUser,
  generateId,
  readDb,
  toPublicAccount,
  updateDb,
} from '@/lib/server/db';
import { DummyAccountRole } from '@/lib/types';

export async function POST(req: NextRequest) {
  let body: {
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
    role?: string;
    address?: string;
    autoLogin?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Format data request tidak valid.' },
      { status: 400 }
    );
  }

  const name = String(body.name || '').trim();
  const email = normalizeEmail(String(body.email || ''));
  const phone = String(body.phone || '').trim();
  const password = String(body.password || '');
  const address = String(body.address || '').trim();
  const role: DummyAccountRole = body.role === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';
  const autoLogin = body.autoLogin !== false;

  if (name.length < 2) {
    return NextResponse.json(
      { ok: false, message: 'Nama lengkap minimal 2 karakter.' },
      { status: 400 }
    );
  }
  if (!isValidEmail(email)) {
    return NextResponse.json(
      { ok: false, message: 'Format email tidak valid.' },
      { status: 400 }
    );
  }
  if (phone.length > 0 && phone.length < 8) {
    return NextResponse.json(
      { ok: false, message: 'Nomor WhatsApp minimal 8 digit.' },
      { status: 400 }
    );
  }
  if (password.length < 6) {
    return NextResponse.json(
      { ok: false, message: 'Password minimal 6 karakter.' },
      { status: 400 }
    );
  }

  const existing = readDb().accounts.some(
    (a) => normalizeEmail(a.email) === email
  );
  if (existing) {
    return NextResponse.json(
      {
        ok: false,
        message: `Email "${email}" sudah terdaftar. Gunakan email lain.`,
      },
      { status: 409 }
    );
  }

  const now = new Date().toISOString();
  const created = updateDb((db) => {
    const account = {
      id: generateId(role === 'ADMIN' ? 'acc-admin' : 'acc-cust'),
      name: name.slice(0, 120),
      email,
      phone: phone ? phone.slice(0, 24) : '-',
      passwordHash: hashPassword(password),
      role,
      status: 'ACTIVE' as const,
      address: address.slice(0, 400),
      isDemoSeed: false,
      createdAt: now,
      updatedAt: now,
    };
    db.accounts.unshift(account);
    return toPublicAccount(account);
  });

  const res = NextResponse.json(
    {
      ok: true,
      message: `Akun "${created.name}" berhasil didaftarkan.`,
      user: created,
      autoLoggedIn: autoLogin,
    },
    { status: 201 }
  );

  if (autoLogin) {
    const session = createSessionForUser(created.id);
    attachSessionCookie(res, session.token, req);
  }

  return res;
}
