import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Minus, Plus, ShoppingBag, RefreshCw, Loader2 } from 'lucide-react';
import { catalogApi } from '@/api/endpoints';
import { formatRupiah } from '@/utils/format';
import { FallbackImage } from '@/components/ui/FallbackImage';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useAddToCart } from '@/hooks/useCart';

export function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const addToast = useUiStore((s) => s.addToast);
  const openCart = useUiStore((s) => s.openCart);
  const addToCart = useAddToCart();

  const [quantity, setQuantity] = useState(1);

  const {
    data: product,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => catalogApi.getProduct(productId!),
    enabled: Boolean(productId),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 animate-pulse">
          <div className="aspect-[4/3] rounded-2xl bg-sand-border/60" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 rounded bg-sand-border/60" />
            <div className="h-6 w-1/3 rounded bg-sand-border/60" />
            <div className="h-24 w-full rounded bg-sand-border/60" />
            <div className="h-12 w-full rounded-xl bg-sand-border/60" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-serif text-2xl font-bold text-dark-brown">Menu Tidak Ditemukan</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Menu yang Anda cari tidak tersedia atau gagal dimuat.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-sand-border bg-cream-surface px-4 text-sm font-semibold text-dark-brown"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Coba Lagi</span>
          </button>
          <Link
            to="/menu"
            className="inline-flex min-h-10 items-center rounded-xl bg-terracotta px-5 text-sm font-semibold text-cream-surface"
          >
            Kembali ke Daftar Menu
          </Link>
        </div>
      </div>
    );
  }

  const isAvailable = product.isAvailable && product.stock > 0;
  const maxQty = Math.min(99, Math.max(1, product.stock));

  const handleAddToCart = () => {
    if (!user) {
      addToast('Silakan masuk terlebih dahulu untuk memesan menu.', 'info');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (user.role !== 'CUSTOMER') {
      addToast('Akun admin tidak dapat membuat pesanan pelanggan.', 'error');
      return;
    }
    addToCart.mutate(
      { productId: product.id, quantity },
      {
        onSuccess: () => {
          openCart();
        },
      }
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Link
        to="/menu"
        className="inline-flex items-center gap-2 text-sm font-medium text-warm-brown hover:text-terracotta"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Daftar Menu</span>
      </Link>

      <div className="mt-6 grid gap-8 rounded-3xl border border-sand-border bg-cream-surface p-5 shadow-sm sm:p-8 md:grid-cols-2 md:gap-10">
        <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-cream-bg">
          <FallbackImage
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between">
          <div>
            {product.category?.name && (
              <span className="inline-block rounded-full border border-sand-border bg-cream-bg px-3 py-1 text-xs font-semibold text-warm-brown">
                {product.category.name}
              </span>
            )}
            <h1 className="mt-3 font-serif text-2xl font-bold text-dark-brown sm:text-3xl">
              {product.name}
            </h1>
            <p className="mt-3 text-2xl font-bold text-terracotta">
              {formatRupiah(product.price)}
            </p>

            <div className="mt-3">
              {isAvailable ? (
                <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
                  Tersedia • Stok {product.stock} porsi
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-900">
                  Stok Habis
                </span>
              )}
            </div>

            <div className="mt-5 border-t border-sand-border pt-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Deskripsi Hidangan
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink sm:text-base">
                {product.description ||
                  'Hidangan khas Makassar dari Dapur Wulany yang diolah dengan bahan pilihan dan bumbu rempah otentik.'}
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-4 border-t border-sand-border pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-dark-brown">Jumlah Pesanan</span>
              <div className="inline-flex items-center rounded-xl border border-sand-border bg-cream-bg">
                <button
                  type="button"
                  disabled={!isAvailable || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="flex h-10 w-10 items-center justify-center text-dark-brown hover:bg-cream-surface disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-12 text-center text-sm font-bold text-dark-brown">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={!isAvailable || quantity >= maxQty}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  aria-label="Tambah jumlah"
                  className="flex h-10 w-10 items-center justify-center text-dark-brown hover:bg-cream-surface disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={!isAvailable || addToCart.isPending}
              onClick={handleAddToCart}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-terracotta px-6 text-sm font-semibold text-cream-surface transition-colors hover:bg-terracotta-dark disabled:cursor-not-allowed disabled:bg-sand-border disabled:text-ink-muted sm:text-base"
            >
              {addToCart.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <ShoppingBag className="h-5 w-5" />
              )}
              <span>{isAvailable ? 'Tambah ke Keranjang' : 'Menu Tidak Tersedia'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
