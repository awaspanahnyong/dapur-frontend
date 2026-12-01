import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { authApi } from '@/api/endpoints';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { BRAND_CONFIG } from '@/config/brand';
import { extractApiErrorMessage } from '@/utils/format';

const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, 'Nama minimal 2 karakter')
      .max(100, 'Nama maksimal 100 karakter'),
    email: z.string().email('Format email tidak valid'),
    phone: z
      .string()
      .min(8, 'Nomor telepon minimal 8 digit')
      .max(20, 'Nomor telepon maksimal 20 karakter'),
    password: z.string().min(8, 'Kata sandi minimal 8 karakter'),
    confirmPassword: z.string().min(1, 'Konfirmasi kata sandi wajib diisi'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Konfirmasi kata sandi tidak cocok',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const addToast = useUiStore((s) => s.addToast);

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const res = await authApi.register({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });
      const { user, accessToken, refreshToken } = res.data;
      setAuth({ user, accessToken, refreshToken: refreshToken ?? null });
      addToast(`Akun berhasil dibuat. Selamat datang, ${user.name}!`, 'success');
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(extractApiErrorMessage(err, 'Pendaftaran gagal. Silakan periksa data Anda.'));
    }
  };

  return (
    <div className="makassar-diamond-bg flex min-h-screen flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-warm-brown hover:text-terracotta"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="rounded-3xl border border-sand-border bg-cream-surface p-6 shadow-md sm:p-8">
          <div className="text-center">
            <img
              src={BRAND_CONFIG.logoPath}
              alt="Logo Dapur Wulany"
              className="mx-auto h-16 w-auto object-contain"
            />
            <h1 className="mt-4 font-serif text-2xl font-bold text-dark-brown">
              Daftar Akun Pelanggan
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              Buat akun {BRAND_CONFIG.name} untuk memesan makanan dan melacak pengantaran.
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-dark-brown">
                Nama Lengkap
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Nama lengkap Anda"
                {...register('name')}
                className="mt-1.5 h-11 w-full rounded-xl border border-sand-border bg-cream-bg px-3.5 text-sm text-ink focus:border-terracotta focus:outline-none"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-700">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-dark-brown">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                {...register('email')}
                className="mt-1.5 h-11 w-full rounded-xl border border-sand-border bg-cream-bg px-3.5 text-sm text-ink focus:border-terracotta focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-700">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-dark-brown">
                Nomor Telepon / WhatsApp
              </label>
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                placeholder="081234567890"
                {...register('phone')}
                className="mt-1.5 h-11 w-full rounded-xl border border-sand-border bg-cream-bg px-3.5 text-sm text-ink focus:border-terracotta focus:outline-none"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-rose-700">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-dark-brown">
                Kata Sandi
              </label>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Minimal 8 karakter"
                  {...register('password')}
                  className="h-11 w-full rounded-xl border border-sand-border bg-cream-bg pl-3.5 pr-10 text-sm text-ink focus:border-terracotta focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-dark-brown"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-700">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-dark-brown"
              >
                Konfirmasi Kata Sandi
              </label>
              <input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Ulangi kata sandi"
                {...register('confirmPassword')}
                className="mt-1.5 h-11 w-full rounded-xl border border-sand-border bg-cream-bg px-3.5 text-sm text-ink focus:border-terracotta focus:outline-none"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-700">{errors.confirmPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-terracotta px-5 text-sm font-semibold text-cream-surface transition-colors hover:bg-terracotta-dark disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isSubmitting ? 'Mendaftarkan...' : 'Daftar Akun'}</span>
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-muted">
            Sudah memiliki akun?{' '}
            <Link to="/login" className="font-semibold text-terracotta hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
