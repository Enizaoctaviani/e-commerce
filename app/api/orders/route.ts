import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  readSessionTokenFromRequest,
  requireAdminUser,
} from '@/lib/server/auth';
import { getUserBySessionToken, readDb, updateDb } from '@/lib/server/db';
import {
  OrderAddress,
  OrderItem,
  PAYMENT_METHODS,
  PaymentMethodKey,
  SHIPPING_FEE_REGULAR,
} from '@/lib/types';

function buildOrderNumber(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const rand = Math.floor(100 + Math.random() * 899);
  return `SE-${y}${m}${d}-${rand}`;
}

function buildPaymentCode(method: PaymentMethodKey, orderNumber: string): string {
  const numeric = orderNumber.replace(/\D/g, '').slice(-11).padStart(11, '0');
  if (method === 'va_bca') {
    return `8801 ${numeric.slice(0, 4)} ${numeric.slice(4, 8)} ${numeric.slice(8, 11)}`;
  }
  if (method === 'qris') {
    return `QRIS-SE-${numeric}`;
  }
  return '0831-8247-0587 (Deep Link)';
}

export async function GET(req: NextRequest) {
  const user = getUserBySessionToken(readSessionTokenFromRequest(req));
  if (!user) {
    return NextResponse.json(
      { ok: false, message: 'Silakan login terlebih dahulu.' },
      { status: 401 }
    );
  }

  const db = readDb();
  const allMode =
    req.nextUrl.searchParams.get('scope') === 'all' && requireAdminUser(user);

  const orders = db.orders
    .filter((o) => (allMode ? true : o.ownerId === user.id))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const user = getUserBySessionToken(readSessionTokenFromRequest(req));
  if (!user) {
    return NextResponse.json(
      { ok: false, message: 'Silakan login terlebih dahulu untuk membuat pesanan.' },
      { status: 401 }
    );
  }

  let body: {
    items?: { productId: string; quantity: number }[];
    address?: OrderAddress;
    paymentMethod?: PaymentMethodKey;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Format data request tidak valid.' },
      { status: 400 }
    );
  }

  const itemsInput = Array.isArray(body.items) ? body.items : [];
  if (itemsInput.length === 0) {
    return NextResponse.json(
      { ok: false, message: 'Keranjang belanja tidak boleh kosong.' },
      { status: 400 }
    );
  }

  const addr = body.address;
  if (
    !addr ||
    String(addr.recipientName || '').trim().length < 2 ||
    String(addr.phone || '').trim().length < 8 ||
    String(addr.address || '').trim().length < 8
  ) {
    return NextResponse.json(
      { ok: false, message: 'Data penerima & alamat pengiriman belum lengkap.' },
      { status: 400 }
    );
  }

  const paymentMethod: PaymentMethodKey =
    body.paymentMethod && body.paymentMethod in PAYMENT_METHODS
      ? body.paymentMethod
      : 'va_bca';

  const result = updateDb((db) => {
    const orderItems: OrderItem[] = [];
    let subtotal = 0;

    for (const line of itemsInput) {
      const qty = Math.max(1, Math.round(Number(line.quantity || 0)));
      const product = db.products.find((p) => p.id === line.productId && p.isActive);
      if (!product) {
        return { error: 'Salah satu produk di keranjang tidak tersedia.' };
      }
      if (qty > product.stock) {
        return {
          error: `Stok "${product.name}" tersisa ${product.stock} unit.`,
        };
      }
      const lineSub = product.price * qty;
      subtotal += lineSub;
      orderItems.push({
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        imageUrl: product.imageUrl,
        unitPrice: product.price,
        quantity: qty,
        subtotal: lineSub,
      });
    }

    // Deduct stock atomically after validation
    for (const line of orderItems) {
      const prod = db.products.find((p) => p.id === line.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - line.quantity);
      }
    }

    const orderNumber = buildOrderNumber();
    const transactionId = `MT-${Math.floor(1000 + Math.random() * 9000)}-${orderNumber.replace(/^SE-/, '')}`;
    const snapToken = `snap-${crypto.randomBytes(10).toString('hex')}`;
    const paymentCode = buildPaymentCode(paymentMethod, orderNumber);
    const paymentMethodLabel = PAYMENT_METHODS[paymentMethod].label;
    const total = subtotal + SHIPPING_FEE_REGULAR;
    const nowIso = new Date().toISOString();

    const order = {
      id: orderNumber,
      orderNumber,
      ownerId: user.id,
      items: orderItems,
      address: {
        recipientName: addr.recipientName.trim().slice(0, 120),
        phone: addr.phone.trim().slice(0, 24),
        email: (addr.email.trim() || user.email).slice(0, 160),
        address: addr.address.trim().slice(0, 400),
        city: String(addr.city || '').trim().slice(0, 100),
        postalCode: String(addr.postalCode || '').trim().slice(0, 10),
      },
      subtotal,
      shippingCost: SHIPPING_FEE_REGULAR,
      total,
      orderStatus: 'AWAITING_PAYMENT' as const,
      paymentStatus: 'PENDING' as const,
      paymentMethodLabel,
      paymentCode,
      transactionId,
      snapToken,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const payment = {
      id: `pay-${orderNumber}`,
      orderId: orderNumber,
      orderNumber,
      ownerId: user.id,
      provider: 'midtrans' as const,
      transactionId,
      snapToken,
      paymentType: paymentMethod,
      paymentMethodLabel,
      paymentCode,
      midtransStatus: 'pending' as const,
      status: 'PENDING' as const,
      grossAmount: total,
      signatureValid: false,
      createdAt: nowIso,
    };

    db.orders.unshift(order);
    db.payments.unshift(payment);

    return { order, payment, snapToken };
  });

  if ('error' in result) {
    return NextResponse.json(
      { ok: false, message: result.error },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, ...result }, { status: 201 });
}
