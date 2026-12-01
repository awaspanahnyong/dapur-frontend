import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, MapPin, Loader2, RefreshCw, QrCode, XCircle } from 'lucide-react';
import { orderApi } from '@/api/endpoints';
import {
  extractApiErrorMessage,
  formatDateTime,
  formatRupiah,
  PAYMENT_METHOD_LABEL,
} from '@/utils/format';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/StatusBadge';
import { FallbackImage } from '@/components/ui/FallbackImage';
import { useUiStore } from '@/store/uiStore';

export function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  const {
    data: order,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => orderApi.getMyOrder(orderId!),
    enabled: Boolean(orderId),
  });

  const cancelOrder = useMutation({
    mutationFn: () => orderApi.cancelMyOrder(orderId!),
    onSuccess: (updated) => {
      queryClient.setQueryData(['order', orderId], updated);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      addToast('Pesanan berhasil dibatalkan.', 'info');
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal membatalkan pesanan.'), 'error');
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="h-72 animate-pulse rounded-2xl bg-sand-border/50" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-serif text-2xl font-bold text-dark-brown">
          Detail Pesanan Tidak Ditemukan
        </h1>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-terracotta px-4 text-sm font-semibold text-cream-surface"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Coba Lagi</span>
        </button>
      </div>
    );
  }

  const canCancel = order.status === 'PENDING';
  const canPayQris =
    order.paymentMethod === 'QRIS' &&
    order.paymentStatus === 'UNPAID' &&
    order.status === 'PENDING';

  const recipientName = order.recipientName || order.address?.recipientName || '-';
  const recipientPhone = order.recipientPhone || order.address?.phone || '-';
  const deliveryAddress =
    order.deliveryAddress ||
    (order.address
      ? `${order.address.addressLine}${order.address.district ? `, ${order.address.district}` : ''}, ${order.address.city}`
      : '-');

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        to="/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-warm-brown hover:text-terracotta"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Riwayat Pesanan</span>
      </Link>

      <div className="mt-5 rounded-3xl border border-sand-border bg-cream-surface p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sand-border pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
              Detail Pesanan
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold text-dark-brown">
              #{order.orderNumber}
            </h1>
            <p className="mt-1 text-xs text-ink-muted">
              Dibuat pada {formatDateTime(order.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>

        {/* Address & Payment Info */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-sand-border bg-cream-bg/60 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-dark-brown">
              <MapPin className="h-4 w-4 text-terracotta" />
              <span>Alamat Pengiriman</span>
            </div>
            <p className="mt-2 text-sm font-medium text-ink">
              {recipientName} • {recipientPhone}
            </p>
            <p className="mt-1 text-sm text-ink-muted">{deliveryAddress}</p>
            {order.customerNote && (
              <p className="mt-2 rounded-lg bg-cream-surface px-3 py-1.5 text-xs text-warm-brown">
                Catatan: {order.customerNote}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-sand-border bg-cream-bg/60 p-4">
            <p className="text-sm font-semibold text-dark-brown">Informasi Pembayaran</p>
            <p className="mt-2 text-sm text-ink">
              Metode: <strong>{PAYMENT_METHOD_LABEL[order.paymentMethod]}</strong>
            </p>
            {order.payment?.paidAt && (
              <p className="mt-1 text-xs text-ink-muted">
                Dibayar pada: {formatDateTime(order.payment.paidAt)}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {canPayQris && (
                <Link
                  to={`/payment/${order.id}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-terracotta px-4 text-xs font-semibold text-cream-surface hover:bg-terracotta-dark"
                >
                  <QrCode className="h-4 w-4" />
                  <span>Lanjutkan Pembayaran</span>
                </Link>
              )}
              {canCancel && (
                <button
                  type="button"
                  disabled={cancelOrder.isPending}
                  onClick={() => {
                    if (window.confirm('Apakah Anda yakin ingin membatalkan pesanan ini?')) {
                      cancelOrder.mutate();
                    }
                  }}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-4 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-60"
                >
                  {cancelOrder.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  <span>Batalkan Pesanan</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="mt-6">
          <h2 className="font-serif text-lg font-bold text-dark-brown">Daftar Menu Dipesan</h2>
          <div className="mt-3 divide-y divide-sand-border rounded-2xl border border-sand-border bg-cream-bg/40">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4">
                <FallbackImage
                  src={item.imageUrl}
                  alt={item.productName}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <p className="font-medium text-dark-brown">{item.productName}</p>
                  <p className="text-xs text-ink-muted">
                    {item.quantity} x {formatRupiah(item.price)}
                  </p>
                </div>
                <p className="text-sm font-bold text-dark-brown">{formatRupiah(item.subtotal)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="mt-6 space-y-2 border-t border-sand-border pt-4 text-sm">
          <div className="flex justify-between text-ink-muted">
            <span>Subtotal</span>
            <span>{formatRupiah(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-ink-muted">
            <span>Biaya Pengiriman</span>
            <span>{formatRupiah(order.deliveryFee)}</span>
          </div>
          <div className="flex justify-between border-t border-sand-border pt-3 text-base font-bold text-dark-brown">
            <span>Total Transaksi</span>
            <span className="text-terracotta">{formatRupiah(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
