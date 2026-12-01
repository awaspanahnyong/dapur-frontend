import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, ChevronRight } from 'lucide-react';
import { adminApi } from '@/api/endpoints';
import type { OrderStatus } from '@/types/api';
import {
  formatDateTime,
  formatRupiah,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABEL,
} from '@/utils/format';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/StatusBadge';

const STATUS_OPTIONS: { value: '' | OrderStatus; label: string }[] = [
  { value: '', label: 'Semua Status' },
  { value: 'PENDING', label: ORDER_STATUS_META.PENDING.label },
  { value: 'CONFIRMED', label: ORDER_STATUS_META.CONFIRMED.label },
  { value: 'PREPARING', label: ORDER_STATUS_META.PREPARING.label },
  { value: 'ON_DELIVERY', label: ORDER_STATUS_META.ON_DELIVERY.label },
  { value: 'COMPLETED', label: ORDER_STATUS_META.COMPLETED.label },
  { value: 'CANCELLED', label: ORDER_STATUS_META.CANCELLED.label },
];

export function AdminOrdersPage() {
  const [status, setStatus] = useState<'' | OrderStatus>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', { page, status, search }],
    queryFn: () =>
      adminApi.listOrders({
        page,
        limit: 10,
        status: status || undefined,
        search: search.trim() || undefined,
      }),
  });

  const orders = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-dark-brown">Manajemen Pesanan</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Kelola pesanan pelanggan dan perbarui status proses dapur hingga pengantaran.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari nomor pesanan atau nama penerima..."
            className="h-11 w-full rounded-xl border border-sand-border bg-cream-surface pl-10 pr-4 text-sm focus:border-terracotta focus:outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as '' | OrderStatus);
            setPage(1);
          }}
          aria-label="Filter status pesanan"
          className="h-11 rounded-xl border border-sand-border bg-cream-surface px-3.5 text-sm focus:border-terracotta focus:outline-none"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.label} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-sand-border bg-cream-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand-border bg-cream-bg/70 text-xs uppercase text-ink-muted">
                <th className="px-4 py-3.5">No. Pesanan</th>
                <th className="px-4 py-3.5">Penerima</th>
                <th className="px-4 py-3.5">Metode</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Pembayaran</th>
                <th className="px-4 py-3.5 text-right">Total</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-border/60">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-ink-muted">
                    Memuat pesanan...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-ink-muted">
                    Tidak ada pesanan ditemukan.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream-bg/40">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-dark-brown">#{order.orderNumber}</p>
                      <p className="text-xs text-ink-muted">{formatDateTime(order.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3.5 text-ink">
                      {order.recipientName || order.address?.recipientName || '-'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-muted">
                      {PAYMENT_METHOD_LABEL[order.paymentMethod]}
                    </td>
                    <td className="px-4 py-3.5">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-dark-brown">
                      {formatRupiah(order.total)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-sand-border bg-cream-bg px-3 py-1.5 text-xs font-semibold text-dark-brown hover:border-terracotta"
                      >
                        <span>Detail</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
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
