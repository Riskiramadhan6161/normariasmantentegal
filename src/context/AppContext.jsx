import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { normalizeWaNumber, normalizeStatus } from '../utils/imageUtils';

const AppContext = createContext();

const SETTINGS_STORAGE_KEY = 'norma_settings';
const GALLERY_STORAGE_KEY = 'norma_gallery_v1';

const initialSettings = {
  waNumber: '62895379178780',
  businessName: 'Norma Rias',
  address: 'Jln Mbah Buka RT 04 / RW 01, Kabukan Tengah, Kec. Tarub, Kab. Tegal',
  landmark: '100m dari SD Kabukan 01',
  instagram: '@normanorma81',
  instagramUrl: 'https://www.instagram.com/normanorma81/',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Norma+Rias+Kabukan+Tarub+Tegal',
};

const defaultGallery = [
  {
    id: 'ig-1',
    title: 'Karya Pengantin Norma Rias #1',
    category: 'Resepsi',
    image: '/img/ig1.jpeg',
    instagramLink: 'https://www.instagram.com/p/DC8pB8MTYDU/?stkn=MW9iNWY5dng5ZWh2MQ==',
    description: 'Dokumentasi hasil rias pengantin Norma Rias. Edit item ini di Admin untuk menambahkan detail perintilan yang dipakai.',
    brideName: '',
    items: [],
  },
  {
    id: 'ig-2',
    title: 'Karya Pengantin Norma Rias #2',
    category: 'Akad Nikah',
    image: '/img/ig2.jpeg',
    instagramLink: 'https://www.instagram.com/p/DEwCdJwSHpK/?stkn=ZWo0ZjF0N21lMjAz',
    description: 'Dokumentasi hasil rias pengantin Norma Rias. Edit item ini di Admin untuk menambahkan detail perintilan yang dipakai.',
    brideName: '',
    items: [],
  },
  {
    id: 'ig-3',
    title: 'Karya Pengantin Norma Rias #3',
    category: 'Adat Jawa',
    image: '/img/ig3.jpeg',
    instagramLink: 'https://www.instagram.com/p/DE3whblytIG/?stkn=eG1keHI5emszdWdj',
    description: 'Dokumentasi hasil rias pengantin Norma Rias. Edit item ini di Admin untuk menambahkan detail perintilan yang dipakai.',
    brideName: '',
    items: [],
  },
  {
    id: 'ig-4',
    title: 'Karya Pengantin Norma Rias #4',
    category: 'Modern Bridal',
    image: '/img/ig4.jpeg',
    instagramLink: 'https://www.instagram.com/p/DMpwaAyzlrX/?stkn=NzFjZXp6a3ptOHIy',
    description: 'Dokumentasi hasil rias pengantin Norma Rias. Edit item ini di Admin untuk menambahkan detail perintilan yang dipakai.',
    brideName: '',
    items: [],
  },
  {
    id: 'ig-5',
    title: 'Karya Pengantin Norma Rias #5',
    category: 'Sunda Siger',
    image: '/img/ig5.jpeg',
    instagramLink: 'https://www.instagram.com/p/DPyd68EkvIY/?stkn=ZGUxcHVjcGJhN2Jh',
    description: 'Dokumentasi hasil rias pengantin Norma Rias. Edit item ini di Admin untuk menambahkan detail perintilan yang dipakai.',
    brideName: '',
    items: [],
  },
  {
    id: 'ig-6',
    title: 'Karya Pengantin Norma Rias #6',
    category: 'Resepsi',
    image: '/img/ig6.jpeg',
    instagramLink: 'https://www.instagram.com/p/DQLAKrGkv2D/?stkn=Y2RieDBsOHk2eXZn',
    description: 'Dokumentasi hasil rias pengantin Norma Rias. Edit item ini di Admin untuk menambahkan detail perintilan yang dipakai.',
    brideName: '',
    items: [],
  },
  {
    id: 'ig-7',
    title: 'Karya Pengantin Norma Rias #7',
    category: 'Lamaran',
    image: '/img/ig7.jpeg',
    instagramLink: 'https://www.instagram.com/p/Dasr75vJnZY/?stkn=MXUwYzBmZHJpc2ZwbQ==',
    description: 'Dokumentasi hasil rias pengantin Norma Rias. Edit item ini di Admin untuk menambahkan detail perintilan yang dipakai.',
    brideName: '',
    items: [],
  },
  {
    id: 'ig-8',
    title: 'Karya Pengantin Norma Rias #8',
    category: 'Akad Nikah',
    image: '/img/ig8.jpeg',
    instagramLink: 'https://www.instagram.com/p/Dcca6VVJq8P/?stkn=MTUzbmFpcjZ0dzYwMg==',
    description: 'Dokumentasi hasil rias pengantin Norma Rias. Edit item ini di Admin untuk menambahkan detail perintilan yang dipakai.',
    brideName: '',
    items: [],
  },
  {
    id: 'ig-9',
    title: 'Karya Pengantin Norma Rias #9',
    category: 'Modern Bridal',
    image: '/img/img9.jpg',
    instagramLink: 'https://www.instagram.com/p/Dccb6OuJpf-/?utm_source=ig_web_copy_link&exln=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
    description: 'Dokumentasi hasil rias pengantin Norma Rias. Edit item ini di Admin untuk menambahkan detail perintilan yang dipakai.',
    brideName: '',
    items: [],
  },
];

function loadSavedSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!saved) return initialSettings;
    return { ...initialSettings, ...JSON.parse(saved) };
  } catch {
    return initialSettings;
  }
}

function loadLocalGallery() {
  try {
    const saved = localStorage.getItem(GALLERY_STORAGE_KEY);
    if (!saved) return defaultGallery;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultGallery;
  } catch {
    return defaultGallery;
  }
}

function saveLocalGallery(items) {
  try {
    localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(items));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Penyimpanan browser penuh. Gunakan foto lebih kecil atau aktifkan tabel gallery Supabase.' };
  }
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [services, setServices] = useState([]);
  const [classes, setClasses] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [orders, setOrders] = useState([]);
  const [gallery, setGallery] = useState(() => loadLocalGallery());
  const [gallerySyncedToDb, setGallerySyncedToDb] = useState(false);
  const [settings, setSettings] = useState(() => loadSavedSettings());
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState('');

  // ── 1. SYNC AUTH SUPABASE ──
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setDbError('Konfigurasi Supabase belum diisi (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).');
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    }).catch(() => {});

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const logout = async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setOrders([]);
  };

  // ── 2. PENGATURAN & WHATSAPP ──
  const updateSettings = useCallback((newSettings) => {
    const merged = {
      ...initialSettings,
      ...settings,
      ...newSettings,
      waNumber: normalizeWaNumber(newSettings.waNumber ?? settings.waNumber),
    };
    setSettings(merged);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
    return { success: true };
  }, [settings]);

  const openWhatsAppMessage = useCallback((message, customPhone) => {
    const num = normalizeWaNumber(customPhone || settings.waNumber);
    const url = `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }, [settings.waNumber]);

  const sendWhatsApp = useCallback((form) => {
    const lines = [
      `🌸 *Pesanan Baru — ${settings.businessName || 'Norma Rias'}* 🌸`,
      '',
      `👤 *Nama:* ${form.name || '-'}`,
      form.email ? `📧 *Email:* ${form.email}` : null,
      `📱 *HP/WA:* ${form.phone || '-'}`,
      `💄 *Layanan:* ${form.service || '-'}`,
      form.date ? `📅 *Tanggal Acara:* ${form.date}` : null,
      form.message ? `📝 *Catatan:* ${form.message}` : null,
      '',
      `_Dikirim via website ${settings.businessName || 'Norma Rias'}_`,
    ].filter((line) => line !== null);

    openWhatsAppMessage(lines.join('\n'));
  }, [settings.businessName, openWhatsAppMessage]);

  // ── 3. FETCH DATA SUPABASE ──
  const fetchServices = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;

      const formatted = (data || []).map((item) => ({
        id: item.id,
        name: item.nama_layanan || item.nama || item.name || 'Layanan Tanpa Nama',
        price: item.harga || item.price || 0,
        description: item.deskripsi || item.description || '',
        category: item.kategori || item.category || 'Umum',
        image: item.gambar || item.image || '',
        duration: item.durasi || item.duration || '',
        items: Array.isArray(item.items) ? item.items : (Array.isArray(item.printilan) ? item.printilan : []),
      }));

      setServices(formatted);
      setDbError('');
    } catch (err) {
      console.error('Gagal mengambil data layanan:', err.message);
      setDbError('Database sedang tidur (paused) atau belum terhubung. Aktifkan project Supabase atau periksa koneksi internet.');
    }
  }, []);

  const fetchClasses = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('classes')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;

      const formatted = (data || []).map((cls) => ({
        id: cls.id,
        name: cls.name_kelas || cls.nama_kelas || cls.name || 'Kelas Tanpa Nama',
        price: cls.price || cls.harga || 0,
        duration: cls.duration || cls.durasi || '',
        schedule: cls.schedule || cls.jadwal || '',
        quota: cls.quota || cls.kuota || 0,
        description: cls.description || cls.deskripsi || '',
        image: cls.image || cls.gambar || '',
        level: cls.level || 'Pemula',
        includes: cls.includes || cls.fasilitas || '',
        items: Array.isArray(cls.items) ? cls.items : (Array.isArray(cls.printilan) ? cls.printilan : []),
      }));

      setClasses(formatted);
    } catch (err) {
      console.error('Gagal mengambil data kelas:', err.message);
    }
  }, []);

  const fetchReviews = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .order('id', { ascending: false });

      if (error) throw error;

      const formatted = (data || []).map((item) => ({
        id: item.id,
        name: item.nama || item.name || 'Anonim',
        service: item.role || item.service || item.layanan || 'Pelanggan',
        comment: item.comment || item.komentar || item.ulasan || '',
        rating: Number(item.rating) || 5,
      }));

      setReviews(formatted);
    } catch (err) {
      console.error('Gagal mengambil data ulasan:', err.message);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('id', { ascending: false });

      if (error) throw error;

      const formatted = (data || []).map((o) => ({
        ...o,
        status: normalizeStatus(o.status),
      }));

      setOrders(formatted);
    } catch (err) {
      console.error('Gagal mengambil data pesanan:', err.message);
    }
  }, []);

  const fetchGallery = useCallback(async () => {
    if (!supabase) {
      setGallerySyncedToDb(false);
      setGallery(loadLocalGallery());
      return;
    }
    try {
      const { data, error } = await supabase
        .from('gallery')
        .select('*')
        .order('id', { ascending: false });

      if (error) throw error;

      setGallerySyncedToDb(true);
      if (Array.isArray(data) && data.length > 0) {
        const formatted = data.map((g) => ({
          id: g.id,
          title: g.title || g.judul || 'Look Pengantin',
          category: g.category || g.kategori || 'Modern Bridal',
          image: g.image || g.gambar || '',
          brideName: g.bride_name || g.nama_pengantin || '',
          instagramLink: g.instagram_link || g.link_ig || '',
          description: g.description || g.deskripsi || '',
          items: Array.isArray(g.items) ? g.items : (Array.isArray(g.perintilan) ? g.perintilan : []),
        }));
        setGallery(formatted);
      } else {
        setGallery(loadLocalGallery());
      }
    } catch {
      // Tabel gallery belum dibuat di Supabase -> gunakan penyimpanan lokal sementara
      setGallerySyncedToDb(false);
      setGallery(loadLocalGallery());
    }
  }, []);

  // Data publik dimuat untuk semua pengunjung
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      await Promise.all([fetchServices(), fetchClasses(), fetchReviews(), fetchGallery()]);
      setLoading(false);
    };
    loadInitialData();
  }, [fetchServices, fetchClasses, fetchReviews, fetchGallery]);

  // Data pesanan hanya dimuat saat admin sudah login (lebih aman & cepat di HP pengunjung)
  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user, fetchOrders]);

  // ── 4. CRUD LAYANAN (SERVICES) ──
  const addService = async (newService) => {
    try {
      const { error } = await supabase.from('services').insert([{
        nama_layanan: newService.name,
        harga: Number(newService.price) || 0,
        deskripsi: newService.description || '',
        kategori: newService.category || 'Umum',
        gambar: newService.image || '',
        items: newService.items || [],
      }]);

      if (error) throw error;
      await fetchServices();
      return { success: true };
    } catch (err) {
      console.error('Gagal menambah layanan:', err.message);
      return { success: false, error: err.message };
    }
  };

  const updateService = async (id, updatedService) => {
    try {
      const { error } = await supabase
        .from('services')
        .update({
          nama_layanan: updatedService.name,
          harga: Number(updatedService.price) || 0,
          deskripsi: updatedService.description || '',
          kategori: updatedService.category || 'Umum',
          gambar: updatedService.image || '',
          items: updatedService.items || [],
        })
        .eq('id', id);

      if (error) throw error;
      await fetchServices();
      return { success: true };
    } catch (err) {
      console.error('Gagal memperbarui layanan:', err.message);
      return { success: false, error: err.message };
    }
  };

  const deleteService = async (id) => {
    try {
      const { error } = await supabase.from('services').delete().eq('id', id);
      if (error) throw error;
      await fetchServices();
      return { success: true };
    } catch (err) {
      console.error('Gagal menghapus layanan:', err.message);
      return { success: false, error: err.message };
    }
  };

  // ── 5. CRUD KELAS (CLASSES) ──
  const addClass = async (newClass) => {
    try {
      const { error } = await supabase.from('classes').insert([{
        name_kelas: newClass.name || newClass.nama_kelas,
        price: Number(newClass.price || newClass.harga) || 0,
        duration: newClass.duration || newClass.durasi,
        schedule: newClass.schedule || newClass.jadwal,
        quota: newClass.quota || newClass.kuota,
        description: newClass.description || newClass.deskripsi,
        image: newClass.image || newClass.gambar,
        level: newClass.level || 'Pemula',
        includes: newClass.includes || newClass.fasilitas,
        items: newClass.items || [],
      }]);

      if (error) throw error;
      await fetchClasses();
      return { success: true };
    } catch (err) {
      console.error('Gagal menambah kelas:', err.message);
      return { success: false, error: err.message };
    }
  };

  const updateClass = async (id, updatedClass) => {
    try {
      const { error } = await supabase
        .from('classes')
        .update({
          name_kelas: updatedClass.name || updatedClass.nama_kelas,
          price: Number(updatedClass.price || updatedClass.harga) || 0,
          duration: updatedClass.duration || updatedClass.durasi,
          schedule: updatedClass.schedule || updatedClass.jadwal,
          quota: updatedClass.quota || updatedClass.kuota,
          description: updatedClass.description || updatedClass.deskripsi,
          image: updatedClass.image || updatedClass.gambar,
          level: updatedClass.level || 'Pemula',
          includes: updatedClass.includes || updatedClass.fasilitas,
          items: updatedClass.items || [],
        })
        .eq('id', id);

      if (error) throw error;
      await fetchClasses();
      return { success: true };
    } catch (err) {
      console.error('Gagal memperbarui kelas:', err.message);
      return { success: false, error: err.message };
    }
  };

  const deleteClass = async (id) => {
    try {
      const { error } = await supabase.from('classes').delete().eq('id', id);
      if (error) throw error;
      await fetchClasses();
      return { success: true };
    } catch (err) {
      console.error('Gagal menghapus kelas:', err.message);
      return { success: false, error: err.message };
    }
  };

  // ── 6. CRUD GALERI PENGANTIN + PERINTILAN ──
  const addGalleryItem = async (item) => {
    const payload = {
      title: item.title || 'Look Pengantin',
      category: item.category || 'Modern Bridal',
      image: item.image || '',
      bride_name: item.brideName || '',
      instagram_link: item.instagramLink || '',
      description: item.description || '',
      items: Array.isArray(item.items) ? item.items : [],
    };

    if (gallerySyncedToDb) {
      try {
        const { error } = await supabase.from('gallery').insert([payload]);
        if (error) throw error;
        await fetchGallery();
        return { success: true, mode: 'supabase' };
      } catch (err) {
        console.error('Gagal menambah galeri ke Supabase:', err.message);
        return { success: false, error: err.message };
      }
    }

    const newItem = {
      id: `local-${Date.now()}`,
      title: payload.title,
      category: payload.category,
      image: payload.image,
      brideName: payload.bride_name,
      instagramLink: payload.instagram_link,
      description: payload.description,
      items: payload.items,
    };
    const next = [newItem, ...gallery];
    const saved = saveLocalGallery(next);
    if (!saved.ok) return { success: false, error: saved.error };
    setGallery(next);
    return { success: true, mode: 'local' };
  };

  const updateGalleryItem = async (id, item) => {
    const isLocalId = String(id).startsWith('ig-') || String(id).startsWith('local-');

    if (gallerySyncedToDb && !isLocalId) {
      try {
        const { error } = await supabase
          .from('gallery')
          .update({
            title: item.title || 'Look Pengantin',
            category: item.category || 'Modern Bridal',
            image: item.image || '',
            bride_name: item.brideName || '',
            instagram_link: item.instagramLink || '',
            description: item.description || '',
            items: Array.isArray(item.items) ? item.items : [],
          })
          .eq('id', id);

        if (error) throw error;
        await fetchGallery();
        return { success: true, mode: 'supabase' };
      } catch (err) {
        console.error('Gagal update galeri di Supabase:', err.message);
        return { success: false, error: err.message };
      }
    }

    const next = gallery.map((g) => (g.id === id ? { ...g, ...item, id } : g));
    const saved = saveLocalGallery(next);
    if (!saved.ok) return { success: false, error: saved.error };
    setGallery(next);
    return { success: true, mode: 'local' };
  };

  const deleteGalleryItem = async (id) => {
    const isLocalId = String(id).startsWith('ig-') || String(id).startsWith('local-');

    if (gallerySyncedToDb && !isLocalId) {
      try {
        const { error } = await supabase.from('gallery').delete().eq('id', id);
        if (error) throw error;
        await fetchGallery();
        return { success: true };
      } catch (err) {
        console.error('Gagal menghapus galeri dari Supabase:', err.message);
        return { success: false, error: err.message };
      }
    }

    const next = gallery.filter((g) => g.id !== id);
    const saved = saveLocalGallery(next);
    if (!saved.ok) return { success: false, error: saved.error };
    setGallery(next);
    return { success: true };
  };

  // ── 7. CRUD PESANAN ──
  const addOrder = async (newOrder) => {
    try {
      const { error } = await supabase.from('orders').insert([{
        nama: newOrder.name || newOrder.nama,
        email: newOrder.email || '',
        phone: newOrder.phone || '',
        service: newOrder.service || newOrder.layanan,
        date: newOrder.date || newOrder.tanggal_acara || '',
        status: 'Pending',
      }]);

      if (error) throw error;
      if (user) await fetchOrders();
      return { success: true };
    } catch (err) {
      console.error('Gagal menyimpan pesanan:', err.message);
      return { success: false, error: err.message };
    }
  };

  const deleteOrder = async (id) => {
    try {
      const { error } = await supabase.from('orders').delete().eq('id', id);
      if (error) throw error;
      await fetchOrders();
      return { success: true };
    } catch (err) {
      console.error('Gagal menghapus pesanan:', err.message);
      return { success: false, error: err.message };
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      const { error } = await supabase.from('orders').update({ status: normalizeStatus(status) }).eq('id', id);
      if (error) throw error;
      await fetchOrders();
      return { success: true };
    } catch (err) {
      console.error('Gagal memperbarui status pesanan:', err.message);
      return { success: false, error: err.message };
    }
  };

  // ── 8. CRUD ULASAN (REVIEWS) ──
  const addReview = async (newReview) => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .insert([{
          nama: newReview.name || newReview.nama || 'Anonim',
          role: newReview.service || newReview.role || newReview.layanan || 'Pelanggan',
          comment: newReview.comment || newReview.komentar || newReview.ulasan || '',
          rating: Number(newReview.rating) || 5,
        }])
        .select();

      if (error) throw error;

      if (data && data.length > 0) {
        const addedItem = {
          id: data[0].id,
          name: data[0].nama || 'Anonim',
          service: data[0].role || 'Pelanggan',
          comment: data[0].comment || '',
          rating: Number(data[0].rating) || 5,
        };
        setReviews((prev) => [addedItem, ...prev]);
      } else {
        await fetchReviews();
      }

      return { success: true };
    } catch (err) {
      console.error('Gagal menambah ulasan:', err.message);
      return { success: false, error: err.message };
    }
  };

  const deleteReview = async (id) => {
    try {
      const { error } = await supabase.from('reviews').delete().eq('id', id);
      if (error) throw error;
      setReviews((prev) => prev.filter((r) => r.id !== id));
      return { success: true };
    } catch (err) {
      console.error('Gagal menghapus ulasan:', err.message);
      return { success: false, error: err.message };
    }
  };

  return (
    <AppContext.Provider value={{
      user,
      isAdmin: !!user,
      loading,
      dbError,
      isSupabaseConfigured,
      logout,
      services,
      classes,
      reviews,
      orders,
      gallery,
      gallerySyncedToDb,
      settings,
      addService,
      updateService,
      deleteService,
      addClass,
      updateClass,
      deleteClass,
      addGalleryItem,
      updateGalleryItem,
      deleteGalleryItem,
      addOrder,
      deleteOrder,
      updateOrderStatus,
      addReview,
      deleteReview,
      setSettings,
      updateSettings,
      sendWhatsApp,
      openWhatsAppMessage,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
