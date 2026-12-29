import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, Clock, ShoppingBag, Sparkles } from 'lucide-react';

export default function ServicesSection() {
  const { services: servicesData, settings, openWhatsAppMessage, dbError, loading } = useApp();
  const services = Array.isArray(servicesData) ? servicesData : [];

  const [selectedService, setSelectedService] = useState(null);
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    if (selectedService) {
      setActiveImage(selectedService.image || '');
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [selectedService]);

  const handleBookService = (service) => {
    const perintilan = Array.isArray(service.items) && service.items.length > 0
      ? service.items.map((p) => (typeof p === 'string' ? p : p.name)).join(', ')
      : '';
    const msg = [
      `Halo ${settings?.businessName || 'Norma Rias'}!`,
      `Saya ingin memesan layanan: *${service.name}*`,
      `Harga: Rp ${Number(service.price || 0).toLocaleString('id-ID')}`,
      perintilan ? `Perintilan paket: ${perintilan}` : null,
      'Apakah masih tersedia untuk tanggal acara saya?',
    ].filter(Boolean).join('\n');

    openWhatsAppMessage(msg);
  };

  return (
    <section className="catalog-section bg-alt" id="services">
      <div className="section-container">
        <div className="catalog-header">
          <h2 className="section-title reveal visible">
            Layanan <span>Kami</span>
          </h2>
          <div className="gold-divider reveal visible">
            <span className="gold-divider-icon">✦</span>
          </div>
          <p className="section-sub reveal visible" style={{ marginTop: '-2.5rem' }}>
            Pilihan riasan terbaik untuk hari istimewamu. Ketuk kartu layanan untuk
            melihat foto utuh & detail perintilan yang termasuk dalam paket.
          </p>
        </div>

        {loading ? (
          <p className="empty-state-text">Memuat layanan...</p>
        ) : services.length === 0 ? (
          <p className="empty-state-text">
            {dbError || 'Belum ada layanan yang tersedia.'}
          </p>
        ) : (
          <div className="catalog-grid">
            {services.map((service) => {
              const itemCount = Array.isArray(service.items) ? service.items.length : 0;
              return (
                <div
                  key={service.id}
                  className="catalog-card"
                  onClick={() => setSelectedService(service)}
                >
                  <div className="catalog-card-media">
                    {service.category && (
                      <span className="catalog-badge-gold">{service.category}</span>
                    )}
                    {itemCount > 0 && (
                      <span className="catalog-badge-items">
                        <Sparkles size={12} /> {itemCount} Perintilan
                      </span>
                    )}
                    {service.image ? (
                      <img src={service.image} alt={service.name} loading="lazy" />
                    ) : (
                      <div className="catalog-no-img">Tidak ada gambar</div>
                    )}
                  </div>

                  <div className="catalog-card-body">
                    <div>
                      <h3 className="catalog-card-title">{service.name}</h3>
                      <p className="catalog-card-desc">
                        {service.description || 'Layanan makeup berkualitas untuk momen spesial kamu.'}
                      </p>
                    </div>

                    <div className="catalog-card-footer">
                      <span className="catalog-price">
                        Rp {Number(service.price || 0).toLocaleString('id-ID')}
                      </span>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedService(service);
                        }}
                      >
                        Detail & Pesan
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Detail Layanan (Bottom-Sheet di HP) */}
      {selectedService && (
        <div className="look-modal-overlay" onClick={() => setSelectedService(null)}>
          <div className="look-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-grabber" />
            <button
              type="button"
              className="look-modal-close"
              onClick={() => setSelectedService(null)}
              aria-label="Tutup"
            >
              <X size={20} />
            </button>

            <div className="look-modal-grid">
              <div className="look-modal-media">
                {activeImage ? (
                  <img src={activeImage} alt={selectedService.name} />
                ) : (
                  <div className="catalog-no-img" style={{ minHeight: '26rem' }}>Tidak ada gambar</div>
                )}
                {activeImage !== selectedService.image && selectedService.image && (
                  <button
                    type="button"
                    className="look-back-photo-btn"
                    onClick={() => setActiveImage(selectedService.image)}
                  >
                    ← Foto Utama
                  </button>
                )}
              </div>

              <div className="look-modal-body">
                {selectedService.category && (
                  <div className="look-modal-eyebrow">{selectedService.category}</div>
                )}
                <h2 className="look-modal-title">{selectedService.name}</h2>
                <div className="modal-price-tag">
                  Rp {Number(selectedService.price || 0).toLocaleString('id-ID')}
                </div>

                <p className="look-modal-desc">
                  {selectedService.description ||
                    'Layanan makeup profesional disesuaikan dengan kebutuhan momen spesial kamu.'}
                </p>

                {selectedService.duration && (
                  <div className="modal-meta-row">
                    <span className="modal-meta-chip">
                      <Clock size={15} /> Estimasi: {selectedService.duration}
                    </span>
                  </div>
                )}

                {Array.isArray(selectedService.items) && selectedService.items.length > 0 && (
                  <div className="look-perintilan-box">
                    <div className="look-perintilan-title">
                      <Sparkles size={15} /> Perintilan & Item Termasuk (Ketuk / Geser)
                    </div>
                    <div className="item-strip-scroll">
                      {selectedService.items.map((item, index) => {
                        const itemImage = typeof item === 'object' ? item.image : null;
                        const itemName = typeof item === 'string' ? item : item.name;
                        const isActive = itemImage && activeImage === itemImage;

                        return (
                          <button
                            key={index}
                            type="button"
                            className={`item-strip-card ${isActive ? 'active' : ''}`}
                            onClick={() => itemImage && setActiveImage(itemImage)}
                          >
                            <div className="item-strip-thumb">
                              {itemImage ? (
                                <img src={itemImage} alt={itemName} loading="lazy" />
                              ) : (
                                <span>✦</span>
                              )}
                            </div>
                            <span className="item-strip-name">{itemName}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="look-modal-actions">
                  <button
                    type="button"
                    className="btn-wa"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => handleBookService(selectedService)}
                  >
                    <ShoppingBag size={18} /> Pesan via WhatsApp
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setSelectedService(null)}
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
