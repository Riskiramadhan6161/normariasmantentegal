import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, Edit2, Trash2, X, Image as ImageIcon } from 'lucide-react';

export default function ServicesAdminPage() {
  const context = useApp() || {};
  const services = context.services || [];
  const addService = context.addService || (async () => ({ success: false }));
  const updateService = context.updateService || (async () => ({ success: false }));
  const deleteService = context.deleteService || (async () => ({ success: false }));

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [delConfirm, setDelConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  // State Form Utama
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: 'Umum',
    image: '',
    imageFileName: '',
    description: '',
    items: [] // Array of { name: '', image: '' }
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
      category: 'Umum',
      image: '',
      imageFileName: '',
      description: '',
      items: [{ name: '', image: '' }] // Mulai dengan 1 slot kosong
    });
    setShowModal(true);
  };

  const handleOpenEdit = (srv) => {
    setEditingId(srv.id);
    const existingItems = Array.isArray(srv.items) && srv.items.length > 0
      ? srv.items.map(item => typeof item === 'string' ? { name: item, image: srv.image } : item)
      : [{ name: '', image: '' }];

    setFormData({
      name: srv.name || '',
      price: srv.price || '',
      category: srv.category || srv.level || 'Umum',
      image: srv.image || '',
      imageFileName: srv.image ? 'Gambar_Tersimpan.png' : '',
      description: srv.description || '',
      items: existingItems
    });
    setShowModal(true);
  };

  // Upload Foto Utama Layanan
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Ukuran file maksimal 5MB!', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          image: reader.result,
          imageFileName: file.name
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Handler untuk Item Printilan
  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  };

  const handleItemFileChange = (index, e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Ukuran foto item maksimal 5MB!', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        handleItemChange(index, 'image', reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const addItemSlot = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { name: '', image: '' }]
    });
  };

  const removeItemSlot = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      showToast('Nama layanan dan harga wajib diisi!', 'error');
      return;
    }

    setLoading(true);

    // Filter item yang tidak kosong namanya
    const cleanedItems = formData.items
      .filter(item => item.name.trim() !== '')
      .map(item => ({
        name: item.name.trim(),
        image: item.image || formData.image // Fallback ke foto utama jika foto item kosong
      }));

    const payload = {
      name: formData.name,
      price: formData.price,
      category: formData.category,
      image: formData.image,
      description: formData.description,
      items: cleanedItems
    };

    let res;
    if (editingId) {
      res = await updateService(editingId, payload);
    } else {
      res = await addService(payload);
    }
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
    <div style={{ padding: '2rem' }}>
      {toast && (
        <div style={{
          position: 'fixed', top: '2rem', right: '2rem', zIndex: 9999,
          background: toast.type === 'error' ? '#ef4444' : '#10b981',
          color: '#ffffff', padding: '1rem 1.8rem', borderRadius: '0.8rem',
          boxShadow: '0 10px 25px rgba(0,0,0,0.3)', fontWeight: 600, fontSize: '1.2rem'
        }}>
          {toast.msg}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '3rem', color: '#fff', marginBottom: '0.4rem' }}>
            Manajemen Layanan
          </h1>
          <p style={{ color: '#8a94a6', fontSize: '1.4rem' }}>
            {services.length} layanan terdaftar
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          style={{
            background: 'linear-gradient(135deg, #d4a843 0%, #b38728 100%)',
            color: '#000', border: 'none', padding: '1rem 1.8rem',
            borderRadius: '0.8rem', fontWeight: 700, fontSize: '1.3rem',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.6rem'
          }}
        >
          <Plus size={18} /> Tambah Layanan
        </button>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '1.5rem', padding: '1.5rem', overflow: 'hidden'
      }}>
        {services.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#8a94a6', padding: '3rem 0', fontSize: '1.4rem' }}>
            Belum ada data layanan.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', color: '#ffffff', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', color: '#8a94a6', fontSize: '1.1rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '1.2rem' }}>Foto</th>
                  <th style={{ padding: '1.2rem' }}>Nama Layanan</th>
                  <th style={{ padding: '1.2rem' }}>Kategori</th>
                  <th style={{ padding: '1.2rem' }}>Harga</th>
                  <th style={{ padding: '1.2rem', textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {services.map((srv) => (
                  <tr key={srv.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <td style={{ padding: '1.2rem' }}>
                      {srv.image ? (
                        <img src={srv.image} alt={srv.name} style={{ width: '50px', height: '50px', borderRadius: '0.6rem', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '50px', height: '50px', borderRadius: '0.6rem', background: '#151a28', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8a94a6' }}>
                          <ImageIcon size={20} />
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '1.2rem' }}>
                      <div style={{ fontWeight: 700, fontSize: '1.4rem', color: '#fff' }}>{srv.name}</div>
                      <div style={{ color: '#8a94a6', fontSize: '1.2rem', marginTop: '0.2rem' }}>
                        {srv.description || 'Tidak ada deskripsi'}
                      </div>
                    </td>
                    <td style={{ padding: '1.2rem' }}>
                      <span style={{ background: 'rgba(212, 168, 67, 0.15)', color: '#d4a843', padding: '0.4rem 1rem', borderRadius: '99px', fontSize: '1.1rem', fontWeight: 600 }}>
                        {srv.category || 'Umum'}
                      </span>
                    </td>
                    <td style={{ padding: '1.2rem', fontWeight: 700, fontSize: '1.3rem' }}>
                      Rp {Number(srv.price || 0).toLocaleString('id-ID')}
                    </td>
                    <td style={{ padding: '1.2rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
                        <button onClick={() => handleOpenEdit(srv)} style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.2)', color: '#fff', padding: '0.6rem', borderRadius: '0.6rem', cursor: 'pointer' }}>
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => setDelConfirm(srv)} style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#ef4444', padding: '0.6rem', borderRadius: '0.6rem', cursor: 'pointer' }}>
                          <Trash2 size={16} />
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
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1.5rem'
        }}>
          <div style={{
            background: '#0d111d', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '1.2rem',
            padding: '2.5rem', maxWidth: '650px', width: '100%', maxHeight: '90vh', overflowY: 'auto',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '2.2rem', color: '#ffffff', margin: 0, fontWeight: 600 }}>
                {editingId ? 'Edit Layanan' : 'Tambah Layanan Baru'}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#8a94a6', cursor: 'pointer' }}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>NAMA LAYANAN *</label>
                <input
                  type="text" required placeholder="Contoh: Jawa Make Up"
                  value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: '100%', padding: '1rem', borderRadius: '0.8rem', background: '#151a28', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1.2rem', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>HARGA (IDR) *</label>
                  <input
                    type="number" required placeholder="500000"
                    value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    style={{ width: '100%', padding: '1rem', borderRadius: '0.8rem', background: '#151a28', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1.2rem', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>KATEGORI</label>
                  <input
                    type="text" placeholder="Tradisional / Modern"
                    value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    style={{ width: '100%', padding: '1rem', borderRadius: '0.8rem', background: '#151a28', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1.2rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>GAMBAR UTAMA LAYANAN *</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                  <label style={{ border: '1px dashed rgba(255, 255, 255, 0.3)', borderRadius: '0.8rem', padding: '1rem 1.5rem', color: '#8a94a6', cursor: 'pointer' }}>
                    Pilih Foto
                    <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
                  </label>
                  {formData.image && <img src={formData.image} alt="Preview" style={{ width: '50px', height: '50px', borderRadius: '0.8rem', objectFit: 'cover' }} />}
                  <span style={{ color: '#8a94a6', fontSize: '1rem' }}>{formData.imageFileName || 'Belum ada file'}</span>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>DESKRIPSI</label>
                <textarea
                  rows="2" placeholder="Deskripsi singkat..."
                  value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ width: '100%', padding: '1rem', borderRadius: '0.8rem', background: '#151a28', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1.2rem', boxSizing: 'border-box' }}
                />
              </div>

              {/* LIST DYNAMIC PRINTILAN / AKSESORIS */}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <label style={{ color: '#d97706', fontSize: '1.2rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    PRINTILAN / AKSESORIS PAKET
                  </label>
                  <button
                    type="button" onClick={addItemSlot}
                    style={{ background: 'rgba(217, 119, 6, 0.2)', border: '1px solid #d97706', color: '#d97706', padding: '0.4rem 0.8rem', borderRadius: '0.6rem', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    <Plus size={14} /> Tambah Item
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  {formData.items.map((item, index) => (
                    <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', background: '#151a28', padding: '0.8rem', borderRadius: '0.8rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                      {/* Input Nama Item */}
                      <input
                        type="text" placeholder={`Nama Item ${index + 1} (misal: Baju Akad)`}
                        value={item.name} onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                        style={{ flex: 1, padding: '0.6rem 0.8rem', borderRadius: '0.5rem', background: '#0d111d', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1rem' }}
                      />

                      {/* Upload Foto Khusus Item */}
                      <label style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '0.5rem 0.8rem', borderRadius: '0.5rem', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ImageIcon size={14} /> Foto
                        <input type="file" accept="image/*" onChange={(e) => handleItemFileChange(index, e)} style={{ display: 'none' }} />
                      </label>

                      {/* Preview Foto Item */}
                      {item.image && (
                        <img src={item.image} alt="Item" style={{ width: '35px', height: '35px', borderRadius: '0.4rem', objectFit: 'cover' }} />
                      )}

                      {/* Tombol Hapus Slot */}
                      {formData.items.length > 1 && (
                        <button type="button" onClick={() => removeItemSlot(index)} style={{ background: 'rgba(239, 68, 68, 0.2)', border: 'none', color: '#ef4444', padding: '0.5rem', borderRadius: '0.5rem', cursor: 'pointer' }}>
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '0.8rem 1.8rem', borderRadius: '0.8rem', border: '1px solid rgba(255, 255, 255, 0.2)', background: 'transparent', color: '#ffffff', fontSize: '1.2rem', cursor: 'pointer' }}>
                  Batal
                </button>
                <button type="submit" disabled={loading} style={{ padding: '0.8rem 2.2rem', borderRadius: '0.8rem', border: 'none', background: 'linear-gradient(135deg, #d4a843 0%, #b38728 100%)', color: '#000000', fontSize: '1.2rem', fontWeight: 700, cursor: 'pointer' }}>
                  {loading ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {delConfirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem' }}>
          <div style={{ background: '#0d111d', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '1.5rem', padding: '2.5rem', maxWidth: '400px', width: '100%' }}>
            <h2 style={{ fontSize: '1.8rem', color: '#fff', marginBottom: '1rem' }}>Hapus Layanan?</h2>
            <p style={{ color: '#8a94a6', fontSize: '1.3rem', marginBottom: '2rem' }}>
              Apakah kamu yakin ingin menghapus layanan <strong style={{ color: '#fff' }}>{delConfirm.name}</strong>?
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setDelConfirm(null)} style={{ padding: '0.8rem 1.5rem', borderRadius: '0.8rem', border: '1px solid rgba(255, 255, 255, 0.2)', background: 'transparent', color: '#fff', cursor: 'pointer' }}>Batal</button>
              <button onClick={() => handleDelete(delConfirm.id)} disabled={loading} style={{ padding: '0.8rem 1.5rem', borderRadius: '0.8rem', border: 'none', background: '#ef4444', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
                {loading ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}