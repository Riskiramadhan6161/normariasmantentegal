import { Sparkles, ArrowRight } from 'lucide-react';
import { useReveal } from '../hooks/useReveal';

const heroStats = [
  { num: '10+', lbl: 'Tahun Pengalaman' },
  { num: '500+', lbl: 'Klien Puas' },
  { num: '5★', lbl: 'Rating Klien' },
];

export default function HeroSection() {
  useReveal();

  const scrollTo = (id) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="hero" id="home">
      <div className="hero-overlay" />
      <div className="hero-fade-bottom" />

      <div className="hero-content">
        <div className="hero-text-wrap">
          <div className="hero-eyebrow reveal visible">
            <Sparkles size={14} />
            Professional Makeup Artist
          </div>

          <h1 className="reveal visible">
            Buat Cantik<br />
            Hari Bahagia <em>Kamu</em>
          </h1>

          <p className="reveal visible">
            Sebagai MUA profesional, Norma hadir untuk menciptakan penampilan
            sempurna di setiap momen spesial — pernikahan, wisuda, dan acara
            istimewa kamu.
          </p>

          <div className="hero-buttons reveal visible">
            <button className="btn btn-primary" onClick={() => scrollTo('#contact')}>
              Pesan Sekarang <ArrowRight size={16} />
            </button>
            <button className="btn btn-outline" onClick={() => scrollTo('#gallery')}>
              Lihat Galeri
            </button>
          </div>

          {/* Statistik ringkas khusus HP / tablet */}
          <div className="hero-stats-mobile">
            {heroStats.map((s) => (
              <div key={s.lbl} className="hero-stat-mobile">
                <span className="hero-stat-num">{s.num}</span>
                <span className="hero-stat-lbl">{s.lbl}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating stats — desktop */}
      <div className="hero-stats">
        {heroStats.map((s) => (
          <div key={s.lbl} className="hero-stat">
            <span className="hero-stat-num">{s.num}</span>
            <span className="hero-stat-lbl">{s.lbl}</span>
          </div>
        ))}
      </div>

      <div className="hero-scroll-indicator" onClick={() => scrollTo('#about')} style={{ cursor: 'pointer' }}>
        <span>Scroll</span>
        <div className="hero-scroll-line" />
      </div>
    </section>
  );
}
