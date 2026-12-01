import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  MapPin,
  Plus,
  QrCode,
  Banknote,
  Loader2,
  ShoppingBag,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { addressApi, checkoutApi } from '@/api/endpoints';
import { CART_QUERY_KEY, useCartQuery } from '@/hooks/useCart';
import type { PaymentMethod } from '@/types/api';
import { extractApiErrorMessage, formatRupiah } from '@/utils/format';
import { useUiStore } from '@/store/uiStore';
import { FallbackImage } from '@/components/ui/FallbackImage';

const newAddressSchema = z.object({
  label: z.string().optional(),
  recipientName: z.string().min(2, 'Nama penerima wajib diisi'),
  phone: z.string().min(8, 'Nomor telepon minimal 8 digit'),
  addressLine: z.string().min(5, 'Alamat lengkap wajib diisi'),
  district: z.string().optional(),
  city: z.string().min(2, 'Kota wajib diisi'),
  postalCode: z.string().optional(),
  notes: z.string().optional(),
});

type NewAddressValues = z.infer<typeof newAddressSchema>;

export function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [customerNote, setCustomerNote] = useState('');
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);

  const { data: cart, isLoading: loadingCart } = useCartQuery();
  const { data: addresses = [], isLoading: loadingAddresses } = useQuery({
    queryKey: ['addresses'],
    queryFn: addressApi.list,
  });

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const def = addresses.find((a) => a.isDefault) ?? addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);

  const hasCartItems = (cart?.items?.length ?? 0) > 0;

  const {
    data: summary,
    isLoading: loadingSummary,
    isError: summaryError,
  } = useQuery({
    queryKey: ['checkout-summary', selectedAddressId],
    queryFn: () => checkoutApi.getSummary(selectedAddressId),
    enabled: Boolean(selectedAddressId) && hasCartItems,
  });

  const addressForm = useForm<NewAddressValues>({
    resolver: zodResolver(newAddressSchema),
  });

  const createAddress = useMutation({
    mutationFn: (vals: NewAddressValues) =>
      addressApi.create({ ...vals, isDefault: addresses.length === 0 }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setSelectedAddressId(created.id);
      setShowNewAddressForm(false);
      addressForm.reset();
      addToast('Alamat pengantaran ditambahkan.', 'success');
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal menyimpan alamat.'), 'error');
    },
  });

  const placeOrder = useMutation({
    mutationFn: checkoutApi.createOrder,
    onSuccess: (res) => {
      queryClient.setQueryData(CART_QUERY_KEY, { items: [], totalItems: 0, subtotal: 0 });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      addToast('Pesanan berhasil dibuat.', 'success');
      navigate(`/payment/${res.data.order.id}`, {
        state: { order: res.data.order, payment: res.data.payment },
      });
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal membuat pesanan. Silakan coba lagi.'), 'error');
    },
  });

  const handlePlaceOrder = () => {
    if (!selectedAddressId) {
      addToast('Pilih atau tambahkan alamat pengiriman terlebih dahulu.', 'error');
      return;
    }
    placeOrder.mutate({
      addressId: selectedAddressId,
      paymentMethod,
      customerNote: customerNote.trim() || undefined,
    });
  };

  if (loadingCart) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-2xl bg-sand-border/50" />
      </div>
    );
  }

  if (!hasCartItems) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <ShoppingBag className="mx-auto h-12 w-12 text-warm-brown/60" />
        <h1 className="mt-4 font-serif text-2xl font-bold text-dark-brown">
          Keranjang Anda Masih Kosong
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Tambahkan menu khas Makassar ke keranjang sebelum melanjutkan ke checkout.
        </p>
        <Link
          to="/menu"
          className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-terracotta px-6 text-sm font-semibold text-cream-surface hover:bg-terracotta-dark"
        >
          Lihat Daftar Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="font-serif text-2xl font-bold text-dark-brown sm:text-3xl">Checkout</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Periksa alamat pengiriman, rincian pesanan, dan pilih metode pembayaran.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-7">
          {/* Delivery Address */}
          <section className="rounded-2xl border border-sand-border bg-cream-surface p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-terracotta" />
                <h2 className="font-serif text-lg font-bold text-dark-brown">
                  Alamat Pengiriman
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNewAddressForm((v) => !v)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-sand-border bg-cream-bg px-3 text-xs font-semibold text-dark-brown hover:border-terracotta"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{showNewAddressForm ? 'Batal' : 'Alamat Baru'}</span>
              </button>
            </div>

            {showNewAddressForm && (
              <form
                onSubmit={addressForm.handleSubmit((vals) => createAddress.mutate(vals))}
                className="mt-4 space-y-3 rounded-xl border border-sand-border bg-cream-bg p-4"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-dark-brown">
                      Label (Rumah/Kantor)
                    </label>
                    <input
                      type="text"
                      {...addressForm.register('label')}
                      className="mt-1 h-10 w-full rounded-lg border border-sand-border bg-cream-surface px-3 text-sm focus:border-terracotta focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-dark-brown">
                      Nama Penerima *
                    </label>
                    <input
                      type="text"
                      {...addressForm.register('recipientName')}
                      className="mt-1 h-10 w-full rounded-lg border border-sand-border bg-cream-surface px-3 text-sm focus:border-terracotta focus:outline-none"
                    />
                    {addressForm.formState.errors.recipientName && (
                      <p className="mt-1 text-xs text-rose-700">
                        {addressForm.formState.errors.recipientName.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-dark-brown">
                      Nomor Telepon *
                    </label>
                    <input
                      type="tel"
                      {...addressForm.register('phone')}
                      className="mt-1 h-10 w-full rounded-lg border border-sand-border bg-cream-surface px-3 text-sm focus:border-terracotta focus:outline-none"
                    />
                    {addressForm.formState.errors.phone && (
                      <p className="mt-1 text-xs text-rose-700">
                        {addressForm.formState.errors.phone.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-dark-brown">Kota *</label>
                    <input
                      type="text"
                      placeholder="Makassar"
                      {...addressForm.register('city')}
                      className="mt-1 h-10 w-full rounded-lg border border-sand-border bg-cream-surface px-3 text-sm focus:border-terracotta focus:outline-none"
                    />
                    {addressForm.formState.errors.city && (
                      <p className="mt-1 text-xs text-rose-700">
                        {addressForm.formState.errors.city.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-dark-brown">
                    Alamat Lengkap *
                  </label>
                  <textarea
                    rows={2}
                    {...addressForm.register('addressLine')}
                    className="mt-1 w-full rounded-lg border border-sand-border bg-cream-surface p-2.5 text-sm focus:border-terracotta focus:outline-none"
                  />
                  {addressForm.formState.errors.addressLine && (
                    <p className="mt-1 text-xs text-rose-700">
                      {addressForm.formState.errors.addressLine.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={createAddress.isPending}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-terracotta px-4 text-xs font-semibold text-cream-surface hover:bg-terracotta-dark disabled:opacity-60"
                >
                  {createAddress.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Simpan & Gunakan Alamat</span>
                </button>
              </form>
            )}

            <div className="mt-4 space-y-2.5">
              {loadingAddresses ? (
                <div className="h-20 animate-pulse rounded-xl bg-sand-border/50" />
              ) : addresses.length === 0 ? (
                <p className="rounded-xl border border-dashed border-sand-border p-4 text-sm text-ink-muted">
                  Belum ada alamat pengiriman. Silakan tambah alamat baru di atas.
                </p>
              ) : (
                addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                      selectedAddressId === addr.id
                        ? 'border-terracotta bg-terracotta/5'
                        : 'border-sand-border bg-cream-bg/50 hover:border-warm-brown/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="addressId"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1 accent-terracotta"
                    />
                    <div className="text-sm">
                      <p className="font-semibold text-dark-brown">
                        {addr.label || 'Alamat'}{' '}
                        {addr.isDefault && (
                          <span className="ml-1 text-xs font-medium text-terracotta">(Utama)</span>
                        )}
                      </p>
                      <p className="text-ink">
                        {addr.recipientName} • {addr.phone}
                      </p>
                      <p className="text-ink-muted">
                        {addr.addressLine}
                        {addr.district ? `, ${addr.district}` : ''}, {addr.city}
                      </p>
                    </div>
                  </label>
                ))
              )}
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-sand-border bg-cream-surface p-5 shadow-sm sm:p-6">
            <h2 className="font-serif text-lg font-bold text-dark-brown">Metode Pembayaran</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  paymentMethod === 'QRIS'
                    ? 'border-terracotta bg-terracotta/5'
                    : 'border-sand-border bg-cream-bg/50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'QRIS'}
                  onChange={() => setPaymentMethod('QRIS')}
                  className="mt-1 accent-terracotta"
                />
                <div>
                  <div className="flex items-center gap-2 font-semibold text-dark-brown">
                    <QrCode className="h-4 w-4 text-terracotta" />
                    <span>QRIS (Simulasi)</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    Menampilkan QR simulasi untuk konfirmasi pembayaran instan.
                  </p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  paymentMethod === 'CASH'
                    ? 'border-terracotta bg-terracotta/5'
                    : 'border-sand-border bg-cream-bg/50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'CASH'}
                  onChange={() => setPaymentMethod('CASH')}
                  className="mt-1 accent-terracotta"
                />
                <div>
                  <div className="flex items-center gap-2 font-semibold text-dark-brown">
                    <Banknote className="h-4 w-4 text-terracotta" />
                    <span>CASH / COD</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    Bayar tunai langsung kepada kurir saat pesanan diterima.
                  </p>
                </div>
              </label>
            </div>

            <div className="mt-5">
              <label htmlFor="customerNote" className="block text-sm font-medium text-dark-brown">
                Catatan Pesanan (opsional)
              </label>
              <textarea
                id="customerNote"
                rows={2}
                maxLength={500}
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Contoh: Sambal dipisah, tidak terlalu pedas"
                className="mt-1.5 w-full rounded-xl border border-sand-border bg-cream-bg p-3 text-sm text-ink focus:border-terracotta focus:outline-none"
              />
            </div>
          </section>
        </div>

        {/* Right column: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-sand-border bg-cream-surface p-5 shadow-sm sm:p-6">
            <h2 className="font-serif text-lg font-bold text-dark-brown">Ringkasan Pesanan</h2>

            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {(summary?.items ?? cart?.items ?? []).map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-sm">
                  <FallbackImage
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="h-12 w-12 shrink-0 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-dark-brown">{item.product.name}</p>
                    <p className="text-xs text-ink-muted">
                      {item.quantity} x {formatRupiah(item.product.price)}
                    </p>
                  </div>
                  <p className="font-semibold text-dark-brown">{formatRupiah(item.subtotal)}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2.5 border-t border-sand-border pt-4 text-sm">
              {loadingSummary && selectedAddressId ? (
                <div className="flex items-center gap-2 text-ink-muted">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Menghitung rincian biaya dari server...</span>
                </div>
              ) : summaryError ? (
                <div className="flex items-center gap-2 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-800">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>Gagal menghitung ongkos kirim dari server.</span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between text-ink-muted">
                    <span>Subtotal</span>
                    <span>{formatRupiah(summary?.subtotal ?? cart?.subtotal ?? 0)}</span>
                  </div>
                  <div className="flex justify-between text-ink-muted">
                    <span>Biaya Pengiriman</span>
                    <span>
                      {summary ? formatRupiah(summary.deliveryFee) : 'Pilih alamat terlebih dahulu'}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-sand-border pt-3 text-base font-bold text-dark-brown">
                    <span>Total Pembayaran</span>
                    <span className="text-terracotta">
                      {summary ? formatRupiah(summary.total) : '-'}
                    </span>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              disabled={!selectedAddressId || !summary || placeOrder.isPending}
              onClick={handlePlaceOrder}
              className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-terracotta px-5 text-sm font-semibold text-cream-surface transition-colors hover:bg-terracotta-dark disabled:cursor-not-allowed disabled:bg-sand-border disabled:text-ink-muted"
            >
              {placeOrder.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
              <span>{placeOrder.isPending ? 'Membuat Pesanan...' : 'Buat Pesanan'}</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
