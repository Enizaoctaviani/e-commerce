import Link from 'next/link';
import { Lock } from 'lucide-react';

export function CustomerFooter() {
  return (
    <footer className="bg-[#FFFFFF] border-t-2 border-[#D7C1C4] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link href="/" className="font-bold text-base text-[#211A1B]">
            ShopEase
          </Link>
          <span className="text-xs text-[#524345]">
            Platform E-Commerce dengan Midtrans Snap
          </span>
        </div>
        <div className="flex items-center gap-6">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#524345]">
            <Lock className="w-4 h-4 text-[#8E4959]" strokeWidth={2} aria-hidden="true" />
            <span>Pembayaran terverifikasi server &amp; webhook</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
