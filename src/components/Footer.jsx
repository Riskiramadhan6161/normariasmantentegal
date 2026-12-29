import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { normalizeWaNumber } from '../utils/imageUtils';

const InstagramIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const WhatsAppIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
  </svg>
);

export default function Footer() {
  const { settings } = useApp();
  const waClean = normalizeWaNumber(settings?.waNumber);
  const waUrl = `https://wa.me/${waClean}`;
  const igUrl = settings?.instagramUrl || 'https://www.instagram.com/normanorma81/';
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer-grid">
        {/* Kolom 1: Brand */}
        <div>
          <h3 className="site-footer-brand">
            Norma<span>Rias</span>
          </h3>
          <p className="site-footer-tagline">Professional Makeup Artist</p>
          <p className="site-footer-desc">
            Hadir untuk menyempurnakan penampilan kamu di setiap momen istimewa.
            Rias pengantin adat & modern, wisuda, lamaran, serta kelas makeup profesional.
          </p>
        </div>

        {/* Kolom 2: Menu Cepat */}
        <div>
          <h4 className="site-footer-heading">Menu Cepat</h4>
          <ul className="site-footer-links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/#about">Tentang Kami</Link></li>
            <li><Link to="/#gallery">Galeri & Perintilan</Link></li>
            <li><Link to="/services">Layanan</Link></li>
            <li><Link to="/classes">Kelas Makeup</Link></li>
            <li><Link to="/#reviews">Ulasan</Link></li>
            <li><Link to="/#contact">Kontak & Pesan</Link></li>
          </ul>
        </div>

        {/* Kolom 3: Hubungi Kami */}
        <div>
          <h4 className="site-footer-heading">Hubungi Kami</h4>
          <p className="site-footer-info-row">
            <MapPin size={16} />
            <span>
              {settings?.address || 'Jln Mbah Buka RT 04 / RW 01, Kabukan Tengah, Kec. Tarub, Kab. Tegal'}
              <br />
              <em className="site-footer-landmark">
                ({settings?.landmark || '100m dari SD Kabukan 01'})
              </em>
            </span>
          </p>
          <p className="site-footer-info-row" style={{ marginTop: '1.2rem' }}>
            <Phone size={16} />
            <a href={`tel:+${waClean}`}>+{waClean}</a>
          </p>

          <div className="site-footer-socials">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Norma Rias"
              className="social-circle wa"
            >
              <WhatsAppIcon size={19} />
            </a>
            <a
              href={igUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Norma Rias"
              className="social-circle ig"
            >
              <InstagramIcon size={19} />
            </a>
          </div>
        </div>
      </div>

      <div className="site-footer-bottom">
        <span>© {year} {settings?.businessName || 'Norma Rias'}. All rights reserved.</span>
        <span>Kab. Tegal, Jawa Tengah</span>
      </div>
    </footer>
  );
}
