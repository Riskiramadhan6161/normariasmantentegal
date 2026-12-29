import React from 'react';
import { useApp } from '../../context/AppContext';
import { Scissors, ClipboardList, Clock, CheckCircle, GraduationCap, Images } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { normalizeStatus } from '../../utils/imageUtils';

const statusBadge = (s) => {
  const normalized = normalizeStatus(s);
  const map = {
    Pending: 'badge-pending',
    Diproses: 'badge-process',
    Selesai: 'badge-done',
    Dibatalkan: 'badge-cancel',
  };
  return <span className={`badge ${map[normalized] || 'badge-pending'}`}>{normalized}</span>;
};

export default function DashboardPage() {
  const context = useApp() || {};
  const services = context.services || [];
  const orders = context.orders || [];
  const classes = context.classes || [];
  const gallery = context.gallery || [];
  const navigate = useNavigate();

  const pending = orders.filter((o) => normalizeStatus(o?.status) === 'Pending').length;
  const done    = orders.filter((o) => normalizeStatus(o?.status) === 'Selesai').length;

  const stats = [
    {
      num: gallery.length,
      lbl: 'Foto Galeri',
      icon: <Images size={24} color="#07090f" />,
      bg: 'linear-gradient(135deg, #e8c67a, #d4a843)',
      path: '/admin/gallery',
    },
    {
      num: services.length,
      lbl: 'Total Layanan',
      icon: <Scissors size={24} color="#07090f" />,
      bg: 'linear-gradient(135deg, #d4a843, #b38728)',
      path: '/admin/services',
    },
    {
      num: classes.length,
      lbl: 'Total Kelas',
      icon: <GraduationCap size={24} color="#07090f" />,
      bg: 'linear-gradient(135deg, #c97b8f, #a0506a)',
      path: '/admin/classes',
    },
    {
      num: orders.length,
      lbl: 'Total Pesanan',
      icon: <ClipboardList size={24} color="#fff" />,
      bg: 'linear-gradient(135deg, #9baee6, #6a7dbf)',
      path: '/admin/orders',
    },
    {
      num: pending,
      lbl: 'Pesanan Pending',
      icon: <Clock size={24} color="#07090f" />,
      bg: 'linear-gradient(135deg, #f0a040, #c07820)',
      path: '/admin/orders',
    },
    {
      num: done,
      lbl: 'Pesanan Selesai',
      icon: <CheckCircle size={24} color="#fff" />,
      bg: 'linear-gradient(135deg, #4caf7d, #2e8a58)',
      path: '/admin/orders',
    },
  ];

  const recentOrders = [...orders].slice(0, 6);

  return (
    <div className="admin-page-wrap">
      <div className="admin-section-header">
        <div>
          <h1 className="admin-page-title">Selamat Datang!</h1>
          <p className="admin-page-sub">
            Kelola galeri & perintilan pengantin, layanan, kelas, dan pesanan Norma Rias.
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/admin/gallery')}>
          + Upload Foto Pengantin
        </button>
      </div>

      {/* Grid Statistik */}
      <div className="stats-grid">
        {stats.map((s) => (
          <div key={s.lbl} className="stat-card" onClick={() => navigate(s.path)}>
            <div className="stat-icon" style={{ background: s.bg }}>
              {s.icon}
            </div>
            <div className="stat-info">
              <div className="num">{s.num}</div>
              <div className="lbl">{s.lbl}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Pesanan Terbaru */}
      <div className="admin-panel-card">
        <div className="admin-section-header" style={{ marginBottom: '1.8rem' }}>
          <div>
            <h2 className="admin-section-title">Pesanan Terbaru</h2>
            <p className="admin-section-sub">6 pesanan terakhir yang masuk</p>
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/admin/orders')}>
            Lihat Semua
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <p className="empty-state-text" style={{ padding: '2.5rem 0' }}>
            Belum ada pesanan masuk.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Layanan</th>
                  <th>Tanggal Acara</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o, idx) => (
                  <tr key={o.id || idx}>
                    <td style={{ fontWeight: 600 }}>{o.nama || o.name || o.customer_name || '—'}</td>
                    <td style={{ color: 'var(--text-soft)' }}>{o.service || o.layanan || o.service_title || '—'}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{o.date || o.tanggal_acara || o.event_date || '—'}</td>
                    <td>{statusBadge(o.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
