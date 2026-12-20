import { DummyAccount } from './types';

export const DUMMY_ACCOUNTS_STORAGE_KEY = 'shopease_dummy_accounts_v1';
export const DUMMY_SESSION_STORAGE_KEY = 'shopease_dummy_session_v1';

export const INITIAL_DUMMY_ACCOUNTS: DummyAccount[] = [
  {
    id: 'acc-admin-01',
    name: 'Eniza Octaviani',
    email: 'admin@shopease.id',
    phone: '083182470587',
    password: 'password123',
    role: 'ADMIN',
    status: 'ACTIVE',
    address: 'Jl. Lorong Meunasah, Gampong Tingkeum, Aceh Besar',
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'acc-cust-01',
    name: 'Budi Santoso',
    email: 'budi@shopease.id',
    phone: '081234567890',
    password: 'password123',
    role: 'CUSTOMER',
    status: 'ACTIVE',
    address: 'Jl. Sudirman No. 45, Jakarta Selatan',
    createdAt: '2026-12-05T09:30:00.000Z',
    updatedAt: '2026-12-05T09:30:00.000Z',
  },
  {
    id: 'acc-cust-02',
    name: 'Siti Rahmawati',
    email: 'siti@shopease.id',
    phone: '085678901234',
    password: 'password123',
    role: 'CUSTOMER',
    status: 'ACTIVE',
    address: 'Jl. Asia Afrika No. 12, Bandung',
    createdAt: '2026-12-10T11:15:00.000Z',
    updatedAt: '2026-12-10T11:15:00.000Z',
  },
  {
    id: 'acc-cust-03',
    name: 'Rizky Pratama',
    email: 'rizky@shopease.id',
    phone: '082198765432',
    password: 'password123',
    role: 'CUSTOMER',
    status: 'INACTIVE',
    address: 'Jl. Malioboro No. 88, Yogyakarta',
    createdAt: '2026-12-14T14:45:00.000Z',
    updatedAt: '2026-12-14T14:45:00.000Z',
  },
];
