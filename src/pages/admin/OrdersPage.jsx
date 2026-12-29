import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Trash2, X, ClipboardList, ChevronDown, MessageCircle } from 'lucide-react';
import { normalizeStatus } from '../../utils/imageUtils';

const STATUSES = ['Semua', 'Pending', 'Diproses', 'Selesai', 'Dibatalkan'];
const STATUS_OPTIONS = ['Pending', 'Diproses', 'Selesai', 'Dibatalkan'];

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
}

export default function OrdersAdminPage() {
  const { orders = [], updateOrderStatus, deleteOrder, openWhatsAppMessage, settings } = useApp();

  const [filter, setFilter] = useState('Semua');
  const [delConfirm, setDelConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = filter === 'Semua'
    ? orders
    : orders.filter((o) => normalizeStatus(o?.status) === filter);

  const handleStatus = async (id, status) => {
    setUpdatingId(id);
    const res = await updateOrderStatus(id, status);
    setUpdatingId(null);
    if (res?.success) showToast(`Status diperbarui ke "${status}"`);
    else showToast(res?.error || 'Gagal memperbarui status.', 'error');
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    const res = await deleteOrder(id);
    setDeletingId(null);
    if (res?.success) {
      setDelConfirm(null);
      showToast('Pesanan berhasil dihapus!');
    } else {
      showToast(res?.error || 'Gagal menghapus pesanan.', 'error');
    }
  };

  const handleReplyWa = (order) => {
    const name = order?.nama || order?.name || 'Kak';
    const service = order?.service || order?.layanan || 'layanan kami';
    const msg = `Halo ${name}! Terima kasih sudah memesan *${service}* di ${settings?.businessName || 'Norma Rias'}. Ada yang ingin kami bantu konfirmasi?`;
    openWhatsAppMessage(msg, order?.phone);
  };

  return (
    <div className="admin-page-wrap">
      {toast && (
        <div className={`toast ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}>
          {toast.msg}
        </div>
      )}

      <div className="admin-section-header">
        <div>
          <h1 className="admin-page-title">Manajemen Pesanan</h1>
          <p className="admin-page-sub">{orders.length} total pesanan masuk</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-pills-scroll" style={{ marginTop: 0 }}>
        {STATUSES.map((s) => {
          const count = s === 'Semua'
            ? orders.length
            : orders.filter((o) => normalizeStatus(o?.status) === s).length;
          return (
            <button
              key={s}
              type="button"
              className={`filter-pill ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(s)}
            >
              {s} <span className="pill-count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="admin-panel-card">
        {filtered.length === 0 ? (
          <div className="admin-empty-card" style={{ border: 'none', background: 'transparent' }}>
            <ClipboardList size={42} />
            <p>
              {filter === 'Semua' ? 'Belum ada pesanan masuk.' : `Tidak ada pesanan dengan status "${filter}".`}
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Pelanggan</th>
                  <th>Kontak</th>
                  <th>Layanan</th>
                  <th>Tgl Acara</th>
                  <th>Dipesan</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o, idx) => {
                  const name = o?.nama || o?.name || o?.customer_name || 'Tanpa Nama';
                  const email = o?.email || '—';
                  const phone = o?.phone || '—';
                  const service = o?.service || o?.layanan || o?.service_title || '—';
                  const date = o?.date || o?.tanggal_acara || o?.event_date || '—';
                  const createdAt = o?.createdAt || o?.created_at;
                  const currentStatus = normalizeStatus(o?.status);

                  return (
                    <tr key={o?.id || idx}>
                      <td style={{ color: 'var(--text-muted)' }}>{filtered.length - idx}</td>
                      <td style={{ fontWeight: 600 }}>{name}</td>
                      <td>
                        <div style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>{email}</div>
                        <div style={{ fontSize: '1.3rem', color: 'var(--gold)' }}>{phone}</div>
                      </td>
                      <td style={{ color: 'var(--gold)', fontWeight: 500 }}>{service}</td>
                      <td style={{ color: 'var(--text-soft)' }}>{date}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '1.25rem' }}>{formatDate(createdAt)}</td>
                      <td>
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                          <select
                            disabled={updatingId === o?.id}
                            value={currentStatus}
                            onChange={(e) => handleStatus(o?.id, e.target.value)}
                            className={`status-select status-${currentStatus.toLowerCase()}`}
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          <ChevronDown size={12} className="status-select-icon" />
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.6rem' }}>
                          {o?.phone && (
                            <button
                              type="button"
                              className="btn-wa-icon"
                              onClick={() => handleReplyWa(o)}
                              title="Hubungi via WhatsApp"
                              aria-label="Chat WA"
                            >
                              <MessageCircle size={15} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn-icon-danger"
                            onClick={() => setDelConfirm(o)}
                            title="Hapus Pesanan"
                            aria-label="Hapus Pesanan"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {delConfirm && (
        <div className="modal-overlay" onClick={() => setDelConfirm(null)}>
          <div className="modal" style={{ maxWidth: '42rem' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Hapus Pesanan?</h2>
              <button className="modal-close" onClick={() => setDelConfirm(null)}>
                <X size={18} />
              </button>
            </div>
            <p style={{ color: 'var(--text-soft)', fontSize: '1.4rem', marginBottom: '2.5rem' }}>
              Hapus pesanan dari <strong>{delConfirm?.nama || delConfirm?.name || 'Pelanggan'}</strong> untuk{' '}
              <strong style={{ color: 'var(--gold)' }}>{delConfirm?.service || delConfirm?.layanan || 'Layanan'}</strong>?
            </p>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setDelConfirm(null)} disabled={deletingId === delConfirm.id}>
                Batal
              </button>
              <button className="btn btn-danger" onClick={() => handleDelete(delConfirm.id)} disabled={deletingId === delConfirm.id}>
                <Trash2 size={15} /> {deletingId === delConfirm.id ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
