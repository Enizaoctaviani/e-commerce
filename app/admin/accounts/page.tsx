'use client';

import { AdminShell } from '@/components/layout/AdminShell';
import { DummyAccountsCrud } from '@/components/auth/DummyAccountsCrud';

export default function AdminAccountsPage() {
  return (
    <AdminShell title="CRUD Akun Dummy (Login & Register)">
      <DummyAccountsCrud compactHeader />
    </AdminShell>
  );
}
