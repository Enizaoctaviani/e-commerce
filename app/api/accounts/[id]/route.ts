import { NextRequest, NextResponse } from 'next/server';
import {
  clearSessionCookie,
  hashPassword,
  isValidEmail,
  normalizeEmail,
  readSessionTokenFromRequest,
} from '@/lib/server/auth';
import {
  getUserBySessionToken,
  readDb,
  toPublicAccount,
  updateDb,
} from '@/lib/server/db';
import { DummyAccountRole, DummyAccountStatus } from '@/lib/types';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let body: {
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
    role?: string;
    status?: string;
    address?: string;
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
  const existing = dbSnapshot.accounts.find((a) => a.id === id);
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: 'Akun tidak ditemukan.' },
      { status: 404 }
    );
  }

  const name = body.name !== undefined ? String(body.name).trim() : existing.name;
  const email =
    body.email !== undefined ? normalizeEmail(String(body.email)) : existing.email;
  const phone =
    body.phone !== undefined ? String(body.phone).trim() : existing.phone;
  const password = body.password !== undefined ? String(body.password) : '';
  const role: DummyAccountRole =
    body.role === 'ADMIN'
      ? 'ADMIN'
      : body.role === 'CUSTOMER'
        ? 'CUSTOMER'
        : existing.role;
  const status: DummyAccountStatus =
    body.status === 'INACTIVE'
      ? 'INACTIVE'
      : body.status === 'ACTIVE'
        ? 'ACTIVE'
        : existing.status;
  const address =
    body.address !== undefined
      ? String(body.address).trim()
      : existing.address || '';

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
  if (phone.length > 0 && phone !== '-' && phone.length < 8) {
    return NextResponse.json(
      { ok: false, message: 'Nomor WhatsApp minimal 8 digit.' },
      { status: 400 }
    );
  }
  if (password.length > 0 && password.length < 6) {
    return NextResponse.json(
      { ok: false, message: 'Password baru minimal 6 karakter.' },
      { status: 400 }
    );
  }

  const duplicate = dbSnapshot.accounts.some(
    (a) => a.id !== id && normalizeEmail(a.email) === email
  );
  if (duplicate) {
    return NextResponse.json(
      { ok: false, message: `Email "${email}" sudah dipakai oleh akun lain.` },
      { status: 409 }
    );
  }

  const currentUser = getUserBySessionToken(readSessionTokenFromRequest(req));
  const updated = updateDb((db) => {
    const idx = db.accounts.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    const target = db.accounts[idx];
    const nextRecord = {
      ...target,
      name: name.slice(0, 120),
      email,
      phone: phone ? phone.slice(0, 24) : '-',
      passwordHash:
        password.length > 0 ? hashPassword(password) : target.passwordHash,
      demoPasswordHint:
        password.length > 0 ? undefined : target.demoPasswordHint,
      role,
      status,
      address: address.slice(0, 400),
      updatedAt: new Date().toISOString(),
    };
    db.accounts[idx] = nextRecord;
    if (status !== 'ACTIVE') {
      db.sessions = db.sessions.filter((s) => s.userId !== id);
    }
    return toPublicAccount(nextRecord);
  });

  if (!updated) {
    return NextResponse.json(
      { ok: false, message: 'Akun tidak ditemukan.' },
      { status: 404 }
    );
  }

  const res = NextResponse.json({
    ok: true,
    message: `Data akun "${updated.name}" berhasil diperbarui.`,
    account: updated,
    loggedOut: Boolean(currentUser?.id === id && status !== 'ACTIVE'),
  });

  if (currentUser?.id === id && status !== 'ACTIVE') {
    clearSessionCookie(res, req);
  }

  return res;
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const currentUser = getUserBySessionToken(readSessionTokenFromRequest(req));

  const removed = updateDb((db) => {
    const target = db.accounts.find((a) => a.id === id);
    if (!target) return null;
    db.accounts = db.accounts.filter((a) => a.id !== id);
    db.sessions = db.sessions.filter((s) => s.userId !== id);
    return toPublicAccount(target);
  });

  if (!removed) {
    return NextResponse.json(
      { ok: false, message: 'Akun tidak ditemukan.' },
      { status: 404 }
    );
  }

  const res = NextResponse.json({
    ok: true,
    message: `Akun "${removed.name}" berhasil dihapus.`,
    loggedOut: currentUser?.id === id,
  });

  if (currentUser?.id === id) {
    clearSessionCookie(res, req);
  }

  return res;
}
