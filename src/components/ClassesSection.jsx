import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, Clock, Users, GraduationCap, Calendar, Sparkles } from 'lucide-react';

export default function ClassesSection() {
  const { classes, settings, openWhatsAppMessage, dbError, loading } = useApp();
  const classesList = Array.isArray(classes) ? classes : [];

  const [selectedClass, setSelectedClass] = useState(null);
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    if (selectedClass) {
      setActiveImage(selectedClass.image || '');
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [selectedClass]);

  const handleRegisterClass = (cls) => {
    const msg = [
      `Halo ${settings?.businessName || 'Norma Rias'}!`,
      `Saya berminat mendaftar kelas: *${cls.title || cls.name}*`,
      `Biaya: Rp ${Number(cls.price || 0).toLocaleString('id-ID')}`,
      cls.schedule ? `Jadwal: ${cls.schedule}` : null,
      'Mohon info ketersediaan kuota & pendaftarannya.',
    ].filter(Boolean).join('\n');

    openWhatsAppMessage(msg);
  };

  return (
    <section className="catalog-section" id="classes">
      <div className="section-container">
        <div className="catalog-header">
          <h2 className="section-title reveal visible">
            Kelas <span>Makeup</span>
          </h2>
          <div className="gold-divider reveal visible">
            <span className="gold-divider-icon">✦</span>
          </div>
          <p className="section-sub reveal visible" style={{ marginTop: '-2.5rem' }}>
            Pelajari seni rias langsung dari MUA profesional. Ketuk kartu kelas untuk
            melihat jadwal, fasilitas, dan rincian pendaftaran.
          </p>
        </div>

        {loading ? (
          <p className="empty-state-text">Memuat kelas makeup...</p>
        ) : classesList.length === 0 ? (
          <p className="empty-state-text">
            {dbError || 'Belum ada kelas yang tersedia.'}
          </p>
        ) : (
          <div className="catalog-grid">
            {classesList.map((item) => (
              <div
                key={item.id}
                className="catalog-card class-theme"
                onClick={() => setSelectedClass(item)}
              >
                <div className="catalog-card-media">
                  {item.level && (
                    <span className="catalog-badge-green">{item.level}</span>
                  )}
                  {item.image ? (
                    <img src={item.image} alt={item.title || item.name} loading="lazy" />
                  ) : (
                    <div className="catalog-no-img">Tidak ada gambar</div>
                  )}
                </div>

                <div className="catalog-card-body">
                  <div>
                    <h3 className="catalog-card-title">{item.title || item.name}</h3>
                    <p className="catalog-card-desc">
                      {item.instructor || item.description || 'Belajar teknik makeup profesional bersama Norma Rias.'}
                    </p>
                    <div className="catalog-meta-row">
                      <span><Clock size={14} /> {item.duration || '2 Jam'}</span>
                      <span><Users size={14} /> Maks {item.quota || item.maxQuota || 10} orang</span>
                    </div>
                  </div>

                  <div className="catalog-card-footer">
                    <span className="catalog-price price-green">
                      Rp {Number(item.price || 0).toLocaleString('id-ID')}
                    </span>
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedClass(item);
                      }}
                    >
                      Lihat & Daftar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Detail Kelas (Bottom-Sheet di HP) */}
      {selectedClass && (
        <div className="look-modal-overlay" onClick={() => setSelectedClass(null)}>
          <div className="look-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-grabber" />
            <button
              type="button"
              className="look-modal-close"
              onClick={() => setSelectedClass(null)}
              aria-label="Tutup"
            >
              <X size={20} />
            </button>

            <div className="look-modal-grid">
              <div className="look-modal-media">
                {activeImage ? (
                  <img src={activeImage} alt={selectedClass.title || selectedClass.name} />
                ) : (
                  <div className="catalog-no-img" style={{ minHeight: '26rem' }}>Tidak ada gambar</div>
                )}
              </div>

              <div className="look-modal-body">
                <div className="look-modal-eyebrow eyebrow-green">
                  Kelas Makeup • {selectedClass.level || 'Pemula'}
                </div>
                <h2 className="look-modal-title">{selectedClass.title || selectedClass.name}</h2>
                <div className="modal-price-tag price-green">
                  Rp {Number(selectedClass.price || 0).toLocaleString('id-ID')}
                </div>

                <div className="modal-meta-row">
                  <span className="modal-meta-chip">
                    <Clock size={15} /> {selectedClass.duration || '2 Jam'}
                  </span>
                  <span className="modal-meta-chip">
                    <Users size={15} /> Kuota: {selectedClass.quota || selectedClass.maxQuota || 10} orang
                  </span>
                  {selectedClass.schedule && (
                    <span className="modal-meta-chip">
                      <Calendar size={15} /> {selectedClass.schedule}
                    </span>
                  )}
                </div>

                <p className="look-modal-desc">
                  {selectedClass.description ||
                    'Pelajari teknik dasar hingga lanjutan rias wajah bersama instruktur MUA berpengalaman.'}
                </p>

                {selectedClass.includes && (
                  <div className="class-includes-box">
                    <strong>Termasuk:</strong> {selectedClass.includes}
                  </div>
                )}

                {(() => {
                  const classItemsList = Array.isArray(selectedClass.items) && selectedClass.items.length > 0
                    ? selectedClass.items
                    : [
                        { name: 'Sertifikat Resmi', image: selectedClass.image },
                        { name: 'Alat Praktek Lengkap', image: selectedClass.image },
                        { name: 'Modul Pembelajaran', image: selectedClass.image },
                        { name: 'Lunch & Snack', image: selectedClass.image },
                      ];

                  return (
                    <div className="look-perintilan-box">
                      <div className="look-perintilan-title title-green">
                        <Sparkles size={15} /> Fasilitas & Fitur Kelas (Geser)
                      </div>
                      <div className="item-strip-scroll">
                        {classItemsList.map((item, index) => {
                          const itemImage = typeof item === 'object' && item.image ? item.image : selectedClass.image;
                          const itemName = typeof item === 'string' ? item : item.name;
                          const isActive = itemImage && activeImage === itemImage;

                          return (
                            <button
                              key={index}
                              type="button"
                              className={`item-strip-card green ${isActive ? 'active' : ''}`}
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
                  );
                })()}

                <div className="look-modal-actions">
                  <button
                    type="button"
                    className="btn btn-success"
                    style={{ flex: 1, justifyContent: 'center', padding: '1.3rem 2rem' }}
                    onClick={() => handleRegisterClass(selectedClass)}
                  >
                    <GraduationCap size={19} /> Daftar via WhatsApp
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setSelectedClass(null)}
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
