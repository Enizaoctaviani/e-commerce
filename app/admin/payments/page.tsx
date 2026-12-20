'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { PaymentStatusBadge } from '@/components/ui/StatusBadge';
import { useDummyAuth } from '@/components/auth/DummyAuthProvider';
import {
  fetchPaymentsAndWebhooksAdmin,
  processSandboxWebhook,
} from '@/lib/api-client';
import { formatRupiah, formatWibDate } from '@/lib/format';
import { PaymentRecord, WebhookEventLog } from '@/lib/types';

export default function AdminPaymentsPage() {
  const router = useRouter();
  const { currentUser, ready, isAdmin } = useDummyAuth();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookEventLog[]>([]);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState('');
  const [simResult, setSimResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [simulating, setSimulating] = useState(false);

  const load = async () => {
    const data = await fetchPaymentsAndWebhooksAdmin();
    setPayments(data.payments);
    setWebhooks(data.webhookEvents);
    if (data.payments.length > 0 && !selectedOrder) {
      const pending = data.payments.find((p) => p.status === 'PENDING');
      setSelectedOrder((pending || data.payments[0]).orderNumber);
    }
  };

  useEffect(() => {
    if (!ready) return;
    if (!currentUser || !isAdmin) {
      router.replace('/admin/login');
      return;
    }
    let active = true;
    const uid = currentUser.id;
    fetchPaymentsAndWebhooksAdmin()
      .then((data) => {
        if (!active) return;
        setPayments(data.payments);
        setWebhooks(data.webhookEvents);
        if (data.payments.length > 0) {
          const pending = data.payments.find((p) => p.status === 'PENDING');
          setSelectedOrder((pending || data.payments[0]).orderNumber);
        }
      })
      .finally(() => {
        if (active) setLoadedUid(uid);
      });
    return () => {
      active = false;
    };
  }, [ready, currentUser, isAdmin, router]);

  const loading = !ready || !currentUser || !isAdmin || loadedUid !== currentUser.id;

  const runSimulation = async (
    status: 'settlement' | 'expire',
    invalidSignature = false
  ) => {
    if (!selectedOrder) return;
    setSimulating(true);
    setSimResult(null);
    try {
      const res = await processSandboxWebhook({
        orderNumber: selectedOrder,
        transactionStatus: status,
        invalidSignature,
      });
      setSimResult({
        ok: res.ok && !res.duplicate,
        text: res.message,
      });
      await load();
    } catch (err) {
      setSimResult({
        ok: false,
        text: err instanceof Error ? err.message : 'Gagal menjalankan simulasi webhook.',
      });
    } finally {
      setSimulating(false);
    }
  };

  return (
    <AdminShell title="Monitoring Pembayaran & Webhook">
      {/* Interactive Webhook Tester */}
      <section className="bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md p-6 shadow-brutal-md flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-lg text-[#211A1B]">
              Penguji Notifikasi Webhook Midtrans (Next.js API Sandbox)
            </h2>
            <p className="text-xs text-[#524345]">
              Uji pembaruan status, idempotency duplikat, dan audit log append-only di backend Next.js.
            </p>
          </div>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border-2 border-[#D7C1C4] hover:border-[#211A1B] text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Muat Ulang</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedOrder}
            onChange={(e) => setSelectedOrder(e.target.value)}
            aria-label="Pilih pesanan"
            className="px-3 py-2 rounded border-2 border-[#D7C1C4] focus:border-[#8E4959] focus:outline-none text-xs font-semibold bg-white"
          >
            {payments.map((p) => (
              <option key={p.id} value={p.orderNumber}>
                #{p.orderNumber} — {p.status} ({formatRupiah(p.grossAmount)})
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={simulating || !selectedOrder}
            onClick={() => runSimulation('settlement', false)}
            className="px-3.5 py-2 rounded bg-[#146C43] text-white border-2 border-[#211A1B] text-xs font-semibold hover:opacity-95 disabled:opacity-50"
          >
            Kirim Settlement Valid
          </button>
          <button
            type="button"
            disabled={simulating || !selectedOrder}
            onClick={() => runSimulation('expire', false)}
            className="px-3.5 py-2 rounded bg-[#FFF3CD] text-[#664D03] border-2 border-[#211A1B] text-xs font-semibold hover:opacity-95 disabled:opacity-50"
          >
            Kirim Expire Valid
          </button>
          <button
            type="button"
            disabled={simulating || !selectedOrder}
            onClick={() => runSimulation('settlement', true)}
            className="px-3.5 py-2 rounded bg-[#FFDAD6] text-[#93000A] border-2 border-[#211A1B] text-xs font-semibold hover:opacity-95 disabled:opacity-50"
          >
            Uji Signature Tidak Valid
          </button>
        </div>

        {simResult ? (
          <div
            className={`p-3 rounded border text-xs font-semibold flex items-center gap-2 ${
              simResult.ok
                ? 'bg-[#D1E7DD] text-[#0A3622] border-[#146C43]'
                : 'bg-[#FFF3CD] text-[#664D03] border-[#995404]'
            }`}
          >
            {simResult.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            )}
            <span>{simResult.text}</span>
          </div>
        ) : null}
      </section>

      {/* Payments Table */}
      <section className="flex flex-col gap-3">
        <h2 className="font-bold text-lg text-[#211A1B]">Riwayat Transaksi Midtrans</h2>
        <div className="w-full bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FEF0F1] border-b-2 border-[#D7C1C4]">
                  <th className="px-4 py-3 text-xs font-semibold">Transaction ID</th>
                  <th className="px-4 py-3 text-xs font-semibold">Order</th>
                  <th className="px-4 py-3 text-xs font-semibold">Metode</th>
                  <th className="px-4 py-3 text-xs font-semibold text-right">Nominal</th>
                  <th className="px-4 py-3 text-xs font-semibold">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold">Signature</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D7C1C4]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-sm text-[#524345]">
                      Memuat transaksi dari backend Next.js...
                    </td>
                  </tr>
                ) : payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-sm text-[#524345]">
                      Belum ada transaksi pembayaran.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FEF0F1]/60">
                      <td className="px-4 py-3 text-xs font-mono text-[#211A1B] whitespace-nowrap">
                        {p.transactionId}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold tabular-nums whitespace-nowrap">
                        #{p.orderNumber}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#524345] whitespace-nowrap">
                        {p.paymentMethodLabel}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-right tabular-nums whitespace-nowrap">
                        {formatRupiah(p.grossAmount)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <PaymentStatusBadge status={p.status} />
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        {p.signatureValid ? (
                          <span className="inline-flex items-center gap-1 text-[#146C43] font-semibold">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Valid</span>
                          </span>
                        ) : (
                          <span className="text-[#524345]">Menunggu</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Webhook Log Table */}
      <section className="flex flex-col gap-3">
        <h2 className="font-bold text-lg text-[#211A1B]">Log Webhook Masuk (Append-Only)</h2>
        <div className="w-full bg-[#FFFFFF] border-2 border-[#211A1B] rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FEF0F1] border-b-2 border-[#D7C1C4]">
                  <th className="px-4 py-3 text-xs font-semibold">Waktu</th>
                  <th className="px-4 py-3 text-xs font-semibold">Event Key</th>
                  <th className="px-4 py-3 text-xs font-semibold">Status Midtrans</th>
                  <th className="px-4 py-3 text-xs font-semibold">Signature</th>
                  <th className="px-4 py-3 text-xs font-semibold">Hasil Proses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D7C1C4]">
                {webhooks.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-sm text-[#524345]">
                      Belum ada log webhook.
                    </td>
                  </tr>
                ) : (
                  webhooks.map((ev) => (
                    <tr key={ev.id} className="hover:bg-[#FEF0F1]/60">
                      <td className="px-4 py-3 text-xs text-[#524345] tabular-nums whitespace-nowrap">
                        {formatWibDate(ev.processedAt)}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-[#211A1B] whitespace-nowrap">
                        {ev.eventKey}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#211A1B] whitespace-nowrap">
                        {ev.transactionStatus}
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        <span
                          className={
                            ev.signatureValid
                              ? 'text-[#146C43] font-semibold'
                              : 'text-[#BA1A1A] font-semibold'
                          }
                        >
                          {ev.signatureValid ? 'Valid' : 'Tidak Valid'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full ${
                            ev.processingStatus === 'PROCESSED'
                              ? 'bg-[#D1E7DD] text-[#0A3622]'
                              : ev.processingStatus === 'DUPLICATE_IGNORED'
                                ? 'bg-[#FFF3CD] text-[#664D03]'
                                : 'bg-[#FFDAD6] text-[#93000A]'
                          }`}
                        >
                          {ev.processingStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </AdminShell>
  );
}
