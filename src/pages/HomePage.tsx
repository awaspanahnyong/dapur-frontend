import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Flame,
  Leaf,
  Smartphone,
  Truck,
  RefreshCw,
  UtensilsCrossed,
} from 'lucide-react';
import { catalogApi } from '@/api/endpoints';
import { ProductCard } from '@/components/ProductCard';
import { MakassarOrnament } from '@/components/ui/MakassarOrnament';
import { FallbackImage } from '@/components/ui/FallbackImage';
import { BRAND_CONFIG } from '@/config/brand';

const HIGHLIGHTS = [
  {
    icon: Flame,
    title: 'Cita Rasa Khas Makassar',
    description:
      'Diracik dengan rempah-rempah tradisional Sulawesi Selatan untuk menjaga keaslian rasa di setiap sajian.',
  },
  {
    icon: Leaf,
    title: 'Bahan Berkualitas',
    description:
      'Menggunakan daging pilihan, bumbu segar, dan bahan baku harian yang diolah langsung di dapur kami.',
  },
  {
    icon: Smartphone,
    title: 'Pemesanan Mudah',
    description:
      'Pilih menu favorit, atur jumlah porsi, dan selesaikan pesanan langsung dari ponsel maupun komputer.',
  },
  {
    icon: Truck,
    title: 'Pengantaran Praktis',
    description:
      'Pesanan dikemas rapi dan hangat hingga tiba di alamat pengantaran dengan pilihan QRIS simulasi atau COD.',
  },
];

export function HomePage() {
  const {
    data: productsData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => catalogApi.listProducts({ page: 1, limit: 4, availableOnly: true }),
    staleTime: 60_000,
  });

  const featuredProducts = productsData?.data ?? [];
  const heroImage = featuredProducts[0]?.imageUrl;

  return (
    <div>
      {/* Hero Section */}
      <section className="makassar-diamond-bg relative overflow-hidden border-b border-sand-border">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-sand-border bg-cream-surface px-3.5 py-1 text-xs font-semibold tracking-wide text-warm-brown">
              <UtensilsCrossed className="h-3.5 w-3.5 text-terracotta" />
              Rumah Makan Tradisional Makassar
            </span>
            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-dark-brown sm:text-5xl lg:text-[3.25rem]">
              {BRAND_CONFIG.tagline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              {BRAND_CONFIG.name} menghadirkan kekayaan kuliner khas Makassar yang hangat, kaya
              rempah, dan dimasak dengan resep turun-temurun untuk menemani santapan keluarga Anda.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/menu"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-terracotta px-6 text-sm font-semibold text-cream-surface shadow-sm transition-colors hover:bg-terracotta-dark sm:text-base"
              >
                <span>Pesan Sekarang</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/menu"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-sand-border bg-cream-surface px-6 text-sm font-semibold text-dark-brown transition-colors hover:border-warm-brown/50 hover:bg-cream-bg sm:text-base"
              >
                Lihat Menu
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="overflow-hidden rounded-3xl border border-sand-border bg-cream-surface p-2.5 shadow-lg">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-cream-bg">
                  <FallbackImage
                    src={heroImage}
                    alt="Hidangan khas Makassar Dapur Wulany"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between px-3 pb-1.5 pt-3">
                  <div>
                    <p className="font-serif text-base font-semibold text-dark-brown">
                      {featuredProducts[0]?.name || 'Sajian Khas Dapur Wulany'}
                    </p>
                    <p className="text-xs text-ink-muted">
                      Dimasak segar dengan rempah pilihan
                    </p>
                  </div>
                  <Link
                    to="/menu"
                    className="text-xs font-semibold text-terracotta hover:underline"
                  >
                    Jelajahi &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Menu Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
              Pilihan Dapur Kami
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-bold text-dark-brown sm:text-3xl">
              Menu Unggulan
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta hover:text-terracotta-dark"
          >
            <span>Lihat Semua Menu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="overflow-hidden rounded-2xl border border-sand-border bg-cream-surface p-4 animate-pulse"
                >
                  <div className="aspect-[4/3] rounded-xl bg-sand-border/60" />
                  <div className="mt-4 h-5 w-3/4 rounded bg-sand-border/60" />
                  <div className="mt-2 h-4 w-full rounded bg-sand-border/60" />
                  <div className="mt-5 h-9 w-full rounded-xl bg-sand-border/60" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-sand-border bg-cream-surface p-8 text-center">
              <p className="text-sm text-ink-muted">
                Gagal memuat menu unggulan dari server. Pastikan koneksi ke backend tersedia.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-terracotta px-4 text-sm font-semibold text-cream-surface hover:bg-terracotta-dark"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Coba Lagi</span>
              </button>
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="rounded-2xl border border-sand-border bg-cream-surface p-8 text-center">
              <p className="text-sm text-ink-muted">
                Belum ada menu yang tersedia saat ini. Silakan periksa kembali nanti.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* About Dapur Wulany */}
      <section
        id="tentang-kami"
        className="border-y border-sand-border bg-cream-surface py-14 sm:py-20"
      >
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <MakassarOrnament className="mb-5" />
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
            Tentang Kami
          </p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-dark-brown sm:text-3xl">
            Menjaga Keaslian Masakan Rumah Makassar
          </h2>
          <p className="mt-5 text-base leading-relaxed text-ink-muted sm:text-lg">
            {BRAND_CONFIG.name} lahir dari kecintaan terhadap kuliner tradisional Sulawesi Selatan.
            Mulai dari kuah coto yang gurih berempah, konro bakar yang lembut, hingga hidangan
            penutup manis khas Makassar, setiap porsi kami siapkan dengan penuh ketelitian agar
            cita rasa otentik tetap terasa hingga ke meja makan Anda.
          </p>
        </div>
      </section>

      {/* Keunggulan */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
            Mengapa Memilih Kami
          </p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-dark-brown sm:text-3xl">
            Keunggulan {BRAND_CONFIG.name}
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-sand-border bg-cream-surface p-6 shadow-sm"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-terracotta/10 text-terracotta">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-lg font-semibold text-dark-brown">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
