import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard, Scissors, ClipboardList, Images,
  GraduationCap, Settings, LogOut, Home, ChevronRight, Menu, X,
} from 'lucide-react';
import { useEffect, useState } from 'react';

const navGroups = [
  {
    label: 'Menu',
    items: [
      { path: '/admin/dashboard', icon: <LayoutDashboard size={17} />, label: 'Dashboard' },
    ],
  },
  {
    label: 'Kelola Konten',
    items: [
      { path: '/admin/gallery',   icon: <Images size={17} />,          label: 'Galeri Pengantin' },
      { path: '/admin/services',  icon: <Scissors size={17} />,        label: 'Manajemen Layanan' },
      { path: '/admin/classes',   icon: <GraduationCap size={17} />,   label: 'Manajemen Kelas' },
      { path: '/admin/orders',    icon: <ClipboardList size={17} />,   label: 'Manajemen Pesanan' },
    ],
  },
  {
    label: 'Pengaturan',
    items: [
      { path: '/admin/settings',  icon: <Settings size={17} />,        label: 'WhatsApp & Bisnis' },
    ],
  },
];

const mobileQuickTabs = [
  { path: '/admin/dashboard', icon: <LayoutDashboard size={19} />, label: 'Home' },
  { path: '/admin/gallery',   icon: <Images size={19} />,          label: 'Galeri' },
  { path: '/admin/services',  icon: <Scissors size={19} />,        label: 'Layanan' },
  { path: '/admin/orders',    icon: <ClipboardList size={19} />,   label: 'Pesanan' },
];

export default function AdminLayout() {
  const { isAdmin, loading, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isAdmin) {
      navigate('/admin/login');
    }
  }, [isAdmin, loading, navigate]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#07090f',
        color: '#d4a843',
        fontSize: '1.6rem',
      }}>
        Memuat Panel Admin...
      </div>
    );
  }

  if (!isAdmin) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const allItems = navGroups.flatMap((g) => g.items);
  const currentNav = allItems.find((n) => location.pathname === n.path);

  return (
    <div className="admin-layout">
      {/* Backdrop drawer mobile */}
      {drawerOpen && (
        <div
          className="admin-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* ── Sidebar (Desktop fixed, Mobile slide-in drawer) ── */}
      <aside className={`admin-sidebar${drawerOpen ? ' open' : ''}`}>
        <div className="admin-sidebar-logo">
          <div>
            <div className="admin-sidebar-brand">Norma<span>Rias</span></div>
            <div className="admin-sidebar-tag">✦ Admin Panel</div>
          </div>
          <button
            type="button"
            className="admin-drawer-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Tutup menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="admin-nav-section">{group.label}</div>
              {group.items.map((item) => (
                <button
                  key={item.path}
                  className={`admin-nav-item${location.pathname === item.path ? ' active' : ''}`}
                  onClick={() => navigate(item.path)}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
          ))}

          <div className="admin-nav-sep" />

          <button className="admin-nav-item" onClick={() => navigate('/')}>
            <Home size={17} /> Lihat Website
          </button>
          <button
            className="admin-nav-item"
            onClick={handleLogout}
            style={{ color: 'var(--danger)' }}
          >
            <LogOut size={17} /> Keluar
          </button>
        </nav>
      </aside>

      {/* ── Main ── */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu admin"
            >
              <Menu size={22} />
            </button>
            <div className="admin-breadcrumb">
              <span className="admin-breadcrumb-root">Admin</span>
              <ChevronRight size={14} color="var(--text-muted)" />
              <span className="admin-breadcrumb-cur">{currentNav?.label || '—'}</span>
            </div>
          </div>
          <button
            className="btn btn-sm btn-ghost"
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <LogOut size={14} /> <span className="hide-xs">Keluar</span>
          </button>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>

      {/* Bottom Tab Bar khusus Admin di HP */}
      <nav className="admin-bottom-nav" aria-label="Navigasi cepat admin">
        {mobileQuickTabs.map((tab) => (
          <button
            key={tab.path}
            type="button"
            className={location.pathname === tab.path ? 'active' : ''}
            onClick={() => navigate(tab.path)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
        <button type="button" onClick={() => setDrawerOpen(true)}>
          <Menu size={19} />
          <span>Lainnya</span>
        </button>
      </nav>
    </div>
  );
}
