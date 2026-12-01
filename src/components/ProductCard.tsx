import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Plus, Loader2 } from 'lucide-react';
import type { Product } from '@/types/api';
import { formatRupiah } from '@/utils/format';
import { FallbackImage } from '@/components/ui/FallbackImage';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useAddToCart } from '@/hooks/useCart';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const addToast = useUiStore((s) => s.addToast);
  const addToCart = useAddToCart();

  const isAvailable = product.isAvailable && product.stock > 0;

  const handleAdd = () => {
    if (!user) {
      addToast('Silakan masuk terlebih dahulu untuk memesan menu.', 'info');
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }
    if (user.role !== 'CUSTOMER') {
      addToast('Akun admin tidak dapat membuat pesanan pelanggan.', 'error');
      return;
    }
    addToCart.mutate({ productId: product.id, quantity: 1 });
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-sand-border bg-cream-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        to={`/menu/${product.id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-cream-bg"
      >
        <FallbackImage
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.category?.name && (
          <span className="absolute left-3 top-3 rounded-full border border-sand-border/80 bg-cream-surface/95 px-2.5 py-1 text-xs font-medium text-warm-brown backdrop-blur-sm">
            {product.category.name}
          </span>
        )}
        {!isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-dark-brown/55 backdrop-blur-[1px]">
            <span className="rounded-full bg-cream-surface px-3 py-1 text-xs font-semibold text-dark-brown">
              Stok Habis
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex-1">
          <Link to={`/menu/${product.id}`} className="block">
            <h3 className="font-serif text-lg font-semibold text-dark-brown transition-colors group-hover:text-terracotta">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">
            {product.description || 'Hidangan khas Makassar dengan bumbu rempah pilihan.'}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-sand-border/70 pt-3.5">
          <div>
            <p className="text-base font-bold text-dark-brown sm:text-lg">
              {formatRupiah(product.price)}
            </p>
            <p className="text-xs text-ink-muted">
              {isAvailable ? `Tersedia (${product.stock})` : 'Tidak tersedia'}
            </p>
          </div>

          <button
            type="button"
            disabled={!isAvailable || addToCart.isPending}
            onClick={handleAdd}
            aria-label={`Tambah ${product.name} ke keranjang`}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-terracotta px-3.5 py-2 text-xs font-semibold text-cream-surface transition-colors hover:bg-terracotta-dark disabled:cursor-not-allowed disabled:bg-sand-border disabled:text-ink-muted sm:text-sm"
          >
            {addToCart.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>Tambah</span>
          </button>
        </div>
      </div>
    </article>
  );
}
