export type PaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'DENIED'
  | 'REFUNDED';

export type MidtransStatus =
  | 'pending'
  | 'settlement'
  | 'capture'
  | 'expire'
  | 'cancel'
  | 'deny'
  | 'refund'
  | 'partial_refund';

export type OrderStatus =
  | 'AWAITING_PAYMENT'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'COMPLETED'
  | 'CANCELLED';

export type PaymentMethodKey = 'va_bca' | 'qris' | 'ewallet';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  gallery: string[];
  specs: ProductSpec[];
  isActive: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productSlug: string;
  productName: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface OrderAddress {
  recipientName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  provider: 'midtrans';
  transactionId: string;
  snapToken: string;
  paymentType: PaymentMethodKey;
  paymentMethodLabel: string;
  paymentCode: string;
  midtransStatus: MidtransStatus;
  status: PaymentStatus;
  grossAmount: number;
  signatureValid: boolean;
  createdAt: string;
  settledAt?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  items: OrderItem[];
  address: OrderAddress;
  subtotal: number;
  shippingCost: number;
  total: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethodLabel: string;
  paymentCode: string;
  transactionId: string;
  snapToken: string;
  createdAt: string;
  paidAt?: string;
  updatedAt: string;
}

export interface WebhookEventLog {
  id: string;
  provider: 'midtrans';
  eventKey: string;
  orderNumber: string;
  transactionId: string;
  transactionStatus: MidtransStatus;
  statusCode: string;
  grossAmount: string;
  signatureValid: boolean;
  processingStatus: 'PROCESSED' | 'DUPLICATE_IGNORED' | 'INVALID_SIGNATURE' | 'ORDER_NOT_FOUND';
  processedAt: string;
}

export interface SalesDayPoint {
  day: string;
  valueJuta: number;
  amount: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN';
  title: string;
  initials: string;
  passwordHash: string;
}

export type DummyAccountRole = 'CUSTOMER' | 'ADMIN';
export type DummyAccountStatus = 'ACTIVE' | 'INACTIVE';

export interface DummyAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: DummyAccountRole;
  status: DummyAccountStatus;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: DummyAccountRole;
  status: DummyAccountStatus;
  address?: string;
  isDemoSeed?: boolean;
  demoPasswordHint?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnrichedProduct extends Product {
  categoryName?: string;
  categorySlug?: string;
  category?: Category | null;
}

export interface OrderWithOwner extends Order {
  ownerId: string;
}

export interface PaymentWithOwner extends PaymentRecord {
  ownerId: string;
}

export interface WebhookWithOwner extends WebhookEventLog {
  ownerId: string;
}

export interface SessionRecord {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface StoreSchema {
  categories: Category[];
  products: Product[];
  orders: Order[];
  payments: PaymentRecord[];
  webhookEvents: WebhookEventLog[];
  baselineSales: SalesDayPoint[];
  admin: AdminUser;
}

export const SHIPPING_FEE_REGULAR = 18000;

export const PAYMENT_METHODS: Record<
  PaymentMethodKey,
  { label: string; subtitle: string; description: string }
> = {
  va_bca: {
    label: 'BCA Virtual Account',
    subtitle: 'Virtual Account',
    description: 'BCA, Mandiri, BNI, BRI',
  },
  qris: {
    label: 'QRIS Instan',
    subtitle: 'QRIS Instan',
    description: 'Pindai dari aplikasi bank/ewallet',
  },
  ewallet: {
    label: 'GoPay / ShopeePay',
    subtitle: 'Dompet Digital',
    description: 'GoPay, ShopeePay, OVO',
  },
};
