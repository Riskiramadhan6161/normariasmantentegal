import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Star, X } from 'lucide-react';
import { useStaggerReveal } from '../hooks/useReveal';

export default function ReviewsSection() {
  const { reviews, addReview, services } = useApp();
  useStaggerReveal([reviews.length]);

  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', service: '', rating: 5, comment: '' });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const avgRating = useMemo(() => {
    if (!reviews.length) return '5.0';
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.comment) return;

    setIsSubmitting(true);
    const res = await addReview(form);
    setIsSubmitting(false);

    if (res?.success) {
      setSubmitted(true);
      setTimeout(() => {
        setModal(false);
        setSubmitted(false);
        setForm({ name: '', service: '', rating: 5, comment: '' });
      }, 2200);
    } else {
      alert('Gagal mengirim ulasan: ' + (res?.error || 'Terjadi kesalahan pada server'));
    }
  };

  return (
    <section className="reviews-section" id="reviews">
      <div className="section-container">
        <div className="reviews-header reveal">
          <div>
            <h2 className="section-title reviews-title">Kata <span>Mereka</span></h2>
            <p className="reviews-sub">
              Cerita bahagia dari para klien Norma Rias.
            </p>
            {reviews.length > 0 && (
              <div className="rating-summary-pill">
                <Star size={15} fill="currentColor" />
                <strong>{avgRating}</strong>
                <span>dari {reviews.length} ulasan</span>
              </div>
            )}
          </div>
          <button className="btn btn-primary" onClick={() => setModal(true)}>
            <Star size={16} fill="currentColor" /> Beri Ulasan
          </button>
        </div>

        {reviews.length === 0 ? (
          <p className="empty-state-text">
            Belum ada ulasan. Jadilah yang pertama memberikan ulasan!
          </p>
        ) : (
          <div className="reviews-grid">
            {reviews.map((r) => (
              <article key={r.id} className="review-card reveal visible">
                <div className="review-stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={15} fill={i < r.rating ? 'currentColor' : 'none'} />
                  ))}
                </div>
                <p className="review-comment">"{r.comment || r.komentar}"</p>
                <div className="review-author">
                  <div className="review-avatar">
                    {(r.name || r.nama || 'A').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="review-name">{r.name || r.nama}</div>
                    <div className="review-role">{r.service || r.role || 'Pelanggan'}</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => !isSubmitting && setModal(false)}>
          <div className="modal" style={{ maxWidth: '50rem' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Beri Ulasan</h2>
              <button className="modal-close" onClick={() => !isSubmitting && setModal(false)}>
                <X size={18} />
              </button>
            </div>

            {submitted ? (
              <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  width: '8rem', height: '8rem', borderRadius: '50%',
                  background: 'rgba(212,168,67,0.12)', color: 'var(--gold)', marginBottom: '2rem',
                }}>
                  <Star size={36} fill="currentColor" />
                </div>
                <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '2.6rem', fontWeight: 700, marginBottom: '1rem' }}>
                  Terima Kasih!
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.4rem' }}>
                  Ulasan kamu sangat berarti bagi kami.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="admin-form-stack">
                <div className="form-group">
                  <label className="form-label">Nama Kamu *</label>
                  <input
                    className="form-input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Nama lengkap"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Layanan yang dipesan</label>
                  <select
                    className="form-select"
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                  >
                    <option value="">-- Bebas / Tidak spesifik --</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Rating *</label>
                  <div className="star-picker">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setForm({ ...form, rating: star })}
                        aria-label={`Beri ${star} bintang`}
                      >
                        <Star size={30} fill={form.rating >= star ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Ulasan / Komentar *</label>
                  <textarea
                    className="form-textarea"
                    value={form.comment}
                    onChange={(e) => setForm({ ...form, comment: e.target.value })}
                    placeholder="Ceritakan pengalaman kamu bersama Norma Rias..."
                    required
                    rows={4}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                  style={{ marginTop: '0.5rem', padding: '1.4rem', justifyContent: 'center', opacity: isSubmitting ? 0.7 : 1 }}
                >
                  {isSubmitting ? 'Mengirim...' : 'Kirim Ulasan'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
