import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, Clock, Users, GraduationCap } from 'lucide-react';

export default function ClassesSection() {
  // Ambil data kelas dari AppContext
  const { classes } = useApp();
  const classesList = Array.isArray(classes) ? classes : [];

  // State untuk menyimpan kelas yang dibuka secara Fullscreen (Modal)
  const [selectedClass, setSelectedClass] = useState(null);

  // State untuk menyimpan gambar utama yang sedang aktif di modal kelas
  const [activeImage, setActiveImage] = useState('');

  // Setiap kali `selectedClass` berubah (dibuka), set gambar utama ke gambar utama kelas tersebut
  useEffect(() => {
    if (selectedClass) {
      setActiveImage(selectedClass.image || '');
    }
  }, [selectedClass]);

  return (
    <div
      id="classes"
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
          Kelas <span style={{ fontStyle: 'italic', color: 'var(--gold, #d97706)' }}>Makeup</span>
        </h2>

        {/* Garis Pemisah Dekoratif */}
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
          Pelajari seni rias langsung dari MUA profesional. Klik kartu untuk melihat jadwal, fasilitas, dan detail lengkap kelas.
        </p>
      </div>

      {/* ================= GRID KARTU KELAS ================= */}
      {classesList.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#8a94a6' }}>Belum ada kelas yang tersedia.</p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
            gap: '2rem'
          }}
        >
          {classesList.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedClass(item)}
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
              {/* Area Foto Kartu Kelas */}
              <div style={{ position: 'relative', width: '100%', height: '260px', backgroundColor: '#151a28' }}>
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title || item.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 20%'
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

              {/* Isi Info Kartu Kelas */}
              <div
                style={{
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  flexGrow: 1,
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.3rem', color: '#fff' }}>
                    {item.title || item.name}
                  </h3>
                  <p style={{ color: '#8a94a6', fontSize: '0.9rem', marginBottom: '1rem' }}>
                    {item.instructor || item.description || 'Belajar Norma Beautyful'}
                  </p>

                  {/* Meta info: Durasi & Peserta */}
                  <div
                    style={{
                      display: 'flex',
                      gap: '1.2rem',
                      color: '#8a94a6',
                      fontSize: '0.85rem',
                      marginBottom: '1.2rem'
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Clock size={15} /> {item.duration || '2 Jam'}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Users size={15} /> {(item.quota || item.maxQuota) ? `Maks ${item.quota || item.maxQuota} orang` : 'Maks 10 orang'}
                    </span>
                  </div>
                </div>

                {/* Footer Kartu: Harga & Tombol Daftar */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '1rem',
                    borderTop: '1px solid rgba(255,255,255,0.05)'
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--gold, #d97706)', fontSize: '1.3rem', fontWeight: 700 }}>
                      Rp {Number(item.price || 0).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedClass(item);
                    }}
                    style={{
                      background: '#10b981',
                      color: '#ffffff',
                      border: 'none',
                      padding: '0.6rem 1.4rem',
                      borderRadius: '0.6rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontSize: '0.95rem'
                    }}
                  >
                    Daftar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= MODAL FULLSCREEN (LIGHTBOX PREVIEW FOTO UTUH & DETAIL) ================= */}
      {selectedClass && (
        <div
          onClick={() => setSelectedClass(null)}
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
          {/* Container Modal */}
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
              onClick={() => setSelectedClass(null)}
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

            {/* Layout Tampilan Utuh */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0' }}>

              {/* Gambar Full Utuh Menggunakan activeImage agar berubah dinamis */}
              <div
                style={{
                  background: '#000000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  maxHeight: '60vh',
                  padding: '1.5rem',
                  overflow: 'hidden'
                }}
              >
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={selectedClass.title || selectedClass.name}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '55vh',
                      objectFit: 'contain',
                      borderRadius: '0.8rem'
                    }}
                  />
                ) : (
                  <div style={{ color: '#8a94a6', padding: '4rem' }}>Tidak ada gambar</div>
                )}
              </div>

              {/* Rincian Informasi Kelas */}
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
                    <span
                      style={{
                        color: 'var(--gold, #d97706)',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}
                    >
                      Kelas Makeup Profesional
                    </span>
                    <h2
                      style={{
                        fontSize: '2.2rem',
                        fontFamily: "'Cormorant Garamond', serif",
                        color: '#fff',
                        marginTop: '0.2rem'
                      }}
                    >
                      {selectedClass.title || selectedClass.name}
                    </h2>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--gold, #d97706)' }}>
                      Rp {Number(selectedClass.price || 0).toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>

                {/* Info Durasi & Kuota */}
                <div
                  style={{
                    display: 'flex',
                    gap: '1.5rem',
                    background: 'rgba(255,255,255,0.03)',
                    padding: '1rem',
                    borderRadius: '0.8rem',
                    marginBottom: '1.5rem'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      color: '#b0b8c4',
                      fontSize: '0.95rem'
                    }}
                  >
                    <Clock size={16} color="#d97706" /> Durasi: {selectedClass.duration || '2 Jam'}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      color: '#b0b8c4',
                      fontSize: '0.95rem'
                    }}
                  >
                    <Users size={16} color="#d97706" /> Quota: {selectedClass.quota || selectedClass.maxQuota || '10'} Orang
                  </div>
                </div>

                <p style={{ color: '#b0b8c4', fontSize: '1.05rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
                  {selectedClass.description ||
                    'Pelajari teknik dasar hingga lanjutan rias wajah bersama instruktur MUA berpengalaman.'}
                </p>

                {/* ========================================================= */}
                {/* SLIDER FASILITAS / PRINTILAN KELAS (OTOMATIS / FALLBACK)  */}
                {/* ========================================================= */}
                {(() => {
                  // Jika database mengirimkan items, pakai itu. Jika kosong, buatkan 4 contoh otomatis
                  const classItemsList = (Array.isArray(selectedClass.items) && selectedClass.items.length > 0)
                    ? selectedClass.items
                    : [
                        { name: "Sertifikat Resmi", image: selectedClass.image },
                        { name: "Alat Praktek Lengkap", image: selectedClass.image },
                        { name: "Modul Pembelajaran", image: selectedClass.image },
                        { name: "Lunch & Snack", image: selectedClass.image }
                      ];

                  return (
                    <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
                      <h4
                        style={{
                          fontSize: '0.95rem',
                          fontWeight: 600,
                          color: '#10b981',
                          marginBottom: '0.8rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}
                      >
                        Fasilitas & Fitur Kelas (Geser →):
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
                        {classItemsList.map((item, index) => {
                          const itemImage = typeof item === 'object' && item.image ? item.image : selectedClass.image;
                          const itemName = typeof item === 'string' ? item : item.name;

                          return (
                            <div
                              key={index}
                              onClick={() => {
                                // Mengubah gambar utama di atas saat thumbnail diklik
                                if (itemImage) {
                                  setActiveImage(itemImage);
                                }
                              }}
                              style={{
                                scrollSnapAlign: 'start',
                                flex: '0 0 110px',
                                background: '#151a28',
                                border: activeImage === itemImage 
                                  ? '2px solid #10b981' 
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
                                    alt={itemName}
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
                  );
                })()}
                {/* ========================================================= */}

                {/* Tombol Aksi Pendaftaran */}
                <div
                  style={{
                    display: 'flex',
                    gap: '1rem',
                    marginTop: '2rem',
                    paddingTop: '1.5rem',
                    borderTop: '1px solid rgba(255,255,255,0.1)'
                  }}
                >
                  <button
                    onClick={() => {
                      const text = encodeURIComponent(
                        `Halo NormaRias, saya berminat mendaftar kelas: *${selectedClass.title || selectedClass.name}*`
                      );
                      window.open(`https://wa.me/6281234567890?text=${text}`, '_blank');
                    }}
                    style={{
                      flex: 1,
                      background: '#10b981',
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
                    <GraduationCap size={20} /> Daftar Kelas Sekarang
                  </button>
                  <button
                    onClick={() => setSelectedClass(null)}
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