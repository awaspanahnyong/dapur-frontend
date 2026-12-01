import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-serif text-5xl font-bold text-terracotta">404</p>
      <h1 className="mt-3 font-serif text-2xl font-bold text-dark-brown">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted">
        Maaf, halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-terracotta px-6 text-sm font-semibold text-cream-surface hover:bg-terracotta-dark"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
