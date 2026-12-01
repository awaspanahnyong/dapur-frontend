import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Loader2, X, Search } from 'lucide-react';
import { adminApi } from '@/api/endpoints';
import type { Product } from '@/types/api';
import { extractApiErrorMessage, formatRupiah } from '@/utils/format';
import { useUiStore } from '@/store/uiStore';
import { FallbackImage } from '@/components/ui/FallbackImage';

const productSchema = z.object({
  categoryId: z.string().min(1, 'Kategori wajib dipilih'),
  name: z.string().min(2, 'Nama produk minimal 2 karakter'),
  description: z.string().optional(),
  price: z.coerce.number().int('Harga harus bilangan bulat').min(0, 'Harga tidak boleh negatif'),
  stock: z.coerce.number().int('Stok harus bilangan bulat').min(0, 'Stok tidak boleh negatif'),
  imageUrl: z.string().url('URL gambar tidak valid').or(z.literal('')).optional(),
  isAvailable: z.boolean(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export function AdminProductsPage() {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: adminApi.listCategories,
  });

  const { data: productsResult, isLoading } = useQuery({
    queryKey: ['admin-products', { page, search }],
    queryFn: () =>
      adminApi.listProducts({
        page,
        limit: 10,
        search: search.trim() || undefined,
      }),
  });

  const products = productsResult?.data ?? [];
  const pagination = productsResult?.pagination;

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      categoryId: '',
      name: '',
      description: '',
      price: 0,
      stock: 0,
      imageUrl: '',
      isAvailable: true,
    },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      categoryId: categories[0]?.id ?? '',
      name: '',
      description: '',
      price: 25000,
      stock: 20,
      imageUrl: '',
      isAvailable: true,
    });
    setModalOpen(true);
  };

  const openEdit = (prod: Product) => {
    setEditing(prod);
    form.reset({
      categoryId: prod.categoryId,
      name: prod.name,
      description: prod.description ?? '',
      price: prod.price,
      stock: prod.stock,
      imageUrl: prod.imageUrl ?? '',
      isAvailable: prod.isAvailable,
    });
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (values: ProductFormValues) => {
      const payload = {
        categoryId: values.categoryId,
        name: values.name,
        description: values.description || undefined,
        price: values.price,
        stock: values.stock,
        imageUrl: values.imageUrl || undefined,
        isAvailable: values.isAvailable,
      };
      return editing
        ? adminApi.updateProduct(editing.id, payload)
        : adminApi.createProduct(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['featured-products'] });
      setModalOpen(false);
      addToast(
        editing ? 'Produk berhasil diperbarui.' : 'Produk baru berhasil ditambahkan.',
        'success'
      );
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal menyimpan produk.'), 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      addToast('Produk berhasil dihapus atau dinonaktifkan.', 'info');
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal menghapus produk.'), 'error');
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-dark-brown">Manajemen Produk</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Kelola menu makanan & minuman, harga, stok, dan URL gambar.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-terracotta px-4 text-sm font-semibold text-cream-surface hover:bg-terracotta-dark"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Produk</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Cari nama produk..."
          className="h-11 w-full rounded-xl border border-sand-border bg-cream-surface pl-10 pr-4 text-sm focus:border-terracotta focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-sand-border bg-cream-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand-border bg-cream-bg/70 text-xs uppercase text-ink-muted">
                <th className="px-4 py-3.5">Menu</th>
                <th className="px-4 py-3.5">Kategori</th>
                <th className="px-4 py-3.5">Harga</th>
                <th className="px-4 py-3.5">Stok</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-border/60">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-ink-muted">
                    Memuat produk...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-ink-muted">
                    Belum ada produk.
                  </td>
                </tr>
              ) : (
                products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-cream-bg/40">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <FallbackImage
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="h-11 w-11 shrink-0 rounded-lg object-cover"
                        />
                        <span className="font-semibold text-dark-brown">{prod.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-ink-muted">
                      {prod.category?.name || '-'}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-dark-brown">
                      {formatRupiah(prod.price)}
                    </td>
                    <td className="px-4 py-3.5 text-ink">{prod.stock}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          prod.isAvailable
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-stone-200 text-stone-700'
                        }`}
                      >
                        {prod.isAvailable ? 'Tersedia' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(prod)}
                          aria-label={`Edit ${prod.name}`}
                          className="rounded-lg p-2 text-warm-brown hover:bg-cream-bg"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={deleteMutation.isPending}
                          onClick={() => {
                            if (window.confirm(`Hapus atau nonaktifkan "${prod.name}"?`)) {
                              deleteMutation.mutate(prod.id);
                            }
                          }}
                          aria-label={`Hapus ${prod.name}`}
                          className="rounded-lg p-2 text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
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

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-dark-brown/50" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-sand-border bg-cream-surface p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-sand-border pb-3">
              <h2 className="font-serif text-lg font-bold text-dark-brown">
                {editing ? 'Edit Produk' : 'Tambah Produk'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-ink-muted hover:bg-cream-bg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={form.handleSubmit((vals) => saveMutation.mutate(vals))}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-dark-brown">Kategori *</label>
                <select
                  {...form.register('categoryId')}
                  className="mt-1 h-11 w-full rounded-xl border border-sand-border bg-cream-bg px-3 text-sm focus:border-terracotta focus:outline-none"
                >
                  <option value="">Pilih kategori</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {form.formState.errors.categoryId && (
                  <p className="mt-1 text-xs text-rose-700">
                    {form.formState.errors.categoryId.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-brown">Nama Produk *</label>
                <input
                  type="text"
                  {...form.register('name')}
                  className="mt-1 h-11 w-full rounded-xl border border-sand-border bg-cream-bg px-3 text-sm focus:border-terracotta focus:outline-none"
                />
                {form.formState.errors.name && (
                  <p className="mt-1 text-xs text-rose-700">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-dark-brown">
                    Harga (Rp) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    {...form.register('price')}
                    className="mt-1 h-11 w-full rounded-xl border border-sand-border bg-cream-bg px-3 text-sm focus:border-terracotta focus:outline-none"
                  />
                  {form.formState.errors.price && (
                    <p className="mt-1 text-xs text-rose-700">
                      {form.formState.errors.price.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-brown">Stok *</label>
                  <input
                    type="number"
                    min={0}
                    {...form.register('stock')}
                    className="mt-1 h-11 w-full rounded-xl border border-sand-border bg-cream-bg px-3 text-sm focus:border-terracotta focus:outline-none"
                  />
                  {form.formState.errors.stock && (
                    <p className="mt-1 text-xs text-rose-700">
                      {form.formState.errors.stock.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-brown">URL Foto</label>
                <input
                  type="url"
                  placeholder="https://..."
                  {...form.register('imageUrl')}
                  className="mt-1 h-11 w-full rounded-xl border border-sand-border bg-cream-bg px-3 text-sm focus:border-terracotta focus:outline-none"
                />
                {form.formState.errors.imageUrl && (
                  <p className="mt-1 text-xs text-rose-700">
                    {form.formState.errors.imageUrl.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-brown">Deskripsi</label>
                <textarea
                  rows={3}
                  {...form.register('description')}
                  className="mt-1 w-full rounded-xl border border-sand-border bg-cream-bg p-3 text-sm focus:border-terracotta focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-sm font-medium text-dark-brown">
                <input type="checkbox" {...form.register('isAvailable')} />
                <span>Tersedia untuk dipesan</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-sand-border px-4 py-2 text-sm font-medium text-ink"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-terracotta px-5 py-2 text-sm font-semibold text-cream-surface hover:bg-terracotta-dark disabled:opacity-60"
                >
                  {saveMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
