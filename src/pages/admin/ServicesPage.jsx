import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, Edit2, Trash2, X, Image as ImageIcon, Upload, Sparkles, Tag, Check } from 'lucide-react';
import { compressImageFile, PERINTILAN_PRESETS, PERINTILAN_TEMPLATES, cleanNameFromFile } from '../../utils/imageUtils';

export default function ServicesAdminPage() {
  const { services = [], addService, updateService, deleteService } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [delConfirm, setDelConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [compressingItems, setCompressingItems] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: 'Bridal',
    image: '',
    imageFileName: '',
    description: '',
    items: [],
  });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      price: '',
      category: 'Bridal',
      image: '',
      imageFileName: '',
      description: '',
      items: [],
    });
    setShowModal(true);
  };

  const handleOpenEdit = (srv) => {
    setEditingId(srv.id);
    const existingItems = Array.isArray(srv.items)
      ? srv.items.map((item) => (typeof item === 'string' ? { name: item, image: '' } : item))
      : [];

    setFormData({
      name: srv.name || '',
      price: srv.price || '',
      category: srv.category || 'Umum',
      image: srv.image || '',
      imageFileName: srv.image ? 'Gambar tersimpan' : '',
      description: srv.description || '',
      items: existingItems,
    });
    setShowModal(true);
  };

  // Upload Foto Utama + kompresi otomatis + langsung siapkan slot perintilan
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    try {
      const res = await compressImageFile(file, { maxWidth: 1200, maxHeight: 1500, quality: 0.82 });
      setFormData((prev) => ({
        ...prev,
        image: res.dataUrl,
        imageFileName: `${file.name} (${res.sizeKB} KB)`,
        items: prev.items.length > 0 ? prev.items : [{ name: '', image: '' }],
      }));
      showToast('Foto dimuat! Silakan tambahkan perintilan paket di bawah.');
    } catch (err) {
      showToast(err.message || 'Gagal memproses foto.', 'error');
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  };

  const addPresetItem = (presetName) => {
    setFormData((prev) => {
      const exists = prev.items.some((i) => i.name.trim().toLowerCase() === presetName.toLowerCase());
      if (exists) return prev;
      const emptyIdx = prev.items.findIndex((i) => !i.name.trim() && !i.image);
      if (emptyIdx !== -1) {
        const next = [...prev.items];
        next[emptyIdx] = { ...next[emptyIdx], name: presetName };
        return { ...prev, items: next };
      }
      return { ...prev, items: [...prev.items, { name: presetName, image: '' }] };
    });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const handleItemFileChange = async (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await compressImageFile(file, { maxWidth: 640, maxHeight: 640, quality: 0.78 });
      handleItemChange(index, 'image', res.dataUrl);
      showToast(`Foto item dikompresi (${res.sizeKB} KB).`);
    } catch (err) {
      showToast(err.message || 'Gagal memproses foto item.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleBulkItemUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setCompressingItems(true);
    try {
      const added = [];
      for (const file of files) {
        const res = await compressImageFile(file, { maxWidth: 640, maxHeight: 640, quality: 0.78 });
        added.push({ name: cleanNameFromFile(file.name), image: res.dataUrl });
      }
      setFormData((prev) => ({
        ...prev,
        items: [...prev.items.filter((i) => i.name.trim() || i.image), ...added],
      }));
      showToast(`${added.length} foto perintilan berhasil ditambahkan!`);
    } catch (err) {
      showToast(err.message || 'Gagal memproses foto perintilan.', 'error');
    } finally {
      setCompressingItems(false);
      e.target.value = '';
    }
  };

  const applyServiceTemplate = () => {
    const templateKey = Object.keys(PERINTILAN_TEMPLATES).find((k) =>
      `${formData.name} ${formData.category}`.toLowerCase().includes(k.split(' ')[0].toLowerCase())
    ) || 'Modern Bridal';
    const template = PERINTILAN_TEMPLATES[templateKey];
    setFormData((prev) => {
      const existing = new Set(prev.items.map((i) => i.name.trim().toLowerCase()).filter(Boolean));
      const next = template
        .filter((t) => !existing.has(t.name.toLowerCase()))
        .map((t) => ({ name: t.name, image: '' }));
      return {
        ...prev,
        items: [...prev.items.filter((i) => i.name.trim() || i.image), ...next],
      };
    });
    showToast(`Perintilan "${templateKey}" otomatis diisi!`);
  };

  const addItemSlot = () => {
    setFormData({ ...formData, items: [...formData.items, { name: '', image: '' }] });
  };

  const removeItemSlot = (index) => {
    setFormData({ ...formData, items: formData.items.filter((_, i) => i !== index) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      showToast('Nama layanan dan harga wajib diisi!', 'error');
      return;
    }

    setLoading(true);
    const cleanedItems = formData.items
      .filter((item) => item.name.trim() !== '')
      .map((item) => ({
        name: item.name.trim(),
        image: item.image || formData.image,
      }));

    const payload = {
      name: formData.name,
      price: formData.price,
      category: formData.category,
      image: formData.image,
      description: formData.description,
      items: cleanedItems,
    };

    const res = editingId ? await updateService(editingId, payload) : await addService(payload);
    setLoading(false);

    if (res?.success) {
      showToast(editingId ? 'Layanan berhasil diperbarui!' : 'Layanan berhasil ditambahkan!');
      setShowModal(false);
    } else {
      showToast(res?.error || 'Gagal menyimpan data.', 'error');
    }
  };

  const handleDelete = async (id) => {
    setLoading(true);
    const res = await deleteService(id);
    setLoading(false);
    if (res?.success) {
      setDelConfirm(null);
      showToast('Layanan berhasil dihapus!');
    } else {
      showToast(res?.error || 'Gagal menghapus layanan.', 'error');
    }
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
          <h1 className="admin-page-title">Manajemen Layanan</h1>
          <p className="admin-page-sub">{services.length} layanan terdaftar</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} /> Tambah Layanan
        </button>
      </div>

      <div className="admin-panel-card">
        {services.length === 0 ? (
          <p className="empty-state-text">Belum ada data layanan.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Foto</th>
                  <th>Nama Layanan</th>
                  <th>Kategori</th>
                  <th>Harga</th>
                  <th>Perintilan</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {services.map((srv) => (
                  <tr key={srv.id}>
                    <td>
                      {srv.image ? (
                        <img src={srv.image} alt={srv.name} style={{ width: '5.2rem', height: '5.2rem', borderRadius: '0.8rem', objectFit: 'cover' }} />
                      ) : (
                        <div className="table-img-placeholder"><ImageIcon size={20} /></div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, fontSize: '1.45rem' }}>{srv.name}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '30rem' }}>
                        {srv.description || 'Tidak ada deskripsi'}
                      </div>
                    </td>
                    <td><span className="badge badge-pending">{srv.category || 'Umum'}</span></td>
                    <td style={{ fontWeight: 700, color: 'var(--gold)' }}>
                      Rp {Number(srv.price || 0).toLocaleString('id-ID')}
                    </td>
                    <td>
                      <span className="mini-tag">{Array.isArray(srv.items) ? srv.items.length : 0} item</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
                        <button className="btn-icon-ghost" onClick={() => handleOpenEdit(srv)} aria-label="Edit">
                          <Edit2 size={15} />
                        </button>
                        <button className="btn-icon-danger" onClick={() => setDelConfirm(srv)} aria-label="Hapus">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => !loading && setShowModal(false)}>
          <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editingId ? 'Edit Layanan' : 'Tambah Layanan Baru'}</h2>
              <button className="modal-close" onClick={() => !loading && setShowModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="admin-form-stack">
              <div className="form-group">
                <label className="form-label">Nama Layanan *</label>
                <input
                  className="form-input"
                  type="text"
                  required
                  placeholder="Contoh: Jawa Make Up"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Harga (IDR) *</label>
                  <input
                    className="form-input"
                    type="number"
                    required
                    placeholder="500000"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Kategori</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="Tradisional / Modern"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Foto Utama Layanan / Pengantin *</label>
                <label className={`upload-dropzone ${formData.image ? 'has-image' : ''}`}>
                  <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
                  {formData.image ? (
                    <div className="upload-preview-row">
                      <img src={formData.image} alt="Preview" className="upload-preview-img" />
                      <div className="upload-preview-info">
                        <strong>{compressing ? 'Mengompresi...' : 'Foto layanan siap!'}</strong>
                        <span>{formData.imageFileName || 'Ketuk untuk ganti foto'}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="upload-empty-inner">
                      <Upload size={26} />
                      <strong>{compressing ? 'Mengompresi foto...' : 'Pilih Foto dari HP / Laptop'}</strong>
                      <span>Otomatis dikompresi agar cepat dimuat</span>
                    </div>
                  )}
                </label>
              </div>

              <div className="form-group">
                <label className="form-label">Deskripsi</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  style={{ minHeight: '7rem' }}
                  placeholder="Deskripsi singkat..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              {/* Perintilan / Aksesoris Paket dengan preset 1x klik & upload banyak foto */}
              <div className={`perintilan-builder ${formData.image ? 'highlighted' : ''}`}>
                <div className="perintilan-builder-head">
                  <div>
                    <h3><Sparkles size={16} /> Printilan / Aksesoris Paket</h3>
                    <p>Pilih otomatis, upload beberapa foto sekaligus, atau tambahkan perintilan sendiri.</p>
                  </div>
                </div>

                <div className="perintilan-quick-actions">
                  <button type="button" className="btn-add-chip" onClick={applyServiceTemplate}>
                    <Sparkles size={14} /> Isi Otomatis
                  </button>
                  <label className="btn-add-chip green" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> {compressingItems ? 'Memproses...' : 'Upload Foto (Bisa Banyak)'}
                    <input type="file" accept="image/*" multiple onChange={handleBulkItemUpload} style={{ display: 'none' }} />
                  </label>
                  <button type="button" className="btn-add-chip neutral" onClick={addItemSlot}>
                    <Plus size={14} /> Tambah Sendiri
                  </button>
                </div>

                <div className="preset-chips-wrap">
                  {PERINTILAN_PRESETS.map((p) => {
                    const active = formData.items.some((i) => i.name.trim().toLowerCase() === p.name.toLowerCase());
                    return (
                      <button
                        key={p.name}
                        type="button"
                        className={`preset-chip ${active ? 'active' : ''}`}
                        onClick={() => addPresetItem(p.name)}
                      >
                        {active ? <Check size={12} /> : <Tag size={12} />}
                        {p.name}
                      </button>
                    );
                  })}
                </div>

                {formData.items.length > 0 && (
                  <div className="perintilan-list">
                    {formData.items.map((item, index) => (
                      <div key={index} className="perintilan-row">
                        <div className="perintilan-row-bottom">
                          <input
                            className="form-input"
                            placeholder={`Nama item ${index + 1} (misal: Siger / Baju Akad)`}
                            value={item.name}
                            onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                          />
                          <label className="perintilan-photo-btn">
                            {item.image ? <img src={item.image} alt="Item" /> : <><ImageIcon size={14} /><span>Foto</span></>}
                            <input type="file" accept="image/*" onChange={(e) => handleItemFileChange(index, e)} style={{ display: 'none' }} />
                          </label>
                          <button type="button" className="btn-icon-danger" onClick={() => removeItemSlot(index)} aria-label="Hapus">
                            <X size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={loading || compressing}>
                  {loading ? 'Menyimpan...' : 'Simpan Layanan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {delConfirm && (
        <div className="modal-overlay" onClick={() => setDelConfirm(null)}>
          <div className="modal" style={{ maxWidth: '42rem' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Hapus Layanan?</h2>
              <button className="modal-close" onClick={() => setDelConfirm(null)}><X size={18} /></button>
            </div>
            <p style={{ color: 'var(--text-soft)', fontSize: '1.4rem', marginBottom: '2.5rem' }}>
              Apakah kamu yakin ingin menghapus layanan <strong>{delConfirm.name}</strong>?
            </p>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setDelConfirm(null)}>Batal</button>
              <button className="btn btn-danger" onClick={() => handleDelete(delConfirm.id)} disabled={loading}>
                {loading ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
