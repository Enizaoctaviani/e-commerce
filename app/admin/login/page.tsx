'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  LogOut,
  ShieldAlert,
  Store,
} from 'lucide-react';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';

export default function AdminLoginPage() {
  const router = useRouter();
  const { currentUser, ready, isAdmin, login, logout } = useDummyAuth();
  const [email, setEmail] = useState('admin@shopease.id');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ready && isAdmin) {
      router.replace('/admin/dashboard');
    }
  }, [ready, isAdmin, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await login(email, password);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      if (res.data?.role !== 'ADMIN') {
        setError(
          `Akun ${res.data?.email || email} berstatus CUSTOMER, bukan ADMIN.`
        );
        return;
      }
      router.push('/admin/dashboard');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8F7] flex flex-col">
      <header className="bg-[#FFFFFF] border-b-2 border-[#211A1B]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#211A1B] hover:text-[#8E4959]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Toko</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded bg-[#8E4959] text-white flex items-center justify-center border-2 border-[#211A1B]">
              <Store className="w-4 h-4" />
            </span>
            <span className="font-bold text-base text-[#211A1B]">ShopEase</span>
          </div>
          <span className="text-xs font-semibold text-[#524345]">Admin Portal</span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 sm:p-8 shadow-brutal-lg flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <div className="w-11 h-11 rounded bg-[#FEF0F1] border-2 border-[#211A1B] flex items-center justify-center text-[#8E4959] mb-1">
              <Lock className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <h1 className="font-bold text-2xl text-[#211A1B]">
              Login Admin Toko
            </h1>
            <p className="text-sm text-[#524345]">
              Masuk dengan akun admin terdaftar melalui backend Next.js API untuk mengelola produk, kategori, pesanan, pembayaran, dan akun.
            </p>
          </div>

          {error ? (
            <div
              role="alert"
              className="p-3 rounded bg-[#FFDAD6] text-[#93000A] border border-[#BA1A1A] text-xs font-semibold flex items-start gap-2"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          ) : null}

          {ready && currentUser && !isAdmin ? (
            <div className="p-4 rounded bg-[#FFF3CD] text-[#664D03] border-2 border-[#211A1B] text-xs flex flex-col gap-3">
              <p>
                Saat ini masuk sebagai <strong>{currentUser.email}</strong> ({currentUser.role}), namun panel admin hanya diizinkan untuk role <strong>ADMIN</strong>.
              </p>
              <button
                type="button"
                onClick={() => logout()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#211A1B] text-xs font-semibold hover:bg-[#FEF0F1]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar &amp; Ganti Akun</span>
              </button>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#211A1B]">Email Admin</span>
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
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
                  className="w-full pl-3.5 pr-10 py-2.5 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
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
              disabled={loading || !ready}
              className="w-full py-3 px-4 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm hover:bg-[#D48495] transition-colors text-sm font-semibold disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? 'Memverifikasi...' : 'Masuk ke Dashboard Admin'}</span>
            </button>
          </form>

          <div className="bg-[#FEF0F1] border border-[#D7C1C4] rounded p-3 text-xs text-[#524345] flex flex-col gap-1">
            <p className="font-semibold text-[#211A1B]">Akun Admin Dummy Default:</p>
            <p>Email: <strong className="text-[#211A1B] font-mono">admin@shopease.id</strong></p>
            <p>Password: <strong className="text-[#211A1B] font-mono">password123</strong></p>
          </div>

          <div className="border-t-2 border-[#D7C1C4] pt-4 flex flex-wrap items-center justify-center gap-2">
            <Link
              href="/login"
              className="px-3 py-1.5 rounded border-2 border-[#211A1B] bg-[#FFFFFF] text-[#211A1B] hover:bg-[#FEF0F1] text-xs font-semibold"
            >
              Login Pelanggan
            </Link>
            <Link
              href="/register"
              className="px-3 py-1.5 rounded border-2 border-[#211A1B] bg-[#FEF0F1] text-[#8E4959] hover:bg-[#F4DDE0] text-xs font-semibold"
            >
              Register
            </Link>
            <Link
              href="/accounts"
              className="px-3 py-1.5 rounded border-2 border-[#D7C1C4] bg-[#FFFFFF] text-[#524345] hover:border-[#211A1B] hover:text-[#211A1B] text-xs font-semibold"
            >
              CRUD Akun
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
