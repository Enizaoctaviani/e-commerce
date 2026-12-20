import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  readSessionTokenFromRequest,
  requireAdminUser,
} from '@/lib/server/auth';
import { getUserBySessionToken, updateDb } from '@/lib/server/db';
import { OrderStatus, PaymentStatus } from '@/lib/types';

export async function POST(req: NextRequest) {
  const user = getUserBySessionToken(readSessionTokenFromRequest(req));
  if (!user) {
    return NextResponse.json(
      { ok: false, message: 'Autentikasi diperlukan untuk verifikasi webhook.' },
      { status: 401 }
    );
  }

  let body: {
    orderNumber?: string;
    transactionStatus?: 'settlement' | 'pending' | 'expire' | 'deny';
    invalidSignature?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Format data request tidak valid.' },
      { status: 400 }
    );
  }

  const normalized = String(body.orderNumber || '').replace(/^#/, '');
  const transactionStatus = body.transactionStatus || 'settlement';
  const invalidSignature = Boolean(body.invalidSignature);

  const result = updateDb((db) => {
    const order = db.orders.find((o) => o.orderNumber === normalized);
    if (!order) {
      return {
        status: 404,
        payload: {
          ok: false,
          message: 'Pesanan tidak ditemukan di server Next.js.',
        },
      };
    }

    if (order.ownerId !== user.id && !requireAdminUser(user)) {
      return {
        status: 403,
        payload: {
          ok: false,
          message: 'Anda tidak memiliki akses ke pesanan ini.',
        },
      };
    }

    const statusCode =
      transactionStatus === 'settlement'
        ? '200'
        : transactionStatus === 'pending'
          ? '201'
          : '202';
    const eventKey = `${normalized}:${transactionStatus}:${statusCode}`;
    const eventId = `wh-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const nowIso = new Date().toISOString();

    if (invalidSignature) {
      db.webhookEvents.unshift({
        id: eventId,
        provider: 'midtrans',
        eventKey,
        orderNumber: normalized,
        ownerId: order.ownerId,
        transactionId: order.transactionId,
        transactionStatus,
        statusCode,
        grossAmount: order.total.toFixed(2),
        signatureValid: false,
        processingStatus: 'INVALID_SIGNATURE',
        processedAt: nowIso,
      });
      return {
        status: 200,
        payload: {
          ok: false,
          message:
            'Signature webhook Midtrans tidak valid (ditolak & dicatat di audit log server).',
        },
      };
    }

    const alreadyProcessed = db.webhookEvents.some(
      (ev) =>
        ev.orderNumber === normalized &&
        ev.eventKey === eventKey &&
        ev.processingStatus === 'PROCESSED'
    );

    if (alreadyProcessed) {
      db.webhookEvents.unshift({
        id: eventId,
        provider: 'midtrans',
        eventKey,
        orderNumber: normalized,
        ownerId: order.ownerId,
        transactionId: order.transactionId,
        transactionStatus,
        statusCode,
        grossAmount: order.total.toFixed(2),
        signatureValid: true,
        processingStatus: 'DUPLICATE_IGNORED',
        processedAt: nowIso,
      });
      return {
        status: 200,
        payload: {
          ok: true,
          duplicate: true,
          message:
            'Notifikasi duplikat diabaikan secara idempotent (tercatat di audit log).',
          order,
        },
      };
    }

    const nextPaymentStatus: PaymentStatus =
      transactionStatus === 'settlement'
        ? 'PAID'
        : transactionStatus === 'expire'
          ? 'EXPIRED'
          : transactionStatus === 'deny'
            ? 'DENIED'
            : 'PENDING';

    const nextOrderStatus: OrderStatus =
      nextPaymentStatus === 'PAID'
        ? 'PROCESSING'
        : nextPaymentStatus === 'PENDING'
          ? 'AWAITING_PAYMENT'
          : 'CANCELLED';

    if (order.paymentStatus === 'PENDING' && nextPaymentStatus !== 'PENDING') {
      order.paymentStatus = nextPaymentStatus;
      order.orderStatus = nextOrderStatus;
      order.updatedAt = nowIso;
      if (nextPaymentStatus === 'PAID') {
        order.paidAt = nowIso;
      }

      const payment = db.payments.find((p) => p.orderNumber === normalized);
      if (payment) {
        payment.midtransStatus = transactionStatus;
        payment.status = nextPaymentStatus;
        payment.signatureValid = true;
        if (nextPaymentStatus === 'PAID') {
          payment.settledAt = nowIso;
        }
      }
    }

    db.webhookEvents.unshift({
      id: eventId,
      provider: 'midtrans',
      eventKey,
      orderNumber: normalized,
      ownerId: order.ownerId,
      transactionId: order.transactionId,
      transactionStatus,
      statusCode,
      grossAmount: order.total.toFixed(2),
      signatureValid: true,
      processingStatus: 'PROCESSED',
      processedAt: nowIso,
    });

    return {
      status: 200,
      payload: {
        ok: true,
        message: `Status pembayaran diperbarui ke ${nextPaymentStatus} di backend Next.js.`,
        order,
      },
    };
  });

  return NextResponse.json(result.payload, { status: result.status });
}
