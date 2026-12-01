import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MapPin, Plus, Star, Trash2, Loader2, User as UserIcon } from 'lucide-react';
import { addressApi, profileApi } from '@/api/endpoints';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { extractApiErrorMessage } from '@/utils/format';

const profileSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  phone: z.string().min(8, 'Nomor telepon minimal 8 digit'),
});

const addressSchema = z.object({
  label: z.string().optional(),
  recipientName: z.string().min(2, 'Nama penerima wajib diisi'),
  phone: z.string().min(8, 'Nomor telepon penerima wajib diisi'),
  addressLine: z.string().min(5, 'Alamat lengkap wajib diisi'),
  district: z.string().optional(),
  city: z.string().min(2, 'Kota wajib diisi'),
  postalCode: z.string().optional(),
  notes: z.string().optional(),
  isDefault: z.boolean().optional(),
});

type ProfileValues = z.infer<typeof profileSchema>;
type AddressValues = z.infer<typeof addressSchema>;

export function ProfilePage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const addToast = useUiStore((s) => s.addToast);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: profileApi.getMe,
    initialData: user ?? undefined,
  });

  const { data: addresses = [], isLoading: loadingAddresses } = useQuery({
    queryKey: ['addresses'],
    queryFn: addressApi.list,
  });

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: {
      name: me?.name ?? '',
      phone: me?.phone ?? '',
    },
  });

  const addressForm = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { isDefault: false },
  });

  const updateProfile = useMutation({
    mutationFn: profileApi.updateMe,
    onSuccess: (updated) => {
      setUser(updated);
      queryClient.setQueryData(['me'], updated);
      addToast('Profil berhasil diperbarui.', 'success');
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal memperbarui profil.'), 'error');
    },
  });

  const createAddress = useMutation({
    mutationFn: addressApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      addressForm.reset();
      setShowAddressForm(false);
      addToast('Alamat pengantaran berhasil ditambahkan.', 'success');
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal menambahkan alamat.'), 'error');
    },
  });

  const setDefaultAddress = useMutation({
    mutationFn: addressApi.setDefault,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      addToast('Alamat utama berhasil diperbarui.', 'success');
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal mengubah alamat utama.'), 'error');
    },
  });

  const deleteAddress = useMutation({
    mutationFn: addressApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      addToast('Alamat berhasil dihapus.', 'info');
    },
    onError: (err) => {
      addToast(extractApiErrorMessage(err, 'Gagal menghapus alamat.'), 'error');
    },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-serif text-2xl font-bold text-dark-brown sm:text-3xl">
        Profil & Alamat Pengiriman
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Profile Card */}
        <section className="rounded-2xl border border-sand-border bg-cream-surface p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <UserIcon className="h-5 w-5 text-terracotta" />
            <h2 className="font-serif text-lg font-bold text-dark-brown">Informasi Akun</h2>
          </div>

          <form
            onSubmit={profileForm.handleSubmit((vals) => updateProfile.mutate(vals))}
            className="mt-5 space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-dark-brown">Email</label>
              <input
                type="email"
                value={me?.email ?? ''}
                disabled
                className="mt-1.5 h-11 w-full rounded-xl border border-sand-border bg-cream-bg/70 px-3.5 text-sm text-ink-muted"
              />
            </div>

            <div>
              <label htmlFor="profile-name" className="block text-sm font-medium text-dark-brown">
                Nama Lengkap
              </label>
              <input
                id="profile-name"
                type="text"
                {...profileForm.register('name')}
                className="mt-1.5 h-11 w-full rounded-xl border border-sand-border bg-cream-bg px-3.5 text-sm text-ink focus:border-terracotta focus:outline-none"
              />
              {profileForm.formState.errors.name && (
                <p className="mt-1 text-xs text-rose-700">
                  {profileForm.formState.errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-phone" className="block text-sm font-medium text-dark-brown">
                Nomor Telepon
              </label>
              <input
                id="profile-phone"
                type="tel"
                {...profileForm.register('phone')}
                className="mt-1.5 h-11 w-full rounded-xl border border-sand-border bg-cream-bg px-3.5 text-sm text-ink focus:border-terracotta focus:outline-none"
              />
              {profileForm.formState.errors.phone && (
                <p className="mt-1 text-xs text-rose-700">
                  {profileForm.formState.errors.phone.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={updateProfile.isPending}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-dark-brown px-4 text-sm font-semibold text-cream-surface hover:bg-warm-brown disabled:opacity-60"
            >
              {updateProfile.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Simpan Perubahan</span>
            </button>
          </form>
        </section>

        {/* Address Book */}
        <section className="rounded-2xl border border-sand-border bg-cream-surface p-6 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <MapPin className="h-5 w-5 text-terracotta" />
              <h2 className="font-serif text-lg font-bold text-dark-brown">Alamat Pengiriman</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddressForm((v) => !v)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-terracotta px-3.5 text-xs font-semibold text-cream-surface hover:bg-terracotta-dark"
            >
              <Plus className="h-4 w-4" />
              <span>{showAddressForm ? 'Tutup Form' : 'Tambah Alamat'}</span>
            </button>
          </div>

          {showAddressForm && (
            <form
              onSubmit={addressForm.handleSubmit((vals) => createAddress.mutate(vals))}
              className="mt-5 space-y-3 rounded-xl border border-sand-border bg-cream-bg p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-dark-brown">
                    Label Alamat (opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Rumah / Kantor"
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
                  placeholder="Nama jalan, nomor rumah, patokan"
                  {...addressForm.register('addressLine')}
                  className="mt-1 w-full rounded-lg border border-sand-border bg-cream-surface p-2.5 text-sm focus:border-terracotta focus:outline-none"
                />
                {addressForm.formState.errors.addressLine && (
                  <p className="mt-1 text-xs text-rose-700">
                    {addressForm.formState.errors.addressLine.message}
                  </p>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-dark-brown">Kecamatan</label>
                  <input
                    type="text"
                    {...addressForm.register('district')}
                    className="mt-1 h-10 w-full rounded-lg border border-sand-border bg-cream-surface px-3 text-sm focus:border-terracotta focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-dark-brown">Kode Pos</label>
                  <input
                    type="text"
                    {...addressForm.register('postalCode')}
                    className="mt-1 h-10 w-full rounded-lg border border-sand-border bg-cream-surface px-3 text-sm focus:border-terracotta focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-dark-brown">
                <input type="checkbox" {...addressForm.register('isDefault')} />
                <span>Jadikan alamat utama</span>
              </label>

              <button
                type="submit"
                disabled={createAddress.isPending}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-terracotta px-4 text-xs font-semibold text-cream-surface hover:bg-terracotta-dark disabled:opacity-60"
              >
                {createAddress.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Simpan Alamat</span>
              </button>
            </form>
          )}

          <div className="mt-5 space-y-3">
            {loadingAddresses ? (
              <div className="h-24 animate-pulse rounded-xl bg-sand-border/50" />
            ) : addresses.length === 0 ? (
              <p className="rounded-xl border border-dashed border-sand-border p-6 text-center text-sm text-ink-muted">
                Belum ada alamat tersimpan. Tambahkan alamat untuk mempermudah checkout.
              </p>
            ) : (
              addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-sand-border bg-cream-bg/60 p-4 sm:flex-row sm:items-start"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-dark-brown">
                        {addr.label || 'Alamat'}
                      </span>
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-terracotta/15 px-2.5 py-0.5 text-xs font-semibold text-terracotta">
                          <Star className="h-3 w-3 fill-current" />
                          Utama
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-medium text-ink">
                      {addr.recipientName} • {addr.phone}
                    </p>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {addr.addressLine}
                      {addr.district ? `, ${addr.district}` : ''}, {addr.city}
                      {addr.postalCode ? ` ${addr.postalCode}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefaultAddress.mutate(addr.id)}
                        disabled={setDefaultAddress.isPending}
                        className="rounded-lg border border-sand-border bg-cream-surface px-2.5 py-1.5 text-xs font-medium text-dark-brown hover:border-terracotta"
                      >
                        Jadikan Utama
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteAddress.mutate(addr.id)}
                      disabled={deleteAddress.isPending}
                      aria-label="Hapus alamat"
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
