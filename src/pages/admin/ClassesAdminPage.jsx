import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, Edit2, Trash2, X, Image as ImageIcon, Clock, Users } from 'lucide-react';

export default function ClassesAdminPage() {
  const context = useApp() || {};
  const classes = context.classes || [];
  const addClass = context.addClass || (async () => ({ success: false }));
  const updateClass = context.updateClass || (async () => ({ success: false }));
  const deleteClass = context.deleteClass || (async () => ({ success: false }));

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [delConfirm, setDelConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  // State Form Khusus Kelas Admin termasuk dynamic items/fasilitas foto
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
      duration: '',
      quota: '',
      schedule: '',
      includes: '',
      level: 'Pemula',
      image: '',
      imageFileName: '',
      description: '',
      items: [{ name: '', image: '' }] // Mulai dengan 1 slot kosong
    });
    setShowModal(true);
  };

  const handleOpenEdit = (cls) => {
    setEditingId(cls.id);
    const existingItems = Array.isArray(cls.items) && cls.items.length > 0
      ? cls.items.map(item => typeof item === 'string' ? { name: item, image: cls.image } : item)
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
      imageFileName: cls.image ? 'Gambar_Tersimpan.png' : '',
      description: cls.description || '',
      items: existingItems
    });
    setShowModal(true);
  };

  // Upload Foto Utama Kelas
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

  // Handler untuk Item/Fasilitas Bergambar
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
      showToast('Nama kelas dan harga wajib diisi!', 'error');
      return;
    }

    setLoading(true);

    const cleanedItems = formData.items
      .filter(item => item.name.trim() !== '')
      .map(item => ({
        name: item.name.trim(),
        image: item.image || formData.image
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
      items: cleanedItems
    };

    let res;
    if (editingId) {
      res = await updateClass(editingId, payload);
    } else {
      res = await addClass(payload);
    }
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
            Manajemen Kelas Makeup
          </h1>
          <p style={{ color: '#8a94a6', fontSize: '1.4rem' }}>
            {classes.length} kelas terdaftar
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          style={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: '#fff', border: 'none', padding: '1rem 1.8rem',
            borderRadius: '0.8rem', fontWeight: 700, fontSize: '1.3rem',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.6rem'
          }}
        >
          <Plus size={18} /> Tambah Kelas
        </button>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '1.5rem', padding: '1.5rem', overflow: 'hidden'
      }}>
        {classes.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#8a94a6', padding: '3rem 0', fontSize: '1.4rem' }}>
            Belum ada data kelas.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', color: '#ffffff', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', color: '#8a94a6', fontSize: '1.1rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '1.2rem' }}>Foto</th>
                  <th style={{ padding: '1.2rem' }}>Nama Kelas</th>
                  <th style={{ padding: '1.2rem' }}>Info / Durasi</th>
                  <th style={{ padding: '1.2rem' }}>Harga</th>
                  <th style={{ padding: '1.2rem', textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {classes.map((cls) => (
                  <tr key={cls.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <td style={{ padding: '1.2rem' }}>
                      {cls.image ? (
                        <img src={cls.image} alt={cls.name} style={{ width: '50px', height: '50px', borderRadius: '0.6rem', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '50px', height: '50px', borderRadius: '0.6rem', background: '#151a28', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8a94a6' }}>
                          <ImageIcon size={20} />
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '1.2rem' }}>
                      <div style={{ fontWeight: 700, fontSize: '1.4rem', color: '#fff' }}>{cls.name}</div>
                      <div style={{ color: '#8a94a6', fontSize: '1.2rem', marginTop: '0.2rem' }}>
                        {cls.description || 'Tidak ada deskripsi'}
                      </div>
                    </td>
                    <td style={{ padding: '1.2rem', color: '#8a94a6', fontSize: '1.1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Clock size={14} /> {cls.duration || '-'}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}><Users size={14} /> Maks. {cls.quota || '-'} orang</div>
                    </td>
                    <td style={{ padding: '1.2rem', fontWeight: 700, fontSize: '1.3rem', color: '#10b981' }}>
                      Rp {Number(cls.price || 0).toLocaleString('id-ID')}
                    </td>
                    <td style={{ padding: '1.2rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
                        <button onClick={() => handleOpenEdit(cls)} style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.2)', color: '#fff', padding: '0.6rem', borderRadius: '0.6rem', cursor: 'pointer' }}>
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => setDelConfirm(cls)} style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#ef4444', padding: '0.6rem', borderRadius: '0.6rem', cursor: 'pointer' }}>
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
                {editingId ? 'Edit Kelas Makeup' : 'Tambah Kelas Baru'}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#8a94a6', cursor: 'pointer' }}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>NAMA KELAS *</label>
                <input
                  type="text" required placeholder="Contoh: Basic Make Up Jawa"
                  value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: '100%', padding: '1rem', borderRadius: '0.8rem', background: '#151a28', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1.2rem', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>HARGA (IDR) *</label>
                  <input
                    type="number" required placeholder="300000"
                    value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    style={{ width: '100%', padding: '1rem', borderRadius: '0.8rem', background: '#151a28', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1.2rem', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>DURASI</label>
                  <input
                    type="text" placeholder="Contoh: 2 Jam"
                    value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    style={{ width: '100%', padding: '1rem', borderRadius: '0.8rem', background: '#151a28', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1.2rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>KUOTA MAKSIMAL</label>
                  <input
                    type="text" placeholder="Contoh: 10 orang"
                    value={formData.quota} onChange={(e) => setFormData({ ...formData, quota: e.target.value })}
                    style={{ width: '100%', padding: '1rem', borderRadius: '0.8rem', background: '#151a28', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1.2rem', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>JADWAL</label>
                  <input
                    type="text" placeholder="Contoh: Setiap Sabtu, 09.00 WIB"
                    value={formData.schedule} onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                    style={{ width: '100%', padding: '1rem', borderRadius: '0.8rem', background: '#151a28', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1.2rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>FASILITAS INCLUDED (TEKS)</label>
                <input
                  type="text" placeholder="Contoh: Alat Praktek & Makanan"
                  value={formData.includes} onChange={(e) => setFormData({ ...formData, includes: e.target.value })}
                  style={{ width: '100%', padding: '1rem', borderRadius: '0.8rem', background: '#151a28', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1.2rem', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>GAMBAR UTAMA KELAS *</label>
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
                <label style={{ display: 'block', color: '#8a94a6', fontSize: '1.1rem', marginBottom: '0.6rem', fontWeight: 600 }}>DESKRIPSI KELAS</label>
                <textarea
                  rows="2" placeholder="Deskripsi materi kelas..."
                  value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ width: '100%', padding: '1rem', borderRadius: '0.8rem', background: '#151a28', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1.2rem', boxSizing: 'border-box' }}
                />
              </div>

              {/* LIST DYNAMIC FASILITAS / PRINTILAN BERGAMBAR */}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <label style={{ color: '#10b981', fontSize: '1.2rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    PRINTILAN / FASILITAS KELAS (DENGAN FOTO)
                  </label>
                  <button
                    type="button" onClick={addItemSlot}
                    style={{ background: 'rgba(16, 185, 129, 0.2)', border: '1px solid #10b981', color: '#10b981', padding: '0.4rem 0.8rem', borderRadius: '0.6rem', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    <Plus size={14} /> Tambah Item
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  {formData.items.map((item, index) => (
                    <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', background: '#151a28', padding: '0.8rem', borderRadius: '0.8rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <input
                        type="text" placeholder={`Nama Item ${index + 1} (misal: Sertifikat)`}
                        value={item.name} onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                        style={{ flex: 1, padding: '0.6rem 0.8rem', borderRadius: '0.5rem', background: '#0d111d', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1rem' }}
                      />
                      <label style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '0.5rem 0.8rem', borderRadius: '0.5rem', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ImageIcon size={14} /> Foto
                        <input type="file" accept="image/*" onChange={(e) => handleItemFileChange(index, e)} style={{ display: 'none' }} />
                      </label>
                      {item.image && (
                        <img src={item.image} alt="Item" style={{ width: '35px', height: '35px', borderRadius: '0.4rem', objectFit: 'cover' }} />
                      )}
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
                <button type="submit" disabled={loading} style={{ padding: '0.8rem 2.2rem', borderRadius: '0.8rem', border: 'none', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: '#ffffff', fontSize: '1.2rem', fontWeight: 700, cursor: 'pointer' }}>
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
            <h2 style={{ fontSize: '1.8rem', color: '#fff', marginBottom: '1rem' }}>Hapus Kelas?</h2>
            <p style={{ color: '#8a94a6', fontSize: '1.3rem', marginBottom: '2rem' }}>
              Apakah kamu yakin ingin menghapus kelas <strong style={{ color: '#fff' }}>{delConfirm.name}</strong>?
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