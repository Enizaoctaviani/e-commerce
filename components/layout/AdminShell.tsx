'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  ReceiptText,
  RefreshCw,
  Store,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';

interface AdminShellProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  adminName?: string;
  adminTitle?: string;
  adminInitials?: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Produk', icon: Package },
  { href: '/admin/categories', label: 'Kategori', icon: Tags },
  { href: '/admin/orders', label: 'Pesanan', icon: ReceiptText },
  { href: '/admin/payments', label: 'Pembayaran', icon: CreditCard },
  { href: '/admin/accounts', label: 'Akun Dummy', icon: Users },
];

export function AdminShell({
  title,
  actionLabel,
  onAction,
  adminName,
  adminTitle,
  adminInitials,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logout } = useDummyAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const displayName = adminName || currentUser?.name || 'Admin ShopEase';
  const displayTitle = adminTitle || currentUser?.email || 'Admin Next.js';
  const displayInitials =
    adminInitials ||
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s.charAt(0).toUpperCase())
      .join('') ||
    'AD';

  const handleLogout = async () => {
    await logout();
    router.push('/admin/login');
    router.refresh();
  };

  const sidebarContent = (
    <>
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded bg-[#8E4959] text-white flex items-center justify-center border-2 border-[#211A1B] shrink-0">
              <Store className="w-[18px] h-[18px]" strokeWidth={2} />
            </span>
            <div className="flex flex-col">
              <span className="font-bold text-base text-[#211A1B] leading-tight">
                ShopEase
              </span>
              <span className="text-xs font-semibold text-[#524345] leading-tight">
                Admin Operasional
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu admin"
            className="lg:hidden p-1.5 rounded border-2 border-[#D7C1C4] text-[#211A1B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav aria-label="Navigasi admin" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#8E4959] text-white border-2 border-[#211A1B]'
                    : 'text-[#524345] hover:bg-[#FEF0F1] hover:text-[#211A1B] border-2 border-transparent'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t-2 border-[#D7C1C4] pt-4 flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-[#F4DDE0] text-[#211A1B] flex items-center justify-center text-xs font-bold border border-[#D7C1C4] shrink-0">
            {displayInitials}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#211A1B] truncate">{displayName}</p>
            <p className="text-xs text-[#524345] truncate">{displayTitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border-2 border-[#D7C1C4] text-[#211A1B] hover:border-[#211A1B] text-xs font-semibold transition-colors"
        >
          <LogOut className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-[#FFF8F7]">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Menu Admin Dashboard"
        className="hidden lg:flex w-64 shrink-0 min-h-screen bg-[#FFFFFF] border-r-2 border-[#211A1B] flex-col justify-between p-6 sticky top-0 h-screen"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-[#211A1B]/50"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-[#FFFFFF] border-r-2 border-[#211A1B] h-full flex flex-col justify-between p-6">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-[#FFFFFF] border-b-2 border-[#D7C1C4] px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu admin"
              className="lg:hidden p-2 rounded border-2 border-[#D7C1C4] text-[#211A1B]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="font-bold text-lg sm:text-2xl text-[#211A1B] truncate">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D1E7DD] text-[#0A3622] text-xs font-semibold whitespace-nowrap">
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
              <span>Webhook Midtrans Aktif</span>
            </span>
            {actionLabel && onAction ? (
              <button
                type="button"
                onClick={onAction}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] text-xs font-semibold hover:bg-[#D48495] transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                <span>{actionLabel}</span>
              </button>
            ) : null}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 flex flex-col gap-8 max-w-6xl w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
