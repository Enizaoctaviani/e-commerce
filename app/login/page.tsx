'use client';

import { FormEvent, Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  LogOut,
  ShieldAlert,
  Store,
  UserPlus,
  Users,
} from 'lucide-react';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';
import { PublicAccount } from '@/lib/types';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next');
  const { accounts, currentUser, ready, login, logout } = useDummyAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const res = await login(email, password);
      if (!res.ok) {
        setError(res.message);
        return;
      }

      setSuccess(res.message);
      const safeNext =
        nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')
          ? nextPath
          : null;
      const target =
        safeNext || (res.data?.role === 'ADMIN' ? '/admin/dashboard' : '/');
      router.push(target);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickFill = (acc: PublicAccount) => {
    setEmail(acc.email);
    setPassword(acc.demoPasswordHint || '');
    setError(null);
    setSuccess(
      acc.demoPasswordHint
        ? `Email & password demo untuk "${acc.name}" sudah diisi.`
        : `Email "${acc.email}" sudah diisi. Masukkan password akun tersebut.`
    );
  };

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Login Form */}
      <section className="lg:col-span-7 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 sm:p-8 shadow-brutal-lg flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <div className="w-11 h-11 rounded bg-[#FEF0F1] border-2 border-[#211A1B] flex items-center justify-center text-[#8E4959] mb-1">
            <Lock className="w-5 h-5" strokeWidth={2.2} />
          </div>
          <h1 className="font-bold text-2xl text-[#211A1B]">Masuk ke ShopEase</h1>
          <p className="text-sm text-[#524345]">
            Autentikasi email &amp; password dikelola langsung oleh backend Next.js dengan session cookie <code className="font-mono text-xs bg-[#FEF0F1] px-1 py-0.5 rounded border border-[#D7C1C4]">HttpOnly</code>.
          </p>
        </div>

        {ready && currentUser ? (
          <div className="p-4 rounded bg-[#D1E7DD] border-2 border-[#211A1B] text-[#0A3622] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs">
              <p className="font-semibold">Session aktif sebagai ({currentUser.role}):</p>
              <p className="font-bold text-sm mt-0.5">
                {currentUser.name} ({currentUser.email})
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={currentUser.role === 'ADMIN' ? '/admin/dashboard' : '/accounts'}
                className="px-3 py-1.5 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#211A1B] text-xs font-semibold hover:bg-[#FEF0F1]"
              >
                {currentUser.role === 'ADMIN' ? 'Dashboard Admin' : 'Kelola Akun'}
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  router.refresh();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#211A1B] text-white border-2 border-[#211A1B] text-xs font-semibold hover:opacity-90"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="p-3 rounded bg-[#FFDAD6] text-[#93000A] border border-[#BA1A1A] text-xs font-semibold flex items-start gap-2"
          >
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        ) : null}

        {success ? (
          <div
            role="status"
            className="p-3 rounded bg-[#D1E7DD] text-[#0A3622] border border-[#146C43] text-xs font-semibold flex items-start gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[#211A1B]">Email</span>
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contoh@shopease.id"
              className="w-full px-3.5 py-2.5 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[#211A1B]">Password</span>
            <div className="relative flex items-center">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full pl-3.5 pr-10 py-2.5 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                className="absolute right-3 text-[#524345] hover:text-[#211A1B]"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm hover:bg-[#D48495] transition-colors text-sm font-semibold inline-flex items-center justify-center gap-2 mt-1 disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            <span>{submitting ? 'Memverifikasi...' : 'Masuk'}</span>
          </button>
        </form>

        <p className="text-sm text-center text-[#524345] border-t-2 border-[#D7C1C4] pt-4">
          Belum punya akun?{' '}
          <Link
            href="/register"
            className="font-semibold text-[#8E4959] hover:underline inline-flex items-center gap-1"
          >
            <span>Daftar sekarang</span>
            <UserPlus className="w-3.5 h-3.5" />
          </Link>
        </p>
      </section>

      {/* Dummy Accounts Quick-Fill Panel */}
      <aside className="lg:col-span-5 bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 shadow-brutal-md flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2 border-b-2 border-[#D7C1C4] pb-3">
          <div>
            <h2 className="font-bold text-base text-[#211A1B]">
              Akun Dummy Tersedia
            </h2>
            <p className="text-xs text-[#524345] mt-0.5">
              Klik salah satu untuk mengisi email (dan password untuk akun bawaan).
            </p>
          </div>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#FEF0F1] border border-[#D7C1C4] text-[#8E4959] tabular-nums">
            {accounts.length}
          </span>
        </div>

        <div className="flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pr-1">
          {!ready ? (
            <p className="text-xs text-[#524345] py-4 text-center">
              Memuat daftar akun dummy...
            </p>
          ) : accounts.length === 0 ? (
            <div className="p-4 rounded bg-[#FEF0F1] border border-[#D7C1C4] text-xs text-[#524345] text-center">
              Belum ada akun dummy. Silakan daftar atau tambah di menu Kelola Akun.
            </div>
          ) : (
            accounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => handleQuickFill(acc)}
                className="text-left p-3 rounded border-2 border-[#D7C1C4] bg-[#FFF8F7] hover:border-[#8E4959] hover:bg-[#FEF0F1] transition-colors flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#211A1B] truncate">
                    {acc.name}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${
                        acc.role === 'ADMIN'
                          ? 'bg-[#FFD1D9] text-[#591F2E] border-[#8E4959]'
                          : 'bg-white text-[#524345] border-[#D7C1C4]'
                      }`}
                    >
                      {acc.role}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${
                        acc.status === 'ACTIVE'
                          ? 'bg-[#D1E7DD] text-[#0A3622] border-[#146C43]'
                          : 'bg-[#FFDAD6] text-[#93000A] border-[#BA1A1A]'
                      }`}
                    >
                      {acc.status === 'ACTIVE' ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                </div>
                <p className="text-xs font-mono text-[#524345] truncate">
                  {acc.email}
                </p>
                <p className="text-[11px] font-mono text-[#78555C]">
                  {acc.demoPasswordHint
                    ? `Password: ${acc.demoPasswordHint}`
                    : 'Password: terenkripsi di server'}
                </p>
              </button>
            ))
          )}
        </div>

        <Link
          href="/accounts"
          className="w-full py-2.5 px-4 rounded bg-[#FEF0F1] text-[#211A1B] border-2 border-[#211A1B] hover:bg-[#F4DDE0] transition-colors text-xs font-semibold inline-flex items-center justify-center gap-2"
        >
          <Users className="w-4 h-4" />
          <span>Buka CRUD Kelola Akun</span>
        </Link>
      </aside>
    </main>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#FFF8F7] flex flex-col">
      <header className="bg-[#FFFFFF] border-b-2 border-[#211A1B]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#211A1B] hover:text-[#8E4959] whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Toko</span>
          </Link>

          <Link href="/" className="flex items-center gap-2">
            <span className="w-7 h-7 rounded bg-[#8E4959] text-white flex items-center justify-center border-2 border-[#211A1B]">
              <Store className="w-4 h-4" />
            </span>
            <span className="font-bold text-base text-[#211A1B]">ShopEase</span>
          </Link>

          <Link
            href="/accounts"
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded border-2 border-[#D7C1C4] text-[#524345] hover:border-[#211A1B] hover:text-[#211A1B] whitespace-nowrap"
          >
            <Users className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Kelola Akun Dummy</span>
            <span className="sm:hidden">Akun</span>
          </Link>
        </div>
      </header>

      <Suspense
        fallback={
          <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
            <div className="h-96 bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md animate-pulse" />
          </main>
        }
      >
        <LoginFormContent />
      </Suspense>
    </div>
  );
}
