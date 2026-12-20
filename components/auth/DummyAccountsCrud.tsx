'use client';

import { FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Edit2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  LogOut,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  X,
} from 'lucide-react';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';
import { formatWibDate } from '@/lib/format';
import {
  DummyAccountRole,
  DummyAccountStatus,
  PublicAccount,
} from '@/lib/types';

interface DummyAccountsCrudProps {
  compactHeader?: boolean;
}

export function DummyAccountsCrud({
  compactHeader = false,
}: DummyAccountsCrudProps) {
  const {
    accounts,
    currentUser,
    ready,
    createAccount,
    updateAccount,
    deleteAccount,
    toggleAccountStatus,
    loginAs,
    logout,
    resetAccounts,
  } = useDummyAuth();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | DummyAccountRole>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | DummyAccountStatus>('ALL');
  const [visibleHints, setVisibleHints] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PublicAccount | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PublicAccount | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<DummyAccountRole>('CUSTOMER');
  const [status, setStatus] = useState<DummyAccountStatus>('ACTIVE');
  const [address, setAddress] = useState('');
  const [showFormPassword, setShowFormPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = accounts.length;
    const active = accounts.filter((a) => a.status === 'ACTIVE').length;
    const admins = accounts.filter((a) => a.role === 'ADMIN').length;
    const inactive = total - active;
    return { total, active, admins, inactive };
  }, [accounts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (roleFilter !== 'ALL' && acc.role !== roleFilter) return false;
      if (statusFilter !== 'ALL' && acc.status !== statusFilter) return false;
      if (!q) return true;
      return (
        acc.name.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        acc.phone.toLowerCase().includes(q) ||
        (acc.address || '').toLowerCase().includes(q)
      );
    });
  }, [accounts, query, roleFilter, statusFilter]);

  const openCreateModal = () => {
    setEditing(null);
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setRole('CUSTOMER');
    setStatus('ACTIVE');
    setAddress('');
    setShowFormPassword(false);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (acc: PublicAccount) => {
    setEditing(acc);
    setName(acc.name);
    setEmail(acc.email);
    setPhone(acc.phone === '-' ? '' : acc.phone);
    setPassword('');
    setRole(acc.role);
    setStatus(acc.status);
    setAddress(acc.address || '');
    setShowFormPassword(false);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setBusy(true);
    try {
      const res = editing
        ? await updateAccount(editing.id, {
            name,
            email,
            phone,
            password: password || undefined,
            role,
            status,
            address,
          })
        : await createAccount({
            name,
            email,
            phone,
            password,
            role,
            status,
            address,
          });

      if (!res.ok) {
        setFormError(res.message);
        return;
      }

      setFeedback({ type: 'success', text: res.message });
      setModalOpen(false);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await deleteAccount(deleteTarget.id);
      setFeedback({
        type: res.ok ? 'success' : 'error',
        text: res.message,
      });
      setDeleteTarget(null);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStatus = async (acc: PublicAccount) => {
    setBusy(true);
    try {
      const res = await toggleAccountStatus(acc.id);
      setFeedback({
        type: res.ok ? 'success' : 'error',
        text: res.ok
          ? `Status "${acc.name}" diubah menjadi ${acc.status === 'ACTIVE' ? 'Nonaktif' : 'Aktif'}.`
          : res.message,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleQuickLogin = async (acc: PublicAccount) => {
    setBusy(true);
    try {
      const res = await loginAs(acc.id);
      setFeedback({
        type: res.ok ? 'success' : 'error',
        text: res.message,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setBusy(true);
    try {
      const res = await resetAccounts();
      setResetConfirmOpen(false);
      setQuery('');
      setRoleFilter('ALL');
      setStatusFilter('ALL');
      setFeedback({
        type: res.ok ? 'success' : 'error',
        text: res.message,
      });
    } finally {
      setBusy(false);
    }
  };

  const toggleHintVisibility = (id: string) => {
    setVisibleHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header / Title Row */}
      {!compactHeader ? (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-bold text-2xl sm:text-[32px] tracking-tight text-[#211A1B]">
              CRUD Akun Dummy
            </h1>
            <p className="text-sm text-[#524345] mt-1">
              Kelola data akun uji coba (Tambah, Lihat, Ubah, Hapus) yang disimpan di backend Next.js API dengan autentikasi session cookie <code className="font-mono text-xs bg-[#FEF0F1] px-1.5 py-0.5 rounded border border-[#D7C1C4]">HttpOnly</code>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#211A1B] hover:bg-[#FEF0F1] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              <span>Halaman Login</span>
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#211A1B] hover:bg-[#FEF0F1] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4" />
              <span>Halaman Register</span>
            </Link>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm hover:bg-[#D48495] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Akun</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#524345]">
            Kelola data akun dummy di backend Next.js API dengan session cookie <code className="font-mono text-xs bg-[#FEF0F1] px-1.5 py-0.5 rounded border border-[#D7C1C4]">HttpOnly</code>.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#D7C1C4] hover:border-[#211A1B] text-xs font-semibold"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Halaman Login</span>
            </Link>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] text-xs font-semibold hover:bg-[#D48495]"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Akun</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Session Banner */}
      {ready && currentUser ? (
        <section className="bg-[#D1E7DD] border-2 border-[#211A1B] rounded-md p-4 shadow-brutal-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-[#146C43] text-white border-2 border-[#211A1B] flex items-center justify-center font-bold text-sm shrink-0">
              {currentUser.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#0A3622]">
                Session Aktif (Next.js Backend · {currentUser.role})
              </p>
              <p className="text-sm font-bold text-[#0A3622] truncate">
                {currentUser.name} — {currentUser.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              await logout();
              setFeedback({ type: 'success', text: 'Berhasil keluar dari akun.' });
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#211A1B] hover:bg-[#FEF0F1] text-xs font-semibold disabled:opacity-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </section>
      ) : null}

      {/* Feedback Banner */}
      {feedback ? (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`p-3.5 rounded border-2 text-xs font-semibold flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-[#D1E7DD] text-[#0A3622] border-[#146C43]'
              : 'bg-[#FFDAD6] text-[#93000A] border-[#BA1A1A]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup notifikasi"
            className="p-1 rounded hover:bg-black/5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : null}

      {/* KPI Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <article className="bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-4 shadow-brutal-sm flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#524345]">
            <span>Total Akun</span>
            <Users className="w-4 h-4 text-[#8E4959]" />
          </div>
          <p className="font-bold text-2xl text-[#211A1B] tabular-nums">{stats.total}</p>
        </article>
        <article className="bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#524345]">
            <span>Akun Aktif</span>
            <UserCheck className="w-4 h-4 text-[#146C43]" />
          </div>
          <p className="font-bold text-2xl text-[#146C43] tabular-nums">{stats.active}</p>
        </article>
        <article className="bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#524345]">
            <span>Role Admin</span>
            <Shield className="w-4 h-4 text-[#8E4959]" />
          </div>
          <p className="font-bold text-2xl text-[#8E4959] tabular-nums">{stats.admins}</p>
        </article>
        <article className="bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#524345]">
            <span>Nonaktif</span>
            <UserX className="w-4 h-4 text-[#BA1A1A]" />
          </div>
          <p className="font-bold text-2xl text-[#BA1A1A] tabular-nums">{stats.inactive}</p>
        </article>
      </section>

      {/* Toolbar */}
      <section className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
          <label className="relative flex items-center flex-1 min-w-[220px] max-w-sm">
            <span className="sr-only">Cari akun dummy</span>
            <Search className="w-4 h-4 text-[#524345] absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, email, no. HP..."
              className="w-full pl-9 pr-3 py-2 rounded bg-[#FEF0F1] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:bg-[#FFFFFF] focus:outline-none text-sm"
            />
          </label>

          <select
            aria-label="Filter role akun"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'ALL' | DummyAccountRole)}
            className="px-3 py-2 rounded bg-[#FFFFFF] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-xs font-semibold text-[#211A1B]"
          >
            <option value="ALL">Semua Role</option>
            <option value="ADMIN">Admin</option>
            <option value="CUSTOMER">Pelanggan</option>
          </select>

          <select
            aria-label="Filter status akun"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | DummyAccountStatus)}
            className="px-3 py-2 rounded bg-[#FFFFFF] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-xs font-semibold text-[#211A1B]"
          >
            <option value="ALL">Semua Status</option>
            <option value="ACTIVE">Aktif</option>
            <option value="INACTIVE">Nonaktif</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setResetConfirmOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded border-2 border-[#D7C1C4] text-[#524345] hover:border-[#211A1B] hover:text-[#211A1B] text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Data Awal</span>
        </button>
      </section>

      {/* Accounts Table */}
      <div className="w-full bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md overflow-hidden shadow-brutal-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FEF0F1] border-b-2 border-[#D7C1C4]">
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] whitespace-nowrap">
                  Pengguna
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] whitespace-nowrap">
                  Email &amp; HP
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] whitespace-nowrap">
                  Password
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] whitespace-nowrap">
                  Role
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] whitespace-nowrap">
                  Status
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] whitespace-nowrap">
                  Dibuat
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-[#211A1B] text-right whitespace-nowrap">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D7C1C4]">
              {!ready ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#524345]">
                    Memuat data akun dari server Next.js...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#524345]">
                    Tidak ada akun yang cocok dengan filter saat ini.
                  </td>
                </tr>
              ) : (
                filtered.map((acc) => {
                  const isCurrent = currentUser?.id === acc.id;
                  const showHint = Boolean(visibleHints[acc.id]);
                  return (
                    <tr
                      key={acc.id}
                      className={`hover:bg-[#FEF0F1]/60 transition-colors ${
                        isCurrent ? 'bg-[#D1E7DD]/25' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-full bg-[#F4DDE0] text-[#211A1B] border border-[#211A1B] flex items-center justify-center text-xs font-bold shrink-0">
                            {acc.name.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#211A1B] flex items-center gap-1.5">
                              <span>{acc.name}</span>
                              {isCurrent ? (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#146C43] text-white">
                                  Login
                                </span>
                              ) : null}
                            </p>
                            {acc.address ? (
                              <p className="text-xs text-[#524345] max-w-[200px] truncate">
                                {acc.address}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-xs font-semibold text-[#211A1B]">{acc.email}</p>
                        <p className="text-xs text-[#524345] tabular-nums">{acc.phone}</p>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {acc.demoPasswordHint ? (
                          <div className="inline-flex items-center gap-1.5">
                            <code className="text-xs font-mono bg-[#FEF0F1] border border-[#D7C1C4] px-2 py-0.5 rounded text-[#211A1B]">
                              {showHint ? acc.demoPasswordHint : '••••••••'}
                            </code>
                            <button
                              type="button"
                              onClick={() => toggleHintVisibility(acc.id)}
                              aria-label={showHint ? 'Sembunyikan password' : 'Lihat password'}
                              className="p-1 rounded text-[#524345] hover:text-[#211A1B]"
                            >
                              {showHint ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#524345]">
                            <Lock className="w-3 h-3 text-[#8E4959]" />
                            <span>Terenkripsi</span>
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${
                            acc.role === 'ADMIN'
                              ? 'bg-[#FFD1D9] text-[#591F2E] border-[#8E4959]'
                              : 'bg-[#FEF0F1] text-[#524345] border-[#D7C1C4]'
                          }`}
                        >
                          {acc.role === 'ADMIN' ? 'Admin' : 'Pelanggan'}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggleStatus(acc)}
                          title="Klik untuk ubah status aktif/nonaktif"
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-opacity hover:opacity-80 disabled:opacity-50 ${
                            acc.status === 'ACTIVE'
                              ? 'bg-[#D1E7DD] text-[#0A3622] border-[#146C43]'
                              : 'bg-[#FFDAD6] text-[#93000A] border-[#BA1A1A]'
                          }`}
                        >
                          {acc.status === 'ACTIVE' ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-[#524345] tabular-nums whitespace-nowrap">
                        {formatWibDate(acc.createdAt)}
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {acc.status === 'ACTIVE' && !isCurrent ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleQuickLogin(acc)}
                              title={`Login cepat sebagai ${acc.name}`}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#146C43] bg-[#D1E7DD]/60 text-[#0A3622] hover:bg-[#D1E7DD] text-xs font-semibold disabled:opacity-50"
                            >
                              <LogIn className="w-3 h-3" />
                              <span>Masuk</span>
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => openEditModal(acc)}
                            aria-label={`Edit ${acc.name}`}
                            className="p-1.5 rounded border border-[#D7C1C4] text-[#211A1B] hover:border-[#211A1B] hover:bg-[#FEF0F1]"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(acc)}
                            aria-label={`Hapus ${acc.name}`}
                            className="p-1.5 rounded border border-[#D7C1C4] text-[#857375] hover:text-[#BA1A1A] hover:border-[#BA1A1A]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211A1B]/60"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit Akun Dummy' : 'Tambah Akun Dummy'}
        >
          <div className="w-full max-w-lg bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md shadow-brutal-lg overflow-hidden max-h-[90vh] flex flex-col">
            <header className="bg-[#FEF0F1] border-b-2 border-[#211A1B] px-5 py-4 flex items-center justify-between gap-3">
              <h2 className="font-bold text-lg text-[#211A1B]">
                {editing ? 'Edit Akun Dummy' : 'Tambah Akun Dummy Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
                className="p-1.5 rounded border border-[#D7C1C4] text-[#211A1B] hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form
              onSubmit={handleSubmit}
              className="p-5 flex flex-col gap-4 overflow-y-auto"
            >
              {formError ? (
                <div
                  role="alert"
                  className="p-3 rounded bg-[#FFDAD6] text-[#93000A] border border-[#BA1A1A] text-xs font-semibold"
                >
                  {formError}
                </div>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs font-semibold text-[#211A1B]">
                    Nama Lengkap *
                  </span>
                  <input
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Mis. Andi Wijaya"
                    className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#211A1B]">
                    Email *
                  </span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="andi@shopease.id"
                    className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#211A1B]">
                    Nomor WhatsApp
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="081234567890"
                    className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs font-semibold text-[#211A1B]">
                    {editing
                      ? 'Password Baru (kosongkan jika tidak diubah)'
                      : 'Password *'}
                  </span>
                  <div className="relative flex items-center">
                    <input
                      required={!editing}
                      minLength={editing ? undefined : 6}
                      type={showFormPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        editing ? 'Biarkan kosong untuk tetap sama' : 'Minimal 6 karakter'
                      }
                      className="w-full pl-3 pr-10 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowFormPassword((v) => !v)}
                      aria-label={
                        showFormPassword ? 'Sembunyikan password' : 'Lihat password'
                      }
                      className="absolute right-2.5 text-[#524345] hover:text-[#211A1B]"
                    >
                      {showFormPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#211A1B]">Role</span>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as DummyAccountRole)}
                    className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm bg-white"
                  >
                    <option value="CUSTOMER">Pelanggan (CUSTOMER)</option>
                    <option value="ADMIN">Admin (ADMIN)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#211A1B]">Status</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as DummyAccountStatus)}
                    className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm bg-white"
                  >
                    <option value="ACTIVE">Aktif</option>
                    <option value="INACTIVE">Nonaktif</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs font-semibold text-[#211A1B]">
                    Alamat (Opsional)
                  </span>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Alamat domisili / pengiriman..."
                    className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t-2 border-[#D7C1C4]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded border-2 border-[#D7C1C4] text-[#211A1B] hover:border-[#211A1B] text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] hover:bg-[#D48495] text-xs font-semibold disabled:opacity-50"
                >
                  {busy
                    ? 'Menyimpan...'
                    : editing
                      ? 'Simpan Perubahan'
                      : 'Buat Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Delete Confirmation Modal */}
      {deleteTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211A1B]/60"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Hapus Akun"
        >
          <div className="w-full max-w-sm bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md shadow-brutal-lg p-6 flex flex-col gap-4">
            <h2 className="font-bold text-lg text-[#211A1B]">Hapus Akun Dummy?</h2>
            <p className="text-sm text-[#524345]">
              Akun <strong className="text-[#211A1B]">{deleteTarget.name}</strong> ({deleteTarget.email}) akan dihapus permanen dari server Next.js.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded border-2 border-[#D7C1C4] text-[#211A1B] hover:border-[#211A1B] text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded bg-[#BA1A1A] text-white border-2 border-[#211A1B] hover:opacity-90 text-xs font-semibold disabled:opacity-50"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Reset Confirmation Modal */}
      {resetConfirmOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#211A1B]/60"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Reset Data Akun Dummy"
        >
          <div className="w-full max-w-sm bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md shadow-brutal-lg p-6 flex flex-col gap-4">
            <h2 className="font-bold text-lg text-[#211A1B]">
              Reset ke Data Awal?
            </h2>
            <p className="text-sm text-[#524345]">
              Semua akun dummy yang Anda tambah atau ubah akan dikembalikan ke 4 akun awal bawaan, dan seluruh session login akan direset.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2 rounded border-2 border-[#D7C1C4] text-[#211A1B] hover:border-[#211A1B] text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleReset}
                className="px-4 py-2 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] hover:bg-[#D48495] text-xs font-semibold disabled:opacity-50"
              >
                Reset Sekarang
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
