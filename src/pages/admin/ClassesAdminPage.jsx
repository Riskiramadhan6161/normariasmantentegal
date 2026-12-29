import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, Edit2, Trash2, X, Image as ImageIcon, Clock, Users, Upload, Sparkles } from 'lucide-react';
import { compressImageFile } from '../../utils/imageUtils';

export default function ClassesAdminPage() {
  const { classes = [], addClass, updateClass, deleteClass } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [delConfirm, setDelConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    duration: '',
    quota: '',
    schedule: '',
    includes: '',
    level: 'Pemula',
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
      duration: '',
      quota: '',
      schedule: '',
      includes: '',
      level: 'Pemula',
      image: '',
      imageFileName: '',
      description: '',
      items: [{ name: '', image: '' }],
    });
    setShowModal(true);
  };

  const handleOpenEdit = (cls) => {
    setEditingId(cls.id);
    const existingItems = Array.isArray(cls.items) && cls.items.length > 0
      ? cls.items.map((item) => (typeof item === 'string' ? { name: item, image: '' } : item))
      : [{ name: '', image: '' }];

    setFormData({
      name: cls.name || '',
      price: cls.price || '',
      duration: cls.duration || '',
      quota: cls.quota || '',
      schedule: cls.schedule || '',
      includes: cls.includes || '',
      level: cls.level || 'Pemula',
      image: cls.image || '',
      imageFileName: cls.image ? 'Gambar tersimpan' : '',
      description: cls.description || '',
      items: existingItems,
    });
    setShowModal(true);
  };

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
      }));
      showToast('Foto kelas berhasil dikompresi.');
    } catch (err) {
      showToast(err.message || 'Gagal memproses foto.', 'error');
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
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
      showToast(`Foto fasilitas dikompresi (${res.sizeKB} KB).`);
    } catch (err) {
      showToast(err.message || 'Gagal memproses foto fasilitas.', 'error');
    } finally {
      e.target.value = '';
    }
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
      showToast('Nama kelas dan harga wajib diisi!', 'error');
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
      duration: formData.duration,
      schedule: formData.schedule,
      quota: formData.quota,
      level: formData.level,
      includes: formData.includes,
      description: formData.description,
      image: formData.image,
      items: cleanedItems,
    };

    const res = editingId ? await updateClass(editingId, payload) : await addClass(payload);
    setLoading(false);

    if (res?.success) {
      showToast(editingId ? 'Kelas berhasil diperbarui!' : 'Kelas berhasil ditambahkan!');
      setShowModal(false);
    } else {
      showToast(res?.error || 'Gagal menyimpan data.', 'error');
    }
  };

  const handleDelete = async (id) => {
    setLoading(true);
    const res = await deleteClass(id);
    setLoading(false);
    if (res?.success) {
      setDelConfirm(null);
      showToast('Kelas berhasil dihapus!');
    } else {
      showToast(res?.error || 'Gagal menghapus kelas.', 'error');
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
          <h1 className="admin-page-title">Manajemen Kelas Makeup</h1>
          <p className="admin-page-sub">{classes.length} kelas terdaftar</p>
        </div>
        <button className="btn btn-success" onClick={handleOpenAdd}>
          <Plus size={18} /> Tambah Kelas
        </button>
      </div>

      <div className="admin-panel-card">
        {classes.length === 0 ? (
          <p className="empty-state-text">Belum ada data kelas.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Foto</th>
                  <th>Nama Kelas</th>
                  <th>Info / Durasi</th>
                  <th>Harga</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {classes.map((cls) => (
                  <tr key={cls.id}>
                    <td>
                      {cls.image ? (
                        <img src={cls.image} alt={cls.name} style={{ width: '5.2rem', height: '5.2rem', borderRadius: '0.8rem', objectFit: 'cover' }} />
                      ) : (
                        <div className="table-img-placeholder"><ImageIcon size={20} /></div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, fontSize: '1.45rem' }}>{cls.name}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '1.25rem' }}>{cls.description || 'Tidak ada deskripsi'}</div>
                    </td>
                    <td style={{ color: 'var(--text-soft)', fontSize: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Clock size={14} /> {cls.duration || '-'}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.3rem' }}><Users size={14} /> Maks {cls.quota || '-'} orang</div>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--success)' }}>
                      Rp {Number(cls.price || 0).toLocaleString('id-ID')}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
                        <button className="btn-icon-ghost" onClick={() => handleOpenEdit(cls)} aria-label="Edit">
                          <Edit2 size={15} />
                        </button>
                        <button className="btn-icon-danger" onClick={() => setDelConfirm(cls)} aria-label="Hapus">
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
              <h2 className="modal-title">{editingId ? 'Edit Kelas Makeup' : 'Tambah Kelas Baru'}</h2>
              <button className="modal-close" onClick={() => !loading && setShowModal(false)}><X size={18} /></button>
            </div>

            <form onSubmit={handleSubmit} className="admin-form-stack">
              <div className="form-group">
                <label className="form-label">Nama Kelas *</label>
                <input
                  className="form-input"
                  type="text"
                  required
                  placeholder="Contoh: Basic Make Up Jawa"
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
                    placeholder="300000"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Durasi</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="Contoh: 2 Jam"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Kuota Maksimal</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="Contoh: 10"
                    value={formData.quota}
                    onChange={(e) => setFormData({ ...formData, quota: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Jadwal</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="Setiap Sabtu, 09.00 WIB"
                    value={formData.schedule}
                    onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Level</label>
                  <select
                    className="form-select"
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                  >
                    <option value="Pemula">Pemula</option>
                    <option value="Menengah">Menengah</option>
                    <option value="Profesional">Profesional</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Fasilitas Termasuk</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="Alat Praktek & Snack"
                    value={formData.includes}
                    onChange={(e) => setFormData({ ...formData, includes: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Foto Utama Kelas *</label>
                <label className={`upload-dropzone ${formData.image ? 'has-image' : ''}`}>
                  <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
                  {formData.image ? (
                    <div className="upload-preview-row">
                      <img src={formData.image} alt="Preview" className="upload-preview-img" />
                      <div className="upload-preview-info">
                        <strong>{compressing ? 'Mengompresi...' : 'Foto kelas siap!'}</strong>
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
                <label className="form-label">Deskripsi Kelas</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  style={{ minHeight: '7rem' }}
                  placeholder="Deskripsi materi kelas..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="perintilan-builder">
                <div className="perintilan-builder-head">
                  <div>
                    <h3 style={{ color: 'var(--success)' }}><Sparkles size={16} /> Fasilitas & Fitur Kelas</h3>
                    <p>Tambahkan nama & foto fasilitas yang didapat peserta.</p>
                  </div>
                  <button type="button" className="btn-add-chip green" onClick={addItemSlot}>
                    <Plus size={14} /> Tambah
                  </button>
                </div>

                <div className="perintilan-list">
                  {formData.items.map((item, index) => (
                    <div key={index} className="perintilan-row">
                      <div className="perintilan-row-bottom">
                        <input
                          className="form-input"
                          placeholder={`Nama fasilitas ${index + 1} (misal: Sertifikat)`}
                          value={item.name}
                          onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                        />
                        <label className="perintilan-photo-btn">
                          {item.image ? <img src={item.image} alt="Item" /> : <><ImageIcon size={14} /><span>Foto</span></>}
                          <input type="file" accept="image/*" onChange={(e) => handleItemFileChange(index, e)} style={{ display: 'none' }} />
                        </label>
                        {formData.items.length > 1 && (
                          <button type="button" className="btn-icon-danger" onClick={() => removeItemSlot(index)} aria-label="Hapus">
                            <X size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Batal</button>
                <button type="submit" className="btn btn-success" disabled={loading || compressing}>
                  {loading ? 'Menyimpan...' : 'Simpan Kelas'}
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
              <h2 className="modal-title">Hapus Kelas?</h2>
              <button className="modal-close" onClick={() => setDelConfirm(null)}><X size={18} /></button>
            </div>
            <p style={{ color: 'var(--text-soft)', fontSize: '1.4rem', marginBottom: '2.5rem' }}>
              Apakah kamu yakin ingin menghapus kelas <strong>{delConfirm.name}</strong>?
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
