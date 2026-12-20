import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { INITIAL_DUMMY_ACCOUNTS } from '@/lib/dummy-accounts';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '@/lib/seed-data';
import {
  Category,
  DummyAccountRole,
  DummyAccountStatus,
  EnrichedProduct,
  OrderWithOwner,
  PaymentWithOwner,
  PublicAccount,
  SessionRecord,
  WebhookWithOwner,
} from '@/lib/types';
import {
  generateSessionToken,
  hashPassword,
  normalizeEmail,
  SESSION_TTL_MS,
} from './auth';

export interface StoredAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: DummyAccountRole;
  status: DummyAccountStatus;
  address?: string;
  isDemoSeed?: boolean;
  demoPasswordHint?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServerDatabase {
  accounts: StoredAccount[];
  sessions: SessionRecord[];
  categories: Category[];
  products: EnrichedProduct[];
  orders: OrderWithOwner[];
  payments: PaymentWithOwner[];
  webhookEvents: WebhookWithOwner[];
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'shopease-db.json');

function buildInitialAccounts(): StoredAccount[] {
  return INITIAL_DUMMY_ACCOUNTS.map((acc) => ({
    id: acc.id,
    name: acc.name,
    email: normalizeEmail(acc.email),
    phone: acc.phone,
    passwordHash: hashPassword(acc.password),
    role: acc.role,
    status: acc.status,
    address: acc.address || '',
    isDemoSeed: true,
    demoPasswordHint: acc.password,
    createdAt: acc.createdAt,
    updatedAt: acc.updatedAt,
  }));
}

function buildInitialCategories(): Category[] {
  return SEED_CATEGORIES.map(({ id, name, slug, description }) => ({
    id,
    name,
    slug,
    description,
  }));
}

function buildInitialProducts(): EnrichedProduct[] {
  const cats = buildInitialCategories();
  return SEED_PRODUCTS.map((p) => ({
    ...p,
    category: cats.find((c) => c.id === p.categoryId) || null,
  }));
}

function buildInitialDb(): ServerDatabase {
  return {
    accounts: buildInitialAccounts(),
    sessions: [],
    categories: buildInitialCategories(),
    products: buildInitialProducts(),
    orders: [],
    payments: [],
    webhookEvents: [],
  };
}

function writeDb(db: ServerDatabase): void {
  fs.mkdirSync(DB_DIR, { recursive: true });
  const tmpFile = `${DB_FILE}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function readDb(): ServerDatabase {
  if (!fs.existsSync(DB_FILE)) {
    const initial = buildInitialDb();
    writeDb(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ServerDatabase>;
    const db: ServerDatabase = {
      accounts: Array.isArray(parsed.accounts)
        ? parsed.accounts
        : buildInitialAccounts(),
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      categories: Array.isArray(parsed.categories)
        ? parsed.categories
        : buildInitialCategories(),
      products: Array.isArray(parsed.products)
        ? parsed.products
        : buildInitialProducts(),
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      payments: Array.isArray(parsed.payments) ? parsed.payments : [],
      webhookEvents: Array.isArray(parsed.webhookEvents)
        ? parsed.webhookEvents
        : [],
    };
    return db;
  } catch {
    const fallback = buildInitialDb();
    writeDb(fallback);
    return fallback;
  }
}

export function updateDb<T>(mutator: (db: ServerDatabase) => T): T {
  const db = readDb();
  const result = mutator(db);
  writeDb(db);
  return result;
}

export function toPublicAccount(account: StoredAccount): PublicAccount {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    phone: account.phone,
    role: account.role,
    status: account.status,
    address: account.address || '',
    isDemoSeed: Boolean(account.isDemoSeed),
    demoPasswordHint: account.demoPasswordHint,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
  };
}

export function createSessionForUser(userId: string): SessionRecord {
  const now = Date.now();
  const record: SessionRecord = {
    token: generateSessionToken(),
    userId,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
  };

  updateDb((db) => {
    // Prune expired sessions
    db.sessions = db.sessions.filter(
      (s) => new Date(s.expiresAt).getTime() > now
    );
    db.sessions.push(record);
  });

  return record;
}

export function deleteSessionByToken(token: string | null): void {
  if (!token) return;
  updateDb((db) => {
    db.sessions = db.sessions.filter((s) => s.token !== token);
  });
}

export function getUserBySessionToken(token: string | null): PublicAccount | null {
  if (!token) return null;
  const db = readDb();
  const now = Date.now();
  const session = db.sessions.find(
    (s) => s.token === token && new Date(s.expiresAt).getTime() > now
  );
  if (!session) return null;

  const account = db.accounts.find(
    (a) => a.id === session.userId && a.status === 'ACTIVE'
  );
  if (!account) return null;

  return toPublicAccount(account);
}

export function resetDummyAccountsInDb(): PublicAccount[] {
  return updateDb((db) => {
    db.accounts = buildInitialAccounts();
    db.sessions = [];
    return db.accounts.map(toPublicAccount);
  });
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
}
