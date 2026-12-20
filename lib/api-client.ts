'use client';

import { BASELINE_SALES_DAYS } from './seed-data';
import {
  Category,
  EnrichedProduct,
  Order,
  OrderAddress,
  OrderStatus,
  PaymentMethodKey,
  PaymentRecord,
  WebhookEventLog,
} from './types';

export type { EnrichedProduct };

async function readJson<T>(res: Response): Promise<T> {
  return (await res.json()) as T;
}

// === Public Catalog Reads ===
export async function fetchCategories(): Promise<
  (Category & { productCount?: number })[]
> {
  const res = await fetch('/api/categories', {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Gagal memuat kategori dari server.');
  const data = await readJson<{
    categories: (Category & { productCount?: number })[];
  }>(res);
  return data.categories || [];
}

export async function fetchActiveProducts(): Promise<EnrichedProduct[]> {
  const res = await fetch('/api/products?activeOnly=true', {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Gagal memuat katalog produk dari server.');
  const data = await readJson<{ products: EnrichedProduct[] }>(res);
  return data.products || [];
}

export async function fetchProductBySlug(
  slug: string
): Promise<EnrichedProduct | null> {
  const res = await fetch(
    `/api/products?activeOnly=true&slug=${encodeURIComponent(slug)}`,
    { credentials: 'include', cache: 'no-store' }
  );
  if (!res.ok) throw new Error('Gagal memuat detail produk.');
  const data = await readJson<{ product: EnrichedProduct | null }>(res);
  return data.product || null;
}

// === Customer Orders & Midtrans Checkout ===
export async function createOrder(input: {
  items: { productId: string; quantity: number }[];
  address: OrderAddress;
  paymentMethod: PaymentMethodKey;
}): Promise<{ order: Order; payment: PaymentRecord; snapToken: string }> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await readJson<{
    ok?: boolean;
    message?: string;
    order?: Order;
    payment?: PaymentRecord;
    snapToken?: string;
  }>(res);
  if (!res.ok || !data.order || !data.payment || !data.snapToken) {
    throw new Error(data.message || 'Gagal membuat transaksi pesanan.');
  }
  return {
    order: data.order,
    payment: data.payment,
    snapToken: data.snapToken,
  };
}

export async function processSandboxWebhook(input: {
  orderNumber: string;
  transactionStatus: 'settlement' | 'pending' | 'expire' | 'deny';
  invalidSignature?: boolean;
}): Promise<{ ok: boolean; duplicate?: boolean; message: string; order?: Order }> {
  const res = await fetch('/api/webhooks/midtrans', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await readJson<{
    ok: boolean;
    duplicate?: boolean;
    message: string;
    order?: Order;
  }>(res);
  return data;
}

export async function fetchOrders(adminMode = false): Promise<Order[]> {
  const url = adminMode ? '/api/orders?scope=all' : '/api/orders';
  const res = await fetch(url, {
    credentials: 'include',
    cache: 'no-store',
  });
  const data = await readJson<{ orders?: Order[]; message?: string }>(res);
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memuat daftar pesanan.');
  }
  return data.orders || [];
}

export async function fetchOrderByNumber(orderNumber: string): Promise<{
  order: Order | null;
  signatureValid: boolean;
}> {
  const normalized = orderNumber.replace(/^#/, '');
  const res = await fetch(`/api/orders/${encodeURIComponent(normalized)}`, {
    credentials: 'include',
    cache: 'no-store',
  });
  const data = await readJson<{
    order?: Order;
    signatureValid?: boolean;
    message?: string;
  }>(res);
  if (!res.ok) {
    throw new Error(data.message || 'Pesanan tidak ditemukan.');
  }
  return {
    order: data.order || null,
    signatureValid: Boolean(data.signatureValid),
  };
}

// === Admin Operations ===
export async function fetchAllProductsAdmin(): Promise<EnrichedProduct[]> {
  const res = await fetch('/api/products?activeOnly=false', {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Gagal memuat daftar produk admin.');
  const data = await readJson<{ products: EnrichedProduct[] }>(res);
  return data.products || [];
}

export async function saveProductAdmin(input: {
  id?: string;
  category: Category;
  name: string;
  sku: string;
  price: number;
  stock: number;
  description: string;
  imageUrl: string;
}): Promise<void> {
  const url = input.id
    ? `/api/products/${encodeURIComponent(input.id)}`
    : '/api/products';
  const method = input.id ? 'PATCH' : 'POST';

  const res = await fetch(url, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      categoryId: input.category.id,
      name: input.name,
      sku: input.sku,
      price: input.price,
      stock: input.stock,
      description: input.description,
      imageUrl: input.imageUrl,
    }),
  });
  const data = await readJson<{ ok?: boolean; message?: string }>(res);
  if (!res.ok) {
    throw new Error(data.message || 'Gagal menyimpan produk.');
  }
}

export async function toggleProductActiveAdmin(
  productId: string,
  nextActive: boolean
): Promise<void> {
  const res = await fetch(`/api/products/${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isActive: nextActive }),
  });
  const data = await readJson<{ ok?: boolean; message?: string }>(res);
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memperbarui status produk.');
  }
}

export async function createCategoryAdmin(
  name: string,
  description: string
): Promise<void> {
  const res = await fetch('/api/categories', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description }),
  });
  const data = await readJson<{ ok?: boolean; message?: string }>(res);
  if (!res.ok) {
    throw new Error(data.message || 'Gagal menambah kategori.');
  }
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  const res = await fetch(`/api/categories/${encodeURIComponent(categoryId)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await readJson<{ ok?: boolean; message?: string }>(res);
  if (!res.ok) {
    throw new Error(data.message || 'Kategori tidak dapat dihapus.');
  }
}

export async function updateOrderStatusAdmin(
  orderNumber: string,
  orderStatus: OrderStatus
): Promise<void> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderStatus }),
  });
  const data = await readJson<{ ok?: boolean; message?: string }>(res);
  if (!res.ok) {
    throw new Error(data.message || 'Gagal memperbarui status pesanan.');
  }
}

export async function fetchPaymentsAndWebhooksAdmin(): Promise<{
  payments: PaymentRecord[];
  webhookEvents: WebhookEventLog[];
}> {
  const res = await fetch('/api/payments', {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Gagal memuat riwayat pembayaran.');
  const data = await readJson<{
    payments: PaymentRecord[];
    webhookEvents: WebhookEventLog[];
  }>(res);
  return {
    payments: data.payments || [],
    webhookEvents: data.webhookEvents || [],
  };
}

export function computeAdminDashboardStats(
  orders: Order[],
  activeProductCount: number
) {
  const paidOrders = orders.filter((o) => o.paymentStatus === 'PAID');
  const pendingOrders = orders.filter((o) => o.paymentStatus === 'PENDING');
  const failedOrders = orders.filter((o) =>
    ['EXPIRED', 'CANCELLED', 'DENIED', 'REFUNDED'].includes(o.paymentStatus)
  );

  const livePaidRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const totalSales = 48750000 + livePaidRevenue;
  const totalOrders = 142 + orders.length;
  const totalPaidCount = 128 + paidOrders.length;
  const totalPendingCount = 7 + pendingOrders.length;
  const totalFailedCount = 7 + failedOrders.length;
  const catalogDisplayCount = activeProductCount;

  const salesChart = BASELINE_SALES_DAYS.map((pt, idx) => {
    if (idx === BASELINE_SALES_DAYS.length - 1 && livePaidRevenue > 0) {
      const updatedAmount = pt.amount + livePaidRevenue;
      return {
        ...pt,
        amount: updatedAmount,
        valueJuta: Number((updatedAmount / 1000000).toFixed(1)),
      };
    }
    return pt;
  });

  const avgDailyJuta = Number(
    (
      salesChart.reduce((sum, pt) => sum + pt.valueJuta, 0) / salesChart.length
    ).toFixed(1)
  );

  return {
    totalSales,
    totalOrders,
    totalPaidCount,
    totalPendingCount,
    totalFailedCount,
    catalogDisplayCount,
    salesChart,
    avgDailyJuta,
  };
}
