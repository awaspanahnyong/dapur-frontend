import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Loader2, X } from 'lucide-react';
import { adminApi } from '@/api/endpoints';
import type { Category } from '@/types/api';
import { extractApiErrorMessage } from '@/utils/format';
import { useUiStore } from '@/store/uiStore';

const categorySchema = z.object({
  name: z.string().min(2, 'Nama kategori minimal 2 karakter'),
  description: z.string().optional(),
  imageUrl: z
    .string()
    .url('Format URL gambar tidak valid')
    .or(z.literal(''))
    .optional(),
  isActive: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

export function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);
  const [editing, setEditing] = useState<Category | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: adminApi.listCategories,
  });

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', description: '', imageUrl: '', isActive: true },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: '', description: '', imageUrl: '', isActive: true });
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    form.reset({
      name: cat.name,
      description: cat.description ?? '',
      imageUrl: cat.imageUrl ?? '',
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (values: CategoryFormValues) => {
      const payload = {
        name: values.name,
        description: values.description || undefined,
        imageUrl: values.imageUrl || undefined,
        isActive: values.isActive,
      };
      return editing
        ? adminApi.updateCategory(editing.id, payload)
        : adminApi.createCategory(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setModalOpen(false);
      addToast(
        editing ? 'Kategori berhasil diperbarui.' : 'Kategori baru berhasil ditambahkan.',
        'success'
      );
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal menyimpan kategori.'), 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      addToast('Kategori berhasil dihapus.', 'info');
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Kategori tidak dapat dihapus.'), 'error');
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-dark-brown">Manajemen Kategori</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Kelola kategori menu makanan dan minuman Dapur Wulany.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-terracotta px-4 text-sm font-semibold text-cream-surface hover:bg-terracotta-dark"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Kategori</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-sand-border bg-cream-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand-border bg-cream-bg/70 text-xs uppercase text-ink-muted">
                <th className="px-4 py-3.5">Nama Kategori</th>
                <th className="px-4 py-3.5">Deskripsi</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-border/60">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-ink-muted">
                    Memuat kategori...
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-ink-muted">
                    Belum ada kategori.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-cream-bg/40">
                    <td className="px-4 py-3.5 font-semibold text-dark-brown">{cat.name}</td>
                    <td className="px-4 py-3.5 text-ink-muted">{cat.description || '-'}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          cat.isActive
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-stone-200 text-stone-700'
                        }`}
                      >
                        {cat.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          aria-label={`Edit ${cat.name}`}
                          className="rounded-lg p-2 text-warm-brown hover:bg-cream-bg"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={deleteMutation.isPending}
                          onClick={() => {
                            if (window.confirm(`Hapus kategori "${cat.name}"?`)) {
                              deleteMutation.mutate(cat.id);
                            }
                          }}
                          aria-label={`Hapus ${cat.name}`}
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

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-dark-brown/50" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-sand-border bg-cream-surface p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-sand-border pb-3">
              <h2 className="font-serif text-lg font-bold text-dark-brown">
                {editing ? 'Edit Kategori' : 'Tambah Kategori'}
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
                <label className="block text-sm font-medium text-dark-brown">Nama Kategori *</label>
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

              <div>
                <label className="block text-sm font-medium text-dark-brown">Deskripsi</label>
                <textarea
                  rows={2}
                  {...form.register('description')}
                  className="mt-1 w-full rounded-xl border border-sand-border bg-cream-bg p-3 text-sm focus:border-terracotta focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-brown">URL Gambar</label>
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

              <label className="flex items-center gap-2 text-sm font-medium text-dark-brown">
                <input type="checkbox" {...form.register('isActive')} />
                <span>Kategori aktif</span>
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
