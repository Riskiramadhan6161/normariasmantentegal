import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import './App.css';

import Navbar          from './components/Navbar';
import ServicesSection from './components/ServicesSection';
import ClassesSection  from './components/ClassesSection';

import HomePage         from './pages/HomePage';
import LoginPage        from './pages/LoginPage';
import AdminLayout      from './pages/AdminLayout';
import DashboardPage    from './pages/admin/DashboardPage';
import ServicesPage     from './pages/admin/ServicesPage';
import OrdersPage       from './pages/admin/OrdersPage';
import ClassesAdminPage from './pages/admin/ClassesAdminPage';
import SettingsPage     from './pages/admin/SettingsPage';

// Halaman publik terpisah: Navbar + isi section
function PublicPage({ children }) {
  // Pastikan scroll tidak terkunci oleh CSS global (overflow: hidden, height: 100vh, dll.)
  useEffect(() => {
    const els = [document.documentElement, document.body, document.getElementById('root')];
    const prev = els.map((el) => (el ? [el.style.overflow, el.style.height] : null));
    els.forEach((el) => {
      if (!el) return;
      el.style.overflowY = 'auto';
      el.style.overflowX = 'hidden';
      el.style.height = 'auto';
    });
    window.scrollTo(0, 0);
    return () => {
      els.forEach((el, i) => {
        if (!el || !prev[i]) return;
        el.style.overflow = prev[i][0];
        el.style.height = prev[i][1];
      });
    };
  }, []);

  return (
    <>
      <Navbar />
      <main style={{ minHeight: '100vh', paddingTop: '80px' }}>
        {children}
      </main>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<PublicPage><ServicesSection /></PublicPage>} />
          <Route path="/classes"  element={<PublicPage><ClassesSection /></PublicPage>} />

          {/* Admin Auth */}
          <Route path="/admin"       element={<Navigate to="/admin/login" replace />} />
          <Route path="/admin/login" element={<LoginPage />} />

          {/* Admin Protected */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="services"  element={<ServicesPage />} />
            <Route path="classes"   element={<ClassesAdminPage />} />
            <Route path="orders"    element={<OrdersPage />} />
            <Route path="settings"  element={<SettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}