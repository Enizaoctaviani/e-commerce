import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Instrument_Sans, Source_Code_Pro } from 'next/font/google';
import './globals.css';
import { DummyAuthProvider } from '@/components/auth/DummyAuthProvider';
import { CartProvider } from '@/components/cart/CartProvider';
import { readSessionTokenFromCookies } from '@/lib/server/auth';
import { getUserBySessionToken } from '@/lib/server/db';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-source-code-pro',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ShopEase — Platform E-Commerce & Pembayaran Midtrans',
  description:
    'Aplikasi e-commerce responsif berbahasa Indonesia berbasis backend Next.js API Route Handlers dengan autentikasi session cookie, katalog produk, keranjang belanja, checkout Midtrans Snap, konfirmasi pembayaran, dan dashboard admin.',
  openGraph: {
    title: 'ShopEase — Platform E-Commerce & Pembayaran Midtrans',
    description:
      'Belanja aksesori kulit dan jam tangan pilihan dengan backend Next.js.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ShopEase — Platform E-Commerce & Pembayaran Midtrans',
    description:
      'Belanja aksesori kulit dan jam tangan pilihan dengan backend Next.js.',
  },
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const token = await readSessionTokenFromCookies();
  const initialUser = getUserBySessionToken(token);

  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${instrumentSans.variable} ${sourceCodePro.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#FFF8F7] text-[#211A1B] font-sans antialiased flex flex-col"
      >
        <DummyAuthProvider initialUser={initialUser}>
          <CartProvider>{children}</CartProvider>
        </DummyAuthProvider>
      </body>
    </html>
  );
}
