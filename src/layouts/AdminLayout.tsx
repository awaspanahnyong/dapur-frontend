import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderTree,
  UtensilsCrossed,
  ClipboardList,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { BRAND_CONFIG } from '@/config/brand';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { authApi } from '@/api/endpoints';
import { ToastContainer } from '@/components/ui/ToastContainer';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/admin/categories', label: 'Manajemen Kategori', icon: FolderTree, end: false },
  { to: '/admin/products', label: 'Manajemen Produk', icon: UtensilsCrossed, end: false },
  { to: '/admin/orders', label: 'Manajemen Pesanan', icon: ClipboardList, end: false },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const addToast = useUiStore((s) => s.addToast);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Abaikan jika token sudah tidak berlaku.
    } finally {
      clearAuth();
      queryClient.clear();
      addToast('Berhasil keluar dari panel admin.', 'info');
      navigate('/login');
    }
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-terracotta text-cream-surface'
        : 'text-cream-bg/80 hover:bg-cream-bg/10 hover:text-cream-surface'
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-dark-brown p-4 text-cream-bg">
      <div>
        <div className="flex items-center gap-3 border-b border-cream-bg/15 pb-4">
          <div className="rounded-xl bg-cream-surface p-1.5">
            <img
              src={BRAND_CONFIG.logoPath}
              alt="Logo Dapur Wulany"
              className="h-9 w-auto object-contain"
            />
          </div>
          <div>
            <p className="font-serif text-base font-bold text-cream-surface">
              {BRAND_CONFIG.name}
            </p>
            <p className="text-[11px] text-cream-bg/70">Panel Admin</p>
          </div>
        </div>

        <nav className="mt-5 space-y-1.5" aria-label="Navigasi admin">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={navClass}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-cream-bg/15 pt-4">
        <div className="px-2">
          <p className="truncate text-xs font-semibold text-cream-surface">{user?.name}</p>
          <p className="truncate text-[11px] text-cream-bg/65">{user?.email}</p>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-cream-bg/80 hover:bg-cream-bg/10 hover:text-cream-surface"
        >
          <ExternalLink className="h-4 w-4" />
          <span>Lihat Website Customer</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-300 hover:bg-rose-500/15"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream-bg text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-dark-brown/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-64">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-sand-border bg-cream-surface px-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <img
              src={BRAND_CONFIG.logoPath}
              alt="Logo Dapur Wulany"
              className="h-8 w-auto object-contain"
            />
            <span className="font-serif text-base font-bold text-dark-brown">
              Admin {BRAND_CONFIG.name}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle menu admin"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-border bg-cream-bg text-dark-brown"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
