import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QRCodeSVG } from 'qrcode.react';
import {
  CheckCircle2,
  Banknote,
  Info,
  Loader2,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { orderApi, paymentApi } from '@/api/endpoints';
import type { Order, Payment } from '@/types/api';
import {
  extractApiErrorMessage,
  formatDateTime,
  formatRupiah,
  PAYMENT_METHOD_LABEL,
} from '@/utils/format';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/StatusBadge';
import { useUiStore } from '@/store/uiStore';

interface LocationState {
  order?: Order;
  payment?: Payment;
}

export function PaymentPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);
  const state = (location.state as LocationState | null) ?? null;

  const [simulatingDelay, setSimulatingDelay] = useState(false);

  const {
    data: order,
    isLoading: loadingOrder,
    isError: orderError,
    refetch: refetchOrder,
  } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => orderApi.getMyOrder(orderId!),
    enabled: Boolean(orderId),
    initialData: state?.order,
  });

  const paymentId = order?.payment?.id ?? state?.payment?.id;

  const { data: payment } = useQuery({
    queryKey: ['payment', paymentId],
    queryFn: () => paymentApi.getPayment(paymentId!),
    enabled: Boolean(paymentId),
    initialData: state?.payment ?? order?.payment,
  });

  const simulatePayment = useMutation({
    mutationFn: async (id: string) => {
      setSimulatingDelay(true);
      try {
        await new Promise((r) => setTimeout(r, 1200));
        return await paymentApi.simulateQris(id);
      } finally {
        setSimulatingDelay(false);
      }
    },
    onSuccess: (res) => {
      if (res.data.order) {
        queryClient.setQueryData(['order', orderId], res.data.order);
      }
      if (res.data.payment && paymentId) {
        queryClient.setQueryData(['payment', paymentId], res.data.payment);
      }
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      addToast(res.message || 'Pembayaran simulasi berhasil dikonfirmasi.', 'success');
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal memproses simulasi pembayaran.'), 'error');
    },
  });

  if (loadingOrder && !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="h-72 animate-pulse rounded-2xl bg-sand-border/50" />
      </div>
    );
  }

  if (orderError || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-serif text-2xl font-bold text-dark-brown">
          Data Pembayaran Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Tidak dapat memuat informasi pesanan. Silakan coba lagi.
        </p>
        <button
          type="button"
          onClick={() => refetchOrder()}
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-terracotta px-5 text-sm font-semibold text-cream-surface"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Coba Lagi</span>
        </button>
      </div>
    );
  }

  const effectivePaymentStatus = payment?.status ?? order.paymentStatus;
  const isPaid = effectivePaymentStatus === 'PAID';
  const isQris = order.paymentMethod === 'QRIS';
  const isBusy = simulatingDelay || simulatePayment.isPending;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="rounded-3xl border border-sand-border bg-cream-surface p-6 shadow-sm sm:p-8">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sand-border pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
              Pembayaran Pesanan
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold text-dark-brown">
              #{order.orderNumber}
            </h1>
            <p className="mt-1 text-xs text-ink-muted">
              Metode: {PAYMENT_METHOD_LABEL[order.paymentMethod]}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={effectivePaymentStatus} />
          </div>
        </div>

        {/* Payment Method Body */}
        {isQris ? (
          <div className="mt-6">
            <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">Perhatian: Pembayaran QRIS Simulasi</p>
                <p className="mt-0.5 text-xs leading-relaxed text-amber-900">
                  QRIS pada website Dapur Wulany merupakan SIMULASI untuk keperluan pengujian dan
                  bukan transaksi pembayaran QRIS sungguhan.
                </p>
              </div>
            </div>

            {isPaid ? (
              <div className="mt-6 rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
                <h2 className="mt-3 font-serif text-xl font-bold text-emerald-950">
                  Pembayaran Berhasil Dikonfirmasi
                </h2>
                <p className="mt-1 text-sm text-emerald-900">
                  Pesanan Anda telah dikonfirmasi dan sedang diproses oleh dapur kami.
                </p>
                {payment?.paidAt && (
                  <p className="mt-2 text-xs text-emerald-800">
                    Waktu konfirmasi: {formatDateTime(payment.paidAt)}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-6 flex flex-col items-center rounded-2xl border border-sand-border bg-cream-bg p-6 text-center">
                <p className="text-sm font-medium text-dark-brown">
                  Total yang Harus Dibayar
                </p>
                <p className="mt-1 text-2xl font-bold text-terracotta">
                  {formatRupiah(payment?.amount ?? order.total)}
                </p>

                <div className="mt-5 rounded-2xl border border-sand-border bg-white p-4 shadow-sm">
                  {payment?.qrCodeData ? (
                    <QRCodeSVG value={payment.qrCodeData} size={200} level="M" />
                  ) : payment?.qrCodeImageUrl ? (
                    <img
                      src={payment.qrCodeImageUrl}
                      alt="QR Code Simulasi"
                      className="h-48 w-48 object-contain"
                    />
                  ) : (
                    <div className="flex h-48 w-48 items-center justify-center text-xs text-ink-muted">
                      Payload QR belum tersedia
                    </div>
                  )}
                </div>

                {payment?.expiresAt && (
                  <p className="mt-3 text-xs text-ink-muted">
                    Berlaku hingga: {formatDateTime(payment.expiresAt)}
                  </p>
                )}

                {order.status !== 'CANCELLED' && payment?.id && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => simulatePayment.mutate(payment.id)}
                    className="mt-6 inline-flex min-h-12 w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-terracotta px-6 text-sm font-semibold text-cream-surface transition-colors hover:bg-terracotta-dark disabled:opacity-60"
                  >
                    {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>{isBusy ? 'Memverifikasi Pembayaran...' : 'Saya Sudah Bayar'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-sand-border bg-cream-bg p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-terracotta/10 p-2.5 text-terracotta">
                <Banknote className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-bold text-dark-brown">
                  Pembayaran Tunai saat Pesanan Diterima (COD)
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  Pesanan Anda telah diterima. Silakan siapkan uang tunai sebesar{' '}
                  <strong className="text-dark-brown">{formatRupiah(order.total)}</strong> untuk
                  dibayarkan langsung kepada kurir saat pesanan tiba di alamat tujuan.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Order Summary */}
        <div className="mt-6 border-t border-sand-border pt-5">
          <h3 className="font-serif text-base font-bold text-dark-brown">Ringkasan Pesanan</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between">
                <span className="text-ink">
                  {item.productName} <span className="text-ink-muted">x{item.quantity}</span>
                </span>
                <span className="font-medium text-dark-brown">{formatRupiah(item.subtotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1.5 border-t border-sand-border pt-3 text-sm">
            <div className="flex justify-between text-ink-muted">
              <span>Subtotal</span>
              <span>{formatRupiah(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Biaya Pengiriman</span>
              <span>{formatRupiah(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between font-bold text-dark-brown">
              <span>Total</span>
              <span>{formatRupiah(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Link
            to={`/orders/${order.id}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-dark-brown px-5 text-sm font-semibold text-cream-surface hover:bg-warm-brown"
          >
            <span>Lihat Detail Pesanan</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
