import { NextRequest, NextResponse } from 'next/server';
import {
  readSessionTokenFromRequest,
  requireAdminUser,
} from '@/lib/server/auth';
import { getUserBySessionToken, readDb, updateDb } from '@/lib/server/db';
import { OrderStatus } from '@/lib/types';

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'AWAITING_PAYMENT',
  'PROCESSING',
  'SHIPPED',
  'COMPLETED',
  'CANCELLED',
];

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const user = getUserBySessionToken(readSessionTokenFromRequest(req));
  if (!user) {
    return NextResponse.json(
      { ok: false, message: 'Silakan login terlebih dahulu.' },
      { status: 401 }
    );
  }

  const { orderNumber } = await context.params;
  const normalized = decodeURIComponent(orderNumber).replace(/^#/, '');
  const db = readDb();
  const order = db.orders.find((o) => o.orderNumber === normalized);

  if (!order) {
    return NextResponse.json(
      { ok: false, message: 'Pesanan tidak ditemukan.' },
      { status: 404 }
    );
  }

  if (order.ownerId !== user.id && !requireAdminUser(user)) {
    return NextResponse.json(
      { ok: false, message: 'Anda tidak memiliki akses ke pesanan ini.' },
      { status: 403 }
    );
  }

  const payment = db.payments.find((p) => p.orderNumber === normalized);
  const signatureValid =
    Boolean(payment?.signatureValid) || order.paymentStatus === 'PAID';

  return NextResponse.json({ order, signatureValid });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const user = getUserBySessionToken(readSessionTokenFromRequest(req));
  if (!requireAdminUser(user)) {
    return NextResponse.json(
      { ok: false, message: 'Hanya admin yang dapat mengubah status pesanan.' },
      { status: 403 }
    );
  }

  const { orderNumber } = await context.params;
  const normalized = decodeURIComponent(orderNumber).replace(/^#/, '');
  let body: { orderStatus?: OrderStatus };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Format data request tidak valid.' },
      { status: 400 }
    );
  }

  if (!body.orderStatus || !VALID_ORDER_STATUSES.includes(body.orderStatus)) {
    return NextResponse.json(
      { ok: false, message: 'Status pesanan tidak valid.' },
      { status: 400 }
    );
  }

  const updated = updateDb((db) => {
    const order = db.orders.find((o) => o.orderNumber === normalized);
    if (!order) return null;
    order.orderStatus = body.orderStatus!;
    order.updatedAt = new Date().toISOString();
    return order;
  });

  if (!updated) {
    return NextResponse.json(
      { ok: false, message: 'Pesanan tidak ditemukan.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, order: updated });
}
