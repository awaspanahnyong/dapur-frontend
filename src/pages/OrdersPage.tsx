import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, ChevronRight, RefreshCw } from 'lucide-react';
import { orderApi } from '@/api/endpoints';
import type { OrderStatus } from '@/types/api';
import { formatDateTime, formatRupiah, ORDER_STATUS_META, PAYMENT_METHOD_LABEL } from '@/utils/format';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/StatusBadge';

const STATUS_FILTERS: { value: '' | OrderStatus; label: string }[] = [
  { value: '', label: 'Semua' },
  { value: 'PENDING', label: ORDER_STATUS_META.PENDING.label },
  { value: 'CONFIRMED', label: ORDER_STATUS_META.CONFIRMED.label },
  { value: 'PREPARING', label: ORDER_STATUS_META.PREPARING.label },
  { value: 'ON_DELIVERY', label: ORDER_STATUS_META.ON_DELIVERY.label },
  { value: 'COMPLETED', label: ORDER_STATUS_META.COMPLETED.label },
  { value: 'CANCELLED', label: ORDER_STATUS_META.CANCELLED.label },
];

export function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState<'' | OrderStatus>('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['orders', { page, status: statusFilter }],
    queryFn: () =>
      orderApi.listMyOrders({
        page,
        limit: 10,
        status: statusFilter || undefined,
      }),
  });

  const orders = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="font-serif text-2xl font-bold text-dark-brown sm:text-3xl">
        Riwayat Pesanan
      </h1>
      <p className="mt-1 text-sm text-ink-muted">
        Pantau status pesanan dan riwayat transaksi Anda di Dapur Wulany.
      </p>

      {/* Filter Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              setStatusFilter(item.value);
              setPage(1);
            }}
            className={`min-h-9 rounded-full border px-4 text-xs font-semibold transition-colors sm:text-sm ${
              statusFilter === item.value
                ? 'border-terracotta bg-terracotta text-cream-surface'
                : 'border-sand-border bg-cream-surface text-ink hover:border-warm-brown/50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="mt-6 space-y-4">
        {isLoading ? (
          [1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-sand-border bg-cream-surface"
            />
          ))
        ) : isError ? (
          <div className="rounded-2xl border border-sand-border bg-cream-surface p-8 text-center">
            <p className="text-sm text-ink-muted">Gagal memuat riwayat pesanan.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-terracotta px-4 text-sm font-semibold text-cream-surface"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Coba Lagi</span>
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-sand-border bg-cream-surface p-12 text-center">
            <ClipboardList className="mx-auto h-10 w-10 text-warm-brown/60" />
            <h2 className="mt-3 font-serif text-lg font-semibold text-dark-brown">
              Belum Ada Pesanan
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Anda belum memiliki pesanan dengan status ini.
            </p>
            <Link
              to="/menu"
              className="mt-5 inline-flex min-h-10 items-center rounded-xl bg-terracotta px-5 text-sm font-semibold text-cream-surface hover:bg-terracotta-dark"
            >
              Pesan Sekarang
            </Link>
          </div>
        ) : (
          orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-sand-border bg-cream-surface p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sand-border/70 pb-3.5">
                <div>
                  <p className="font-serif text-base font-bold text-dark-brown">
                    #{order.orderNumber}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {formatDateTime(order.createdAt)} • {PAYMENT_METHOD_LABEL[order.paymentMethod]}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
              </div>

              <div className="mt-3.5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="text-sm text-ink">
                  <p className="font-medium">
                    {order.items
                      .slice(0, 2)
                      .map((i) => `${i.productName} (${i.quantity})`)
                      .join(', ')}
                    {order.items.length > 2 ? ` +${order.items.length - 2} menu lainnya` : ''}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Total Pembayaran:{' '}
                    <strong className="text-sm text-dark-brown">
                      {formatRupiah(order.total)}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {order.paymentMethod === 'QRIS' &&
                    order.paymentStatus === 'UNPAID' &&
                    order.status === 'PENDING' && (
                      <Link
                        to={`/payment/${order.id}`}
                        className="inline-flex min-h-9 items-center rounded-xl bg-terracotta px-3.5 text-xs font-semibold text-cream-surface hover:bg-terracotta-dark"
                      >
                        Bayar QRIS
                      </Link>
                    )}
                  <Link
                    to={`/orders/${order.id}`}
                    className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-sand-border bg-cream-bg px-3.5 text-xs font-semibold text-dark-brown hover:border-terracotta"
                  >
                    <span>Detail Pesanan</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-xl border border-sand-border bg-cream-surface px-4 py-2 text-xs font-semibold text-dark-brown disabled:opacity-50"
          >
            Sebelumnya
          </button>
          <span className="text-xs text-ink-muted">
            Halaman {pagination.page} dari {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-xl border border-sand-border bg-cream-surface px-4 py-2 text-xs font-semibold text-dark-brown disabled:opacity-50"
          >
            Berikutnya
          </button>
        </div>
      )}
    </div>
  );
}
