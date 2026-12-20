'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  LogIn,
  ShieldAlert,
  Store,
  UserPlus,
  Users,
} from 'lucide-react';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';
import { DummyAccountRole } from '@/lib/types';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useDummyAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState<DummyAccountRole>('CUSTOMER');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [autoLogin, setAutoLogin] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register(
        {
          name,
          email,
          phone,
          password,
          role,
          address,
        },
        autoLogin
      );

      if (!res.ok) {
        setError(res.message);
        return;
      }

      setSuccess(
        autoLogin
          ? `${res.message} Session aktif dibuat di server Next.js.`
          : `${res.message} Silakan masuk di halaman Login.`
      );

      router.push(autoLogin ? '/accounts' : '/login');
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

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

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <section className="w-full max-w-xl bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 sm:p-8 shadow-brutal-lg flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <div className="w-11 h-11 rounded bg-[#FEF0F1] border-2 border-[#211A1B] flex items-center justify-center text-[#8E4959] mb-1">
              <UserPlus className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <h1 className="font-bold text-2xl text-[#211A1B]">
              Daftar Akun Baru
            </h1>
            <p className="text-sm text-[#524345]">
              Akun baru disimpan di backend Next.js API dan password di-hash dengan <code className="font-mono text-xs bg-[#FEF0F1] px-1 py-0.5 rounded border border-[#D7C1C4]">scrypt</code>.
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

          {success ? (
            <div
              role="status"
              className="p-3 rounded bg-[#D1E7DD] text-[#0A3622] border border-[#146C43] text-xs font-semibold flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-[#211A1B]">
                Nama Lengkap *
              </span>
              <input
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Mis. Dewi Lestari"
                className="w-full px-3.5 py-2.5 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#211A1B]">Email *</span>
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dewi@shopease.id"
                className="w-full px-3.5 py-2.5 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#211A1B]">
                Nomor WhatsApp
              </span>
              <input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="081234567890"
                className="w-full px-3.5 py-2.5 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-[#211A1B]">
                Alamat (Opsional)
              </span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Jl. Merdeka No. 10, Jakarta"
                className="w-full px-3.5 py-2.5 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
              />
            </label>

            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-[#211A1B]">
                Role Akun (Simulasi)
              </span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as DummyAccountRole)}
                className="w-full px-3.5 py-2.5 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm bg-white"
              >
                <option value="CUSTOMER">Pelanggan (CUSTOMER)</option>
                <option value="ADMIN">Admin (ADMIN)</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#211A1B]">
                Password *
              </span>
              <div className="relative flex items-center">
                <input
                  required
                  minLength={6}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 karakter"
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

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#211A1B]">
                Konfirmasi Password *
              </span>
              <input
                required
                minLength={6}
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password"
                className="w-full px-3.5 py-2.5 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-sm"
              />
            </label>

            <label className="flex items-center gap-2 sm:col-span-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={autoLogin}
                onChange={(e) => setAutoLogin(e.target.checked)}
                className="w-4 h-4 accent-[#8E4959]"
              />
              <span className="text-xs font-semibold text-[#524345]">
                Otomatis masuk setelah pendaftaran berhasil
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="sm:col-span-2 w-full py-3 px-4 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm hover:bg-[#D48495] transition-colors text-sm font-semibold inline-flex items-center justify-center gap-2 mt-1 disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              <span>{submitting ? 'Mendaftarkan...' : 'Daftar Sekarang'}</span>
            </button>
          </form>

          <p className="text-sm text-center text-[#524345]">
            Sudah punya akun?{' '}
            <Link
              href="/login"
              className="font-semibold text-[#8E4959] hover:underline inline-flex items-center gap-1"
            >
              <span>Masuk di sini</span>
              <LogIn className="w-3.5 h-3.5" />
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
