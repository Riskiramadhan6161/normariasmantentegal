import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Settings, Menu, X } from 'lucide-react';

// Layanan & Kelas = pindah halaman (to)
// Tentang Kami, Galeri, Ulasan, Kontak = scroll ke section di Home (hash)
const navLinks = [
  { label: 'Home',         to: '/' },
  { label: 'Tentang Kami', hash: '#about' },
  { label: 'Galeri',       hash: '#gallery' },
  { label: 'Layanan',      to: '/services' },
  { label: 'Kelas',        to: '/classes' },
  { label: 'Ulasan',       hash: '#reviews' },
  { label: 'Kontak',       hash: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 768) setMenuOpen(false);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Setelah pindah ke Home dengan hash, scroll ke section tujuan
  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      const timer = setTimeout(() => {
        const el = document.querySelector(location.hash);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [location.pathname, location.hash]);

  const handleHashClick = (hash) => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      // Pindah ke Home tanpa reload halaman; scroll ditangani useEffect di atas
      navigate('/' + hash);
    } else {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      navigate('/' + hash, { replace: true });
    }
  };

  const isActive = (link) => {
    if (link.to) {
      return link.to === '/'
        ? location.pathname === '/' && !location.hash
        : location.pathname === link.to;
    }
    return location.pathname === '/' && location.hash === link.hash;
  };

  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
      <Link
        to="/"
        className="navbar-logo"
        onClick={() => {
          setMenuOpen(false);
          window.scrollTo(0, 0);
        }}
      >
        Norma<span>Rias</span>
      </Link>

      <div className={`navbar-nav${menuOpen ? ' open' : ''}`}>
        {navLinks.map((link) =>
          link.to ? (
            <Link
              key={link.label}
              to={link.to}
              className={isActive(link) ? 'active' : ''}
              onClick={() => {
                setMenuOpen(false);
                window.scrollTo(0, 0);
              }}
            >
              {link.label}
            </Link>
          ) : (
            <a
              key={link.label}
              href={link.hash}
              className={isActive(link) ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault();
                handleHashClick(link.hash);
              }}
            >
              {link.label}
            </a>
          )
        )}
      </div>

      <div className="navbar-extra">
        <Link to="/admin" className="navbar-admin-btn">
          <Settings size={14} />
          Admin
        </Link>
        <button
          className="hamburger"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </nav>
  );
}