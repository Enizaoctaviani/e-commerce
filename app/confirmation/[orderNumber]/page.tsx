'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Lock, LogIn } from 'lucide-react';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';
import { fetchOrderByNumber } from '@/lib/api-client';
import { Order } from '@/lib/types';
import { CustomerHeader } from '@/components/layout/CustomerHeader';
import { CustomerFooter } from '@/components/layout/CustomerFooter';
import { ConfirmationClient } from '@/components/order/ConfirmationClient';

export default function ConfirmationPage() {
  const params = useParams<{ orderNumber: string }>();
  const rawOrderNumber =
    typeof params?.orderNumber === 'string'
      ? decodeURIComponent(params.orderNumber).replace(/^#/, '')
      : '';

  const { currentUser, ready } = useDummyAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [signatureValid, setSignatureValid] = useState(false);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const requestKey =
    currentUser && rawOrderNumber ? `${currentUser.id}:${rawOrderNumber}` : null;

  useEffect(() => {
    if (!ready || !currentUser || !rawOrderNumber || !requestKey) return;
    let active = true;
    fetchOrderByNumber(rawOrderNumber)
      .then((res) => {
        if (!active) return;
        setOrder(res.order);
        setSignatureValid(res.signatureValid);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (!active) return;
        setOrder(null);
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Anda tidak memiliki akses ke pesanan ini atau pesanan tidak ditemukan.'
        );
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [ready, currentUser, rawOrderNumber, requestKey]);

  const isLoading = !ready || (Boolean(requestKey) && loadedKey !== requestKey);

  if (ready && !currentUser) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FFF8F7]">
        <CustomerHeader />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-8 shadow-brutal-lg text-center flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-md bg-[#FEF0F1] border-2 border-[#211A1B] flex items-center justify-center text-[#8E4959]">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-bold text-xl text-[#211A1B]">
              Masuk untuk Melihat Pesanan
            </h1>
            <p className="text-sm text-[#524345]">
              Detail pesanan #{rawOrderNumber} berisi informasi pengiriman pribadi yang dilindungi session autentikasi Next.js.
            </p>
            <Link
              href={`/login?next=${encodeURIComponent(`/confirmation/${rawOrderNumber}`)}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] shadow-brutal-sm text-sm font-semibold hover:bg-[#D48495]"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk Sekarang</span>
            </Link>
          </div>
        </main>
        <CustomerFooter />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FFF8F7]">
        <CustomerHeader />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
          <div className="h-64 bg-[#FFFFFF] border-2 border-[#D7C1C4] rounded-md animate-pulse" />
        </main>
        <CustomerFooter />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FFF8F7]">
        <CustomerHeader />
        <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-16 text-center flex flex-col items-center gap-4">
          <h1 className="font-bold text-2xl text-[#211A1B]">Pesanan Tidak Ditemukan</h1>
          <p className="text-sm text-[#524345]">
            {errorMsg || `Nomor pesanan #${rawOrderNumber} belum tercatat di backend Next.js.`}
          </p>
          <Link
            href="/orders"
            className="px-5 py-2.5 rounded bg-[#8E4959] text-white border-2 border-[#211A1B] text-sm font-semibold hover:bg-[#D48495]"
          >
            Lihat Pesanan Saya
          </Link>
        </main>
        <CustomerFooter />
      </div>
    );
  }

  return (
    <ConfirmationClient
      initialOrder={order}
      signatureValid={signatureValid}
    />
  );
}
