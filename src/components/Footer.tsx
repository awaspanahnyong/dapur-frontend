import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Mail } from 'lucide-react';
import { BRAND_CONFIG } from '@/config/brand';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="kontak" className="border-t border-sand-border bg-dark-brown text-cream-bg">
      <div className="makassar-divider" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand Info */}
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cream-surface p-1.5">
                <img
                  src={BRAND_CONFIG.logoPath}
                  alt="Logo Dapur Wulany"
                  className="h-10 w-auto object-contain"
                />
              </div>
              <div>
                <h2 className="font-serif text-xl font-bold text-cream-surface">
                  {BRAND_CONFIG.name}
                </h2>
                <p className="text-xs text-cream-bg/75">Rumah Makan Khas Makassar</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream-bg/80">
              Menyajikan hidangan tradisional Makassar dengan resep otentik, bumbu rempah pilihan,
              dan pemesanan online yang mudah.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-serif text-base font-semibold text-cream-surface">Navigasi</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-bg/80">
              <li>
                <Link to="/" className="transition-colors hover:text-cream-surface">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/menu" className="transition-colors hover:text-cream-surface">
                  Daftar Menu
                </Link>
              </li>
              <li>
                <a href="/#tentang-kami" className="transition-colors hover:text-cream-surface">
                  Tentang Kami
                </a>
              </li>
              <li>
                <Link to="/orders" className="transition-colors hover:text-cream-surface">
                  Riwayat Pesanan
                </Link>
              </li>
            </ul>
          </div>

          {/* Configurable Contact Info */}
          <div>
            <h3 className="font-serif text-base font-semibold text-cream-surface">
              Informasi Kontak
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-cream-bg/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <span>{BRAND_CONFIG.contact.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <span>{BRAND_CONFIG.contact.phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <span>{BRAND_CONFIG.contact.hours}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <span>{BRAND_CONFIG.contact.email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-cream-bg/15 pt-6 text-center text-xs text-cream-bg/70 sm:flex sm:items-center sm:justify-between sm:text-left">
          <p>&copy; {year} {BRAND_CONFIG.name}. Seluruh hak cipta dilindungi.</p>
          <p className="mt-2 sm:mt-0">Cita Rasa Tradisional Sulawesi Selatan</p>
        </div>
      </div>
    </footer>
  );
}
