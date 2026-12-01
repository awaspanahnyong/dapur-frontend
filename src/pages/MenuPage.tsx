import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, RefreshCw, Utensils, ChevronLeft, ChevronRight } from 'lucide-react';
import { catalogApi } from '@/api/endpoints';
import type { ProductSort } from '@/types/api';
import { ProductCard } from '@/components/ProductCard';
import { MakassarOrnament } from '@/components/ui/MakassarOrnament';

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'price_asc', label: 'Harga Terendah' },
  { value: 'price_desc', label: 'Harga Tertinggi' },
  { value: 'oldest', label: 'Terlama' },
];

export function MenuPage() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [sort, setSort] = useState<ProductSort>('newest');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: catalogApi.listCategories,
    staleTime: 120_000,
  });

  const {
    data: productsResult,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['products', { page, search: debouncedSearch, categoryId: selectedCategoryId, sort }],
    queryFn: () =>
      catalogApi.listProducts({
        page,
        limit: 12,
        search: debouncedSearch || undefined,
        categoryId: selectedCategoryId || undefined,
        sort,
        availableOnly: true,
      }),
  });

  const products = productsResult?.data ?? [];
  const pagination = productsResult?.pagination;

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setPage(1);
  };

  return (
    <div id="katalog" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header */}
      <div className="text-center">
        <MakassarOrnament className="mb-3" />
        <h1 className="font-serif text-3xl font-bold text-dark-brown sm:text-4xl">
          Daftar Menu Dapur Wulany
        </h1>
        <p className="mx-auto mt-2.5 max-w-2xl text-sm text-ink-muted sm:text-base">
          Pilih hidangan khas Makassar favorit Anda, mulai dari menu berkuah hangat, bakaran,
          hingga sajian penutup tradisional.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="mt-8 rounded-2xl border border-sand-border bg-cream-surface p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari menu, misalnya Coto Makassar atau Es Pisang Ijo..."
              aria-label="Cari menu"
              className="h-11 w-full rounded-xl border border-sand-border bg-cream-bg pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-terracotta focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs font-medium text-ink-muted">
              Urutkan:
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as ProductSort);
                setPage(1);
              }}
              className="h-11 rounded-xl border border-sand-border bg-cream-bg px-3 text-sm text-ink focus:border-terracotta focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleCategoryChange('')}
            className={`min-h-9 rounded-full border px-4 text-xs font-semibold transition-colors sm:text-sm ${
              selectedCategoryId === ''
                ? 'border-terracotta bg-terracotta text-cream-surface'
                : 'border-sand-border bg-cream-bg text-ink hover:border-warm-brown/50'
            }`}
          >
            Semua Kategori
          </button>
          {categories
            .filter((c) => c.isActive)
            .map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`min-h-9 rounded-full border px-4 text-xs font-semibold transition-colors sm:text-sm ${
                  selectedCategoryId === cat.id
                    ? 'border-terracotta bg-terracotta text-cream-surface'
                    : 'border-sand-border bg-cream-bg text-ink hover:border-warm-brown/50'
                }`}
              >
                {cat.name}
              </button>
            ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="mt-8">
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-2xl border border-sand-border bg-cream-surface p-4 animate-pulse"
              >
                <div className="aspect-[4/3] rounded-xl bg-sand-border/60" />
                <div className="mt-4 h-5 w-2/3 rounded bg-sand-border/60" />
                <div className="mt-2 h-4 w-full rounded bg-sand-border/60" />
                <div className="mt-5 h-10 w-full rounded-xl bg-sand-border/60" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-sand-border bg-cream-surface p-10 text-center">
            <p className="font-serif text-lg font-semibold text-dark-brown">
              Gagal Memuat Daftar Menu
            </p>
            <p className="mt-1.5 text-sm text-ink-muted">
              Terjadi kendala saat mengambil data menu dari server.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-terracotta px-5 text-sm font-semibold text-cream-surface hover:bg-terracotta-dark"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Coba Lagi</span>
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-sand-border bg-cream-surface p-12 text-center">
            <Utensils className="mx-auto h-10 w-10 text-warm-brown/60" />
            <h2 className="mt-3 font-serif text-lg font-semibold text-dark-brown">
              Menu Tidak Ditemukan
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              Tidak ada menu yang cocok dengan pencarian atau kategori yang dipilih.
            </p>
            {(searchInput || selectedCategoryId) && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                  setSelectedCategoryId('');
                  setPage(1);
                }}
                className="mt-4 inline-flex min-h-10 items-center rounded-xl border border-sand-border bg-cream-bg px-4 text-sm font-semibold text-dark-brown hover:border-terracotta/50"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-sand-border bg-cream-surface px-3.5 text-sm font-medium text-dark-brown hover:bg-cream-bg disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Sebelumnya</span>
                </button>
                <span className="text-sm font-medium text-ink-muted">
                  Halaman {pagination.page} dari {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-sand-border bg-cream-surface px-3.5 text-sm font-medium text-dark-brown hover:bg-cream-bg disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
