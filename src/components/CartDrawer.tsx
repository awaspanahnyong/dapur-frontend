import { Link, useNavigate } from 'react-router-dom';
import { X, Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import {
  useCartQuery,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from '@/hooks/useCart';
import { formatRupiah } from '@/utils/format';
import { FallbackImage } from '@/components/ui/FallbackImage';

export function CartDrawer() {
  const navigate = useNavigate();
  const isCartOpen = useUiStore((s) => s.isCartOpen);
  const closeCart = useUiStore((s) => s.closeCart);
  const user = useAuthStore((s) => s.user);

  const { data: cart, isLoading } = useCartQuery();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart();

  if (!isCartOpen) return null;

  const items = cart?.items ?? [];

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Keranjang Saya">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-dark-brown/50 backdrop-blur-[1px]"
        onClick={closeCart}
      />

      {/* Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-cream-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-sand-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-terracotta" />
            <h2 className="font-serif text-lg font-bold text-dark-brown">Keranjang Saya</h2>
            {cart && cart.totalItems > 0 && (
              <span className="rounded-full bg-cream-bg px-2 py-0.5 text-xs font-semibold text-warm-brown">
                {cart.totalItems} item
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Tutup keranjang"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-cream-bg hover:text-dark-brown"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {!user ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-12 w-12 text-warm-brown/50" />
              <h3 className="mt-4 font-serif text-lg font-semibold text-dark-brown">
                Masuk untuk Melihat Keranjang
              </h3>
              <p className="mt-2 max-w-xs text-sm text-ink-muted">
                Silakan masuk ke akun pelanggan Anda agar pesanan tersimpan dan siap diproses.
              </p>
              <Link
                to="/login"
                onClick={closeCart}
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-terracotta px-5 text-sm font-semibold text-cream-surface hover:bg-terracotta-dark"
              >
                Masuk / Daftar
              </Link>
            </div>
          ) : isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3 rounded-xl border border-sand-border p-3 animate-pulse">
                  <div className="h-16 w-16 rounded-lg bg-sand-border/60" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-2/3 rounded bg-sand-border/60" />
                    <div className="h-3 w-1/3 rounded bg-sand-border/60" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-12 w-12 text-warm-brown/50" />
              <h3 className="mt-4 font-serif text-lg font-semibold text-dark-brown">
                Keranjang Masih Kosong
              </h3>
              <p className="mt-2 max-w-xs text-sm text-ink-muted">
                Jelajahi hidangan khas Makassar dari Dapur Wulany dan tambahkan ke keranjang Anda.
              </p>
              <Link
                to="/menu"
                onClick={closeCart}
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-terracotta px-5 text-sm font-semibold text-cream-surface hover:bg-terracotta-dark"
              >
                Lihat Daftar Menu
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => clearCart.mutate()}
                  disabled={clearCart.isPending}
                  className="text-xs font-medium text-rose-700 hover:underline disabled:opacity-50"
                >
                  Kosongkan Keranjang
                </button>
              </div>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 rounded-xl border border-sand-border bg-cream-bg/60 p-3"
                >
                  <FallbackImage
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="h-20 w-20 shrink-0 rounded-lg object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/menu/${item.productId}`}
                          onClick={closeCart}
                          className="font-serif text-sm font-semibold text-dark-brown hover:text-terracotta"
                        >
                          {item.product.name}
                        </Link>
                        <p className="text-xs text-ink-muted">
                          {formatRupiah(item.product.price)} / porsi
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem.mutate(item.id)}
                        disabled={removeItem.isPending}
                        aria-label={`Hapus ${item.product.name}`}
                        className="rounded p-1 text-ink-muted hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-sand-border bg-cream-surface">
                        <button
                          type="button"
                          onClick={() =>
                            item.quantity > 1
                              ? updateItem.mutate({
                                  cartItemId: item.id,
                                  quantity: item.quantity - 1,
                                })
                              : removeItem.mutate(item.id)
                          }
                          disabled={updateItem.isPending || removeItem.isPending}
                          aria-label="Kurangi jumlah"
                          className="flex h-8 w-8 items-center justify-center text-dark-brown hover:bg-cream-bg disabled:opacity-50"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-xs font-semibold text-dark-brown">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateItem.mutate({
                              cartItemId: item.id,
                              quantity: Math.min(99, item.quantity + 1),
                            })
                          }
                          disabled={
                            updateItem.isPending ||
                            item.quantity >= item.product.stock ||
                            item.quantity >= 99
                          }
                          aria-label="Tambah jumlah"
                          className="flex h-8 w-8 items-center justify-center text-dark-brown hover:bg-cream-bg disabled:opacity-50"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="text-sm font-bold text-dark-brown">
                        {formatRupiah(item.subtotal)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {user && items.length > 0 && cart && (
          <div className="border-t border-sand-border bg-cream-bg/70 px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted">Subtotal</span>
              <span className="text-lg font-bold text-dark-brown">
                {formatRupiah(cart.subtotal)}
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              Ongkos kirim dihitung pada halaman checkout.
            </p>
            <button
              type="button"
              onClick={handleCheckout}
              className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-terracotta px-5 text-sm font-semibold text-cream-surface transition-colors hover:bg-terracotta-dark"
            >
              <span>Lanjut ke Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
