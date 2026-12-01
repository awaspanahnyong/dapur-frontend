import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  Wallet,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { adminApi } from '@/api/endpoints';
import { formatDateTime, formatRupiah } from '@/utils/format';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/ui/StatusBadge';

export function AdminDashboardPage() {
  const {
    data: summary,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminApi.getDashboard,
  });

  const { data: recentOrders } = useQuery({
    queryKey: ['admin-orders', { page: 1, limit: 5 }],
    queryFn: () => adminApi.listOrders({ page: 1, limit: 5 }),
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-dark-brown sm:text-3xl">
          Ringkasan Operasional
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Pantau performa pesanan dan pendapatan Dapur Wulany secara langsung dari server.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-sand-border bg-cream-surface"
            />
          ))}
        </div>
      ) : isError || !summary ? (
        <div className="rounded-2xl border border-sand-border bg-cream-surface p-8 text-center">
          <p className="text-sm text-ink-muted">Gagal memuat ringkasan dashboard dari server.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-terracotta px-4 text-sm font-semibold text-cream-surface"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Coba Lagi</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div className="rounded-2xl border border-sand-border bg-cream-surface p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Total Pesanan
              </span>
              <ShoppingBag className="h-5 w-5 text-terracotta" />
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-dark-brown">
              {summary.totalOrders}
            </p>
            {typeof summary.todayOrders === 'number' && (
              <p className="mt-1 text-xs text-ink-muted">Hari ini: {summary.todayOrders}</p>
            )}
          </div>

          <div className="rounded-2xl border border-sand-border bg-cream-surface p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Pesanan Menunggu
              </span>
              <Clock className="h-5 w-5 text-amber-700" />
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-dark-brown">
              {summary.pendingOrders}
            </p>
          </div>

          <div className="rounded-2xl border border-sand-border bg-cream-surface p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Pesanan Selesai
              </span>
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            </div>
            <p className="mt-3 font-serif text-3xl font-bold text-dark-brown">
              {summary.completedOrders}
            </p>
          </div>

          <div className="rounded-2xl border border-sand-border bg-cream-surface p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Total Pendapatan
              </span>
              <Wallet className="h-5 w-5 text-terracotta" />
            </div>
            <p className="mt-3 font-serif text-2xl font-bold text-dark-brown">
              {formatRupiah(summary.totalRevenue)}
            </p>
            {typeof summary.todayRevenue === 'number' && (
              <p className="mt-1 text-xs text-ink-muted">
                Hari ini: {formatRupiah(summary.todayRevenue)}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <section className="rounded-2xl border border-sand-border bg-cream-surface p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-dark-brown">Pesanan Terbaru</h2>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta hover:underline"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand-border text-xs uppercase text-ink-muted">
                <th className="py-3 pr-4">No. Pesanan</th>
                <th className="py-3 pr-4">Tanggal</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Pembayaran</th>
                <th className="py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-border/60">
              {(recentOrders?.data ?? []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-ink-muted">
                    Belum ada pesanan masuk.
                  </td>
                </tr>
              ) : (
                (recentOrders?.data ?? []).map((order) => (
                  <tr key={order.id} className="hover:bg-cream-bg/50">
                    <td className="py-3 pr-4 font-semibold text-dark-brown">
                      <Link to={`/admin/orders/${order.id}`} className="hover:text-terracotta">
                        #{order.orderNumber}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-xs text-ink-muted">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="py-3 pr-4">
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="py-3 text-right font-semibold text-dark-brown">
                      {formatRupiah(order.total)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
