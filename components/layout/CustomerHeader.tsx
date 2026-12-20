'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogIn, LogOut, Search, ShoppingBag, Store, Users } from 'lucide-react';
import { useCart } from '@/components/cart/CartProvider';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';

export function CustomerHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount, openDrawer } = useCart();
  const {
    currentUser,
    ready,
    logout,
  } = useDummyAuth();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/products');
    }
  };

  const handleLogoutClick = async () => {
    await logout();
    router.refresh();
  };

  const isHome = pathname === '/';
  const isCatalog = pathname.startsWith('/products');
  const isOrders = pathname.startsWith('/orders') || pathname.startsWith('/confirmation');
  const isAccounts = pathname.startsWith('/accounts');
  const activeName = currentUser?.name || '';
  const activeEmail = currentUser?.email || '';
  const isSignedIn = Boolean(currentUser);
  const authLoaded = ready;

  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b-2 border-[#211A1B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-6">
        <div className="flex items-center gap-6 lg:gap-8 shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E4959] rounded shrink-0"
          >
            <span className="w-8 h-8 rounded bg-[#8E4959] text-white flex items-center justify-center border-2 border-[#211A1B]">
              <Store className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="font-bold text-lg text-[#211A1B] whitespace-nowrap">
              ShopEase
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className={`text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isHome
                  ? 'text-[#8E4959] underline underline-offset-8 decoration-2'
                  : 'text-[#524345] hover:text-[#211A1B]'
              }`}
            >
              Beranda
            </Link>
            <Link
              href="/products"
              className={`text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isCatalog
                  ? 'text-[#8E4959] underline underline-offset-8 decoration-2'
                  : 'text-[#524345] hover:text-[#211A1B]'
              }`}
            >
              Katalog
            </Link>
            <Link
              href="/orders"
              className={`text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isOrders
                  ? 'text-[#8E4959] underline underline-offset-8 decoration-2'
                  : 'text-[#524345] hover:text-[#211A1B]'
              }`}
            >
              Pesanan Saya
            </Link>
            <Link
              href="/accounts"
              className={`text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isAccounts
                  ? 'text-[#8E4959] underline underline-offset-8 decoration-2'
                  : 'text-[#524345] hover:text-[#211A1B]'
              }`}
            >
              Akun Dummy
            </Link>
          </nav>
        </div>

        <form onSubmit={handleSearch} className="flex-1 max-w-md hidden sm:block">
          <label className="relative flex items-center w-full">
            <span className="sr-only">Cari produk di katalog</span>
            <Search
              className="w-[18px] h-[18px] text-[#524345] absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari jam tangan, kacamata, dompet..."
              className="w-full pl-9 pr-3 py-2 rounded bg-[#FEF0F1] text-[#211A1B] placeholder:text-[#524345] border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:bg-[#FFFFFF] focus:outline-none text-sm transition-colors"
            />
          </label>
        </form>

        <div className="flex items-center gap-2 shrink-0">
          {authLoaded ? (
            isSignedIn ? (
              <div className="inline-flex items-center gap-1.5">
                <Link
                  href="/accounts"
                  title={`Kelola Akun (${activeEmail})`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-2 rounded border-2 border-[#211A1B] bg-[#FEF0F1] text-[#211A1B] hover:bg-[#F4DDE0] transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="w-4 h-4 rounded-full bg-[#8E4959] text-white flex items-center justify-center text-[10px] font-bold">
                    {(activeName || 'U').charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden lg:inline max-w-[110px] truncate">
                    {activeName.split(' ')[0]}
                  </span>
                  <Users className="w-3.5 h-3.5 lg:hidden" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  title={`Keluar (${activeEmail})`}
                  aria-label="Keluar dari akun"
                  className="inline-flex items-center justify-center p-2 rounded border-2 border-[#D7C1C4] text-[#524345] hover:border-[#211A1B] hover:text-[#211A1B] transition-colors shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-2 rounded border-2 border-[#D7C1C4] text-[#524345] hover:border-[#211A1B] hover:text-[#211A1B] transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">Masuk</span>
                </Link>
                <Link
                  href="/register"
                  className="hidden xl:inline-flex items-center text-xs font-semibold px-2.5 py-2 rounded border-2 border-[#211A1B] bg-[#FEF0F1] text-[#8E4959] hover:bg-[#F4DDE0] transition-colors whitespace-nowrap shrink-0"
                >
                  Daftar
                </Link>
              </div>
            )
          ) : null}
          <Link
            href="/admin/dashboard"
            className="text-xs font-semibold px-3 py-2 rounded border-2 border-[#D7C1C4] text-[#524345] hover:border-[#211A1B] hover:text-[#211A1B] transition-colors whitespace-nowrap shrink-0"
          >
            Panel Admin
          </Link>
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-[#FFFFFF] text-[#211A1B] border-2 border-[#211A1B] hover:bg-[#FEF0F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E4959] transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
            <span className="text-sm font-semibold hidden sm:inline">Keranjang</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#8E4959] text-white tabular-nums">
              {totalCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
