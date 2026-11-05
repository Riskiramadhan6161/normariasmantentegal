import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, Clock, ShoppingBag } from 'lucide-react';

export default function ServicesSection() {
  // Ambil data layanan dari AppContext.
  const { services: servicesData } = useApp();
  const services = Array.isArray(servicesData) ? servicesData : [];

  // State untuk melihat foto utuh & detail saat kartu diklik
  const [selectedService, setSelectedService] = useState(null);
  
  // TAMBAHAN: State untuk menyimpan gambar utama yang sedang aktif di modal
  const [activeImage, setActiveImage] = useState('');

  // Setiap kali `selectedService` berubah (dibuka), set gambar utama ke gambar utama layanan tersebut
  useEffect(() => {
    if (selectedService) {
      setActiveImage(selectedService.image);
    }
  }, [selectedService]);

  return (
    <div
      id="services"
      style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto', color: '#ffffff' }}
    >
      {/* ================= HEADER JUDUL ================= */}
      <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
        <h2
          className="section-title reveal visible"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '5rem',
            fontWeight: 700,
            color: '#ffffff',
            margin: 0
          }}
        >
          Layanan <span style={{ fontStyle: 'italic', color: 'var(--gold, #d97706)' }}>Kami</span>
        </h2>

        {/* Garis Pemisah Dekoratif Bawaan Project (Gold Divider) */}
        <div className="gold-divider reveal visible"></div>

        {/* Deskripsi Subtitle */}
        <p
          className="section-sub reveal visible"
          style={{
            color: '#8a94a6',
            fontSize: '1rem',
            maxWidth: '600px',
            margin: '0 auto',
            lineHeight: '1.6'
          }}
        >
          Pilihan riasan terbaik untuk hari istimewamu. Klik kartu layanan untuk melihat foto utuh & detail selengkapnya.
        </p>
      </div>

      {/* ================= GRID KARTU LAYANAN ================= */}
      {services.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#8a94a6' }}>Belum ada layanan yang tersedia.</p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '2rem'
          }}
        >
          {services.map((service) => (
            <div
              key={service.id}
              onClick={() => setSelectedService(service)}
              style={{
                background: '#0d111d',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '1.2rem',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                display: 'flex',
                flexDirection: 'column'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-6px)';
                e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              {/* Area Foto Kartu */}
              <div style={{ position: 'relative', width: '100%', height: '280px', backgroundColor: '#151a28' }}>
                {service.category && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '1rem',
                      left: '1rem',
                      background: 'rgba(0, 0, 0, 0.65)',
                      backdropFilter: 'blur(4px)',
                      color: 'var(--gold, #d97706)',
                      border: '1px solid rgba(217, 119, 6, 0.4)',
                      padding: '0.3rem 0.8rem',
                      borderRadius: '2rem',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      zIndex: 2
                    }}
                  >
                    {service.category}
                  </span>
                )}

                {service.image ? (
                  <img
                    src={service.image}
                    alt={service.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 15%'
                    }}
                  />
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '100%',
                      color: '#8a94a6'
                    }}
                  >
                    Tidak ada gambar
                  </div>
                )}
              </div>

              {/* Isi Info Kartu */}
              <div
                style={{
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  flexGrow: 1
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.4rem', color: '#fff' }}>
                    {service.name}
                  </h3>
                  <p
                    style={{
                      color: '#8a94a6',
                      fontSize: '0.95rem',
                      lineHeight: '1.4',
                      marginBottom: '1.2rem',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {service.description || 'Layanan makeup berkualitas untuk momen spesial Anda.'}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '1rem',
                    borderTop: '1px solid rgba(255,255,255,0.05)',
                    marginTop: 'auto'
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--gold, #d97706)', fontSize: '1.3rem', fontWeight: 700 }}>
                      Rp {Number(service.price || 0).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedService(service);
                    }}
                    style={{
                      background: 'var(--gold, #d97706)',
                      color: '#000',
                      border: 'none',
                      padding: '0.6rem 1.4rem',
                      borderRadius: '0.6rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontSize: '0.95rem'
                    }}
                  >
                    Pesan
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= MODAL FULLSCREEN (LIGHTBOX PREVIEW) ================= */}
      {selectedService && (
        <div
          onClick={() => setSelectedService(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.92)',
            backdropFilter: 'blur(8px)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem'
          }}
        >
          {/* Container Modal Inner */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#0d111d',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '1.5rem',
              maxWidth: '900px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              boxShadow: '0 25px 50px rgba(0,0,0,0.8)'
            }}
          >
            {/* Tombol Silang (Close) */}
            <button
              onClick={() => setSelectedService(null)}
              aria-label="Tutup"
              style={{
                position: 'absolute',
                top: '1.2rem',
                right: '1.2rem',
                background: 'rgba(0,0,0,0.6)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 10
              }}
            >
              <X size={20} />
            </button>

            {/* Konten Modal Preview Foto Utuh */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0' }}>
              {/* Gambar Full Utuh (Menggunakan activeImage agar bisa berubah dinamis) */}
              <div
                style={{
                  background: '#000000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  maxHeight: '50vh',
                  padding: '1.5rem',
                  overflow: 'hidden'
                }}
              >
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={selectedService.name}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '45vh',
                      objectFit: 'contain',
                      borderRadius: '0.8rem'
                    }}
                  />
                ) : (
                  <div style={{ color: '#8a94a6', padding: '4rem' }}>Tidak ada gambar</div>
                )}
              </div>

              {/* Rincian Deskripsi, Printilan Slider, & Pesan */}
              <div style={{ padding: '2rem' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '1rem'
                  }}
                >
                  <div>
                    {selectedService.category && (
                      <span
                        style={{
                          color: 'var(--gold, #d97706)',
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}
                      >
                        {selectedService.category}
                      </span>
                    )}
                    <h2
                      style={{
                        fontSize: '2.2rem',
                        fontFamily: "'Cormorant Garamond', serif",
                        color: '#fff',
                        marginTop: '0.2rem'
                      }}
                    >
                      {selectedService.name}
                    </h2>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--gold, #d97706)' }}>
                      Rp {Number(selectedService.price || 0).toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>

                <p style={{ color: '#b0b8c4', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '1.2rem' }}>
                  {selectedService.description ||
                    'Layanan makeup profesional disesuaikan dengan kebutuhan momen spesial Anda.'}
                </p>

                {selectedService.duration && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      color: '#8a94a6',
                      marginBottom: '1.2rem',
                      fontSize: '1rem'
                    }}
                  >
                    <Clock size={16} /> Durasi Estimasi: {selectedService.duration}
                  </div>
                )}

                {/* ========================================================= */}
                {/* SLIDER PRINTILAN / AKSESORIS PAKET (DITAMBAHKAN ONCLICK)   */}
                {/* ========================================================= */}
                {Array.isArray(selectedService.items) && selectedService.items.length > 0 && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <h4
                      style={{
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        color: 'var(--gold, #d97706)',
                        marginBottom: '0.8rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}
                    >
                      Termasuk dalam Paket (Geser →):
                    </h4>

                    <div
                      style={{
                        display: 'flex',
                        gap: '0.8rem',
                        overflowX: 'auto',
                        paddingBottom: '0.6rem',
                        scrollSnapType: 'x mandatory'
                      }}
                    >
                      {selectedService.items.map((item, index) => {
                        const itemImage = typeof item === 'object' ? item.image : null;
                        const itemName = typeof item === 'string' ? item : item.name;

                        return (
                          <div
                            key={index}
                            onClick={() => {
                              // Mengubah gambar utama saat thumbnail diklik jika item memiliki gambar
                              if (itemImage) {
                                setActiveImage(itemImage);
                              }
                            }}
                            style={{
                              scrollSnapAlign: 'start',
                              flex: '0 0 110px',
                              background: '#151a28',
                              border: activeImage === itemImage 
                                ? '2px solid var(--gold, #d97706)' 
                                : '1px solid rgba(255, 255, 255, 0.1)',
                              borderRadius: '0.8rem',
                              padding: '0.6rem',
                              textAlign: 'center',
                              cursor: itemImage ? 'pointer' : 'default',
                              transition: 'border 0.2s ease'
                            }}
                          >
                            <div
                              style={{
                                width: '100%',
                                height: '75px',
                                backgroundColor: '#0d111d',
                                borderRadius: '0.5rem',
                                overflow: 'hidden',
                                marginBottom: '0.5rem'
                              }}
                            >
                              {itemImage ? (
                                <img
                                  src={itemImage}
                                  alt={itemName || `Printilan ${index + 1}`}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover'
                                  }}
                                />
                              ) : (
                                <div
                                  style={{
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.75rem',
                                    color: '#8a94a6'
                                  }}
                                >
                                  No Image
                                </div>
                              )}
                            </div>
                            <p
                              style={{
                                fontSize: '0.8rem',
                                color: '#e2e8f0',
                                margin: 0,
                                lineHeight: '1.2',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden'
                              }}
                            >
                              {itemName}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {/* ========================================================= */}

                <div
                  style={{
                    display: 'flex',
                    gap: '1rem',
                    marginTop: '1.5rem',
                    paddingTop: '1.5rem',
                    borderTop: '1px solid rgba(255,255,255,0.1)'
                  }}
                >
                  <button
                    onClick={() => {
                      const text = encodeURIComponent(
                        `Halo NormaRias, saya ingin memesan layanan: *${selectedService.name}*`
                      );
                      window.open(`https://wa.me/6281234567890?text=${text}`, '_blank');
                    }}
                    style={{
                      flex: 1,
                      background: 'linear-gradient(135deg, var(--gold, #d97706) 0%, #b45309 100%)',
                      color: '#ffffff',
                      border: 'none',
                      padding: '1rem',
                      borderRadius: '0.8rem',
                      fontWeight: 700,
                      fontSize: '1.1rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.6rem'
                    }}
                  >
                    <ShoppingBag size={18} /> Pesan Sekarang via WA
                  </button>
                  <button
                    onClick={() => setSelectedService(null)}
                    style={{
                      padding: '1rem 1.5rem',
                      borderRadius: '0.8rem',
                      border: '1px solid rgba(255,255,255,0.2)',
                      background: 'transparent',
                      color: '#fff',
                      fontSize: '1rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}