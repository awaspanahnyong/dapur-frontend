import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Loader2, MapPin, RefreshCw } from 'lucide-react';
import { adminApi } from '@/api/endpoints';
import type { OrderStatus } from '@/types/api';
import {
  ADMIN_ORDER_TRANSITIONS,
  extractApiErrorMessage,
  formatDateTime,
  formatRupiah,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABEL,
} from '@/utils/format';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/StatusBadge';
import { FallbackImage } from '@/components/ui/FallbackImage';
import { useUiStore } from '@/store/uiStore';

export function AdminOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  const {
    data: order,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['admin-order', orderId],
    queryFn: () => adminApi.getOrder(orderId!),
    enabled: Boolean(orderId),
  });

  const updateStatus = useMutation({
    mutationFn: (nextStatus: OrderStatus) => adminApi.updateOrderStatus(orderId!, nextStatus),
    onSuccess: (updated) => {
      queryClient.setQueryData(['admin-order', orderId], updated);
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      addToast(
        `Status pesanan diubah menjadi ${ORDER_STATUS_META[updated.status].label}.`,
        'success'
      );
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal mengubah status pesanan.'), 'error');
    },
  });

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-sand-border/50" />;
  }

  if (isError || !order) {
    return (
      <div className="rounded-2xl border border-sand-border bg-cream-surface p-8 text-center">
        <p className="text-sm text-ink-muted">Gagal memuat detail pesanan.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-terracotta px-4 py-2 text-sm font-semibold text-cream-surface"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Coba Lagi</span>
        </button>
      </div>
    );
  }

  const allowedNextStatuses = ADMIN_ORDER_TRANSITIONS[order.status] ?? [];

  const recipientName = order.recipientName || order.address?.recipientName || '-';
  const recipientPhone = order.recipientPhone || order.address?.phone || '-';
  const deliveryAddress =
    order.deliveryAddress ||
    (order.address
      ? `${order.address.addressLine}${order.address.district ? `, ${order.address.district}` : ''}, ${order.address.city}`
      : '-');

  return (
    <div className="space-y-6">
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-warm-brown hover:text-terracotta"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Daftar Pesanan</span>
      </Link>

      <div className="rounded-3xl border border-sand-border bg-cream-surface p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sand-border pb-5">
          <div>
            <h1 className="font-serif text-2xl font-bold text-dark-brown">
              Pesanan #{order.orderNumber}
            </h1>
            <p className="mt-1 text-xs text-ink-muted">
              Dibuat pada {formatDateTime(order.createdAt)} •{' '}
              {PAYMENT_METHOD_LABEL[order.paymentMethod]}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>

        {/* Status Transition Actions */}
        {allowedNextStatuses.length > 0 && (
          <div className="mt-5 rounded-2xl border border-sand-border bg-cream-bg p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-dark-brown">
              Perbarui Status Pesanan
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {allowedNextStatuses.map((nextStatus) => {
                const isCancel = nextStatus === 'CANCELLED';
                return (
                  <button
                    key={nextStatus}
                    type="button"
                    disabled={updateStatus.isPending}
                    onClick={() => updateStatus.mutate(nextStatus)}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors disabled:opacity-60 ${
                      isCancel
                        ? 'border border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
                        : 'bg-terracotta text-cream-surface hover:bg-terracotta-dark'
                    }`}
                  >
                    {updateStatus.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Ubah ke {ORDER_STATUS_META[nextStatus].label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Delivery Info */}
        <div className="mt-6 rounded-2xl border border-sand-border bg-cream-bg/60 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-dark-brown">
            <MapPin className="h-4 w-4 text-terracotta" />
            <span>Tujuan Pengiriman</span>
          </div>
          <p className="mt-2 text-sm font-medium text-ink">
            {recipientName} • {recipientPhone}
          </p>
          <p className="mt-1 text-sm text-ink-muted">{deliveryAddress}</p>
          {order.customerNote && (
            <p className="mt-2 rounded-lg bg-cream-surface px-3 py-1.5 text-xs text-warm-brown">
              Catatan Pelanggan: {order.customerNote}
            </p>
          )}
        </div>

        {/* Items */}
        <div className="mt-6">
          <h2 className="font-serif text-lg font-bold text-dark-brown">Rincian Item</h2>
          <div className="mt-3 divide-y divide-sand-border rounded-2xl border border-sand-border bg-cream-bg/40">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4">
                <FallbackImage
                  src={item.imageUrl}
                  alt={item.productName}
                  className="h-12 w-12 shrink-0 rounded-xl object-cover"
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
