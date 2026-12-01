import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Menu,
  X,
  User as UserIcon,
  LogOut,
  ClipboardList,
  LayoutDashboard,
  ChevronDown,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { BRAND_CONFIG } from '@/config/brand';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useCartQuery } from '@/hooks/useCart';
import { authApi } from '@/api/endpoints';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const openCart = useUiStore((s) => s.openCart);
  const addToast = useUiStore((s) => s.addToast);
  const { data: cart } = useCartQuery();

  const cartCount = cart?.totalItems ?? 0;

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Tetap bersihkan sesi lokal jika token sudah kedaluwarsa.
    } finally {
      clearAuth();
      queryClient.clear();
      setProfileMenuOpen(false);
      setMobileOpen(false);
      addToast('Anda telah keluar dari akun.', 'info');
      navigate('/');
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-terracotta font-semibold' : 'text-ink hover:text-terracotta'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-sand-border bg-cream-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 focus:outline-none"
        >
          <img
            src={BRAND_CONFIG.logoPath}
            alt="Logo Dapur Wulany"
            className="h-10 w-auto object-contain sm:h-12"
          />
          <div className="leading-tight">
            <span className="block font-serif text-lg font-bold tracking-tight text-dark-brown sm:text-xl">
              {BRAND_CONFIG.name}
            </span>
            <span className="hidden text-[11px] font-medium tracking-wide text-warm-brown sm:block">
              Kuliner Khas Makassar
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Beranda
          </NavLink>
          <NavLink to="/menu" className={navLinkClass}>
            Daftar Menu
          </NavLink>
          <a
            href="/#tentang-kami"
            className="text-sm font-medium text-ink transition-colors hover:text-terracotta"
          >
            Tentang Kami
          </a>
          <a
            href="/#kontak"
            className="text-sm font-medium text-ink transition-colors hover:text-terracotta"
          >
            Kontak
          </a>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user?.role !== 'ADMIN' && (
            <button
              type="button"
              onClick={openCart}
              aria-label="Buka keranjang belanja"
              className="relative inline-flex h-10 items-center gap-2 rounded-xl border border-sand-border bg-cream-bg px-3 text-sm font-medium text-dark-brown transition-colors hover:border-terracotta/50 hover:bg-cream-surface"
            >
              <ShoppingBag className="h-4 w-4 text-terracotta" />
              <span className="hidden sm:inline">Keranjang</span>
              {cartCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-terracotta px-1.5 text-xs font-bold text-cream-surface">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Desktop Auth */}
          <div className="hidden md:block">
            {!user ? (
              <Link
                to="/login"
                className="inline-flex h-10 items-center rounded-xl bg-dark-brown px-4 text-sm font-semibold text-cream-surface transition-colors hover:bg-warm-brown"
              >
                Masuk / Daftar
              </Link>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-sand-border bg-cream-bg px-3 text-sm font-medium text-dark-brown transition-colors hover:border-terracotta/50"
                >
                  <UserIcon className="h-4 w-4 text-warm-brown" />
                  <span className="max-w-[120px] truncate">{user.name}</span>
                  <ChevronDown className="h-4 w-4 text-ink-muted" />
                </button>

                {profileMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setProfileMenuOpen(false)}
                    />
                    <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-sand-border bg-cream-surface p-1.5 shadow-lg">
                      <div className="border-b border-sand-border/70 px-3 py-2">
                        <p className="truncate text-sm font-semibold text-dark-brown">{user.name}</p>
                        <p className="truncate text-xs text-ink-muted">{user.email}</p>
                      </div>
                      {user.role === 'ADMIN' ? (
                        <Link
                          to="/admin"
                          onClick={() => setProfileMenuOpen(false)}
                          className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-cream-bg"
                        >
                          <LayoutDashboard className="h-4 w-4 text-terracotta" />
                          <span>Dashboard Admin</span>
                        </Link>
                      ) : (
                        <>
                          <Link
                            to="/orders"
                            onClick={() => setProfileMenuOpen(false)}
                            className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-cream-bg"
                          >
                            <ClipboardList className="h-4 w-4 text-terracotta" />
                            <span>Pesanan Saya</span>
                          </Link>
                          <Link
                            to="/profile"
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-cream-bg"
                          >
                            <UserIcon className="h-4 w-4 text-warm-brown" />
                            <span>Profil & Alamat</span>
                          </Link>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-rose-700 hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Keluar</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-border bg-cream-bg text-dark-brown md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-sand-border bg-cream-surface px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navigasi mobile">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-cream-bg"
            >
              Beranda
            </NavLink>
            <NavLink
              to="/menu"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-cream-bg"
            >
              Daftar Menu
            </NavLink>
            <a
              href="/#tentang-kami"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-cream-bg"
            >
              Tentang Kami
            </a>
            <a
              href="/#kontak"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-cream-bg"
            >
              Kontak
            </a>
          </nav>

          <div className="mt-3 border-t border-sand-border pt-3">
            {!user ? (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 w-full items-center justify-center rounded-xl bg-dark-brown px-4 text-sm font-semibold text-cream-surface"
              >
                Masuk / Daftar
              </Link>
            ) : (
              <div className="flex flex-col gap-1">
                <div className="px-3 py-1.5">
                  <p className="text-sm font-semibold text-dark-brown">{user.name}</p>
                  <p className="text-xs text-ink-muted">{user.email}</p>
                </div>
                {user.role === 'ADMIN' ? (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-dark-brown hover:bg-cream-bg"
                  >
                    <LayoutDashboard className="h-4 w-4 text-terracotta" />
                    <span>Dashboard Admin</span>
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/orders"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-dark-brown hover:bg-cream-bg"
                    >
                      <ClipboardList className="h-4 w-4 text-terracotta" />
                      <span>Pesanan Saya</span>
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-dark-brown hover:bg-cream-bg"
                    >
                      <UserIcon className="h-4 w-4 text-warm-brown" />
                      <span>Profil & Alamat</span>
                    </Link>
                  </>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-700 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Keluar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
