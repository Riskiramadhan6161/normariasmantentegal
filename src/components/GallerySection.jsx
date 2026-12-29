import React, { useState, useMemo, useEffect } from 'react';
import { Sparkles, X, MessageCircle, ExternalLink, Tag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useStaggerReveal } from '../hooks/useReveal';

const InstagramIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

export default function GallerySection() {
  const { gallery = [], settings, openWhatsAppMessage } = useApp();
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [selectedLook, setSelectedLook] = useState(null);
  const [activeImage, setActiveImage] = useState('');

  const categories = useMemo(() => {
    const unique = new Set(gallery.map((g) => g.category).filter(Boolean));
    return ['Semua', ...Array.from(unique)];
  }, [gallery]);

  const filteredGallery = useMemo(() => {
    if (activeCategory === 'Semua') return gallery;
    return gallery.filter((g) => g.category === activeCategory);
  }, [gallery, activeCategory]);

  useStaggerReveal([filteredGallery.length, activeCategory]);

  useEffect(() => {
    if (selectedLook) {
      setActiveImage(selectedLook.image || '');
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [selectedLook]);

  const handleBookLook = (look) => {
    const perintilanList = Array.isArray(look.items) && look.items.length > 0
      ? look.items.map((p) => (typeof p === 'string' ? p : p.name)).join(', ')
      : '';
    const msg = [
      `Halo ${settings?.businessName || 'Norma Rias'}!`,
      `Saya tertarik dengan look pengantin: *${look.title}* (${look.category}).`,
      perintilanList ? `Dengan perintilan: ${perintilanList}.` : null,
      'Apakah jadwal & paket ini tersedia?',
    ].filter(Boolean).join('\n');

    openWhatsAppMessage(msg);
  };

  return (
    <section className="gallery-section" id="gallery">
      <div className="section-container">
        <h2 className="section-title reveal">Hasil <span>Karya</span></h2>
        <div className="gold-divider reveal">
          <span className="gold-divider-icon">✦</span>
        </div>
        <p className="section-sub reveal" style={{ marginTop: '-2.5rem' }}>
          Sentuhan magis di setiap wajah. Ketuk foto pengantin untuk melihat detail
          dan perintilan yang dipakai.
        </p>

        {/* Filter kategori horizontal swipeable di HP */}
        {categories.length > 1 && (
          <div className="filter-pills-scroll reveal">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="gallery-grid-v2">
          {filteredGallery.map((item, idx) => {
            const perintilanCount = Array.isArray(item.items) ? item.items.length : 0;
            return (
              <button
                key={item.id || idx}
                type="button"
                className="gallery-card reveal visible"
                onClick={() => setSelectedLook(item)}
              >
                <img
                  src={item.image}
                  alt={item.title || `Makeup Karya Norma Rias ${idx + 1}`}
                  loading="lazy"
                />
                {item.category && (
                  <span className="gallery-card-cat">{item.category}</span>
                )}
                {perintilanCount > 0 && (
                  <span className="gallery-card-perintilan-badge">
                    <Sparkles size={12} /> {perintilanCount} Perintilan
                  </span>
                )}
                <div className="gallery-card-overlay">
                  <div className="gallery-card-info">
                    <strong>{item.title}</strong>
                    <span>
                      {perintilanCount > 0
                        ? 'Ketuk untuk lihat perintilan →'
                        : 'Ketuk untuk detail look →'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="reveal" style={{ textAlign: 'center', marginTop: '4.5rem' }}>
          <a
            href={settings?.instagramUrl || 'https://www.instagram.com/normanorma81/'}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline gallery-ig-cta"
          >
            <InstagramIcon size={17} /> Lihat Lebih Banyak di Instagram {settings?.instagram || '@normanorma81'}
          </a>
        </div>
      </div>

      {/* Lookbook Modal / Bottom-Sheet di HP */}
      {selectedLook && (
        <div className="look-modal-overlay" onClick={() => setSelectedLook(null)}>
          <div className="look-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-grabber" />
            <button
              type="button"
              className="look-modal-close"
              onClick={() => setSelectedLook(null)}
              aria-label="Tutup"
            >
              <X size={20} />
            </button>

            <div className="look-modal-grid">
              {/* Preview foto utama */}
              <div className="look-modal-media">
                <img src={activeImage || selectedLook.image} alt={selectedLook.title} />
                {activeImage !== selectedLook.image && (
                  <button
                    type="button"
                    className="look-back-photo-btn"
                    onClick={() => setActiveImage(selectedLook.image)}
                  >
                    ← Foto Pengantin Utama
                  </button>
                )}
              </div>

              {/* Detail & Perintilan Pengantin */}
              <div className="look-modal-body">
                <div className="look-modal-eyebrow">{selectedLook.category || 'Bridal Look'}</div>
                <h3 className="look-modal-title">{selectedLook.title}</h3>
                {selectedLook.brideName && (
                  <p className="look-modal-bride">Pengantin: <strong>{selectedLook.brideName}</strong></p>
                )}
                {selectedLook.description && (
                  <p className="look-modal-desc">{selectedLook.description}</p>
                )}

                {/* Daftar Perintilan yang Dipakai */}
                <div className="look-perintilan-box">
                  <div className="look-perintilan-title">
                    <Sparkles size={15} /> Perintilan yang Dipakai Pengantin
                  </div>

                  {Array.isArray(selectedLook.items) && selectedLook.items.length > 0 ? (
                    <div className="look-perintilan-list">
                      {selectedLook.items.map((p, idx) => {
                        const isObj = typeof p === 'object' && p !== null;
                        const name = isObj ? p.name : p;
                        const cat = isObj ? p.category : '';
                        const note = isObj ? p.note : '';
                        const img = isObj ? p.image : '';
                        const isActive = img && activeImage === img;

                        return (
                          <div
                            key={idx}
                            className={`look-perintilan-item ${img ? 'clickable' : ''} ${isActive ? 'active' : ''}`}
                            onClick={() => img && setActiveImage(img)}
                          >
                            {img ? (
                              <img src={img} alt={name} className="look-perintilan-thumb" />
                            ) : (
                              <div className="look-perintilan-icon">
                                <Tag size={15} />
                              </div>
                            )}
                            <div className="look-perintilan-meta">
                              <div className="look-perintilan-name">{name}</div>
                              <div className="look-perintilan-sub">
                                {cat && <span className="look-perintilan-cat">{cat}</span>}
                                {note && <span>{note}</span>}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="look-perintilan-empty">
                      Tanya langsung via WhatsApp untuk rincian lengkap perintilan, kebaya, dan aksesoris pada look ini.
                    </p>
                  )}
                </div>

                {/* Tombol Aksi */}
                <div className="look-modal-actions">
                  <button
                    type="button"
                    className="btn-wa"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => handleBookLook(selectedLook)}
                  >
                    <MessageCircle size={18} /> Pesan Look Ini via WA
                  </button>
                  {selectedLook.instagramLink && (
                    <a
                      href={selectedLook.instagramLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost"
                    >
                      <InstagramIcon size={16} /> IG <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
