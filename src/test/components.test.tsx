import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ProductCard } from '@/components/ProductCard';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { useAuthStore } from '@/store/authStore';
import type { Product } from '@/types/api';

const sampleProduct: Product = {
  id: 'prod-1',
  categoryId: 'cat-1',
  name: 'Coto Makassar',
  description: 'Sup daging khas Makassar dengan kuah rempah gurih.',
  price: 38000,
  stock: 15,
  isAvailable: true,
  imageUrl: 'https://example.com/coto.jpg',
  category: {
    id: 'cat-1',
    name: 'Makanan Berkuah',
    slug: 'makanan-berkuah',
    isActive: true,
  },
};

function renderWithProviders(ui: React.ReactElement, initialEntries = ['/']) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe('ProductCard', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, isHydrated: true });
  });

  it('renders product name, category, Rupiah price, and availability', () => {
    renderWithProviders(<ProductCard product={sampleProduct} />);
    expect(screen.getByText('Coto Makassar')).toBeInTheDocument();
    expect(screen.getByText('Makanan Berkuah')).toBeInTheDocument();
    expect(screen.getByText(/Rp\s?38\.000/)).toBeInTheDocument();
    expect(screen.getByText(/Tersedia \(15\)/)).toBeInTheDocument();
  });

  it('disables add button when stock is 0', () => {
    renderWithProviders(<ProductCard product={{ ...sampleProduct, stock: 0 }} />);
    const btn = screen.getByRole('button', { name: /Tambah Coto Makassar/i });
    expect(btn).toBeDisabled();
    expect(screen.getByText('Stok Habis')).toBeInTheDocument();
  });
});

describe('ProtectedRoute', () => {
  it('redirects unauthenticated users to /login', () => {
    useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, isHydrated: true });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Halaman Login</div>} />
        <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
          <Route path="/orders" element={<div>Riwayat Pesanan</div>} />
        </Route>
      </Routes>,
      ['/orders']
    );

    expect(screen.getByText('Halaman Login')).toBeInTheDocument();
  });

  it('prevents CUSTOMER from accessing ADMIN routes', () => {
    useAuthStore.setState({
      user: {
        id: 'u1',
        name: 'Andi',
        email: 'andi@example.com',
        phone: '08123456789',
        role: 'CUSTOMER',
        createdAt: '2026-01-01T00:00:00Z',
      },
      accessToken: 'token',
      isHydrated: true,
    });

    renderWithProviders(
      <Routes>
        <Route path="/" element={<div>Beranda Customer</div>} />
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<div>Panel Admin</div>} />
        </Route>
      </Routes>,
      ['/admin']
    );

    expect(screen.getByText('Beranda Customer')).toBeInTheDocument();
  });
});
