/**
 * Kompresi gambar di browser menggunakan Canvas sebelum disimpan (base64).
 * Membantu loading website jauh lebih cepat di HP & menghemat ukuran database.
 */
export function compressImageFile(file, options = {}) {
  const { maxWidth = 1200, maxHeight = 1500, quality = 0.82 } = options;

  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar (JPG, PNG, atau WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Gambar tidak valid atau rusak.'));
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Gunakan WebP jika browser mendukung agar jauh lebih ringan di HP
        let output = canvas.toDataURL('image/webp', quality);
        if (!output.startsWith('data:image/webp')) {
          output = canvas.toDataURL('image/jpeg', quality);
        }

        const approxBytes = Math.round((output.length * 3) / 4);
        resolve({
          dataUrl: output,
          width,
          height,
          sizeKB: Math.round(approxBytes / 1024),
        });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Daftar preset perintilan pengantin agar admin cukup 1x klik saat upload foto.
 */
export const PERINTILAN_PRESETS = [
  { name: 'Siger / Mahkota', category: 'Aksesoris Kepala' },
  { name: 'Roncean Melati', category: 'Aksesoris Kepala' },
  { name: 'Paes / Hijab Do', category: 'Hair / Hijab' },
  { name: 'Kebaya / Baju Pengantin', category: 'Busana' },
  { name: 'Beskap / Busana Pasangan', category: 'Busana' },
  { name: 'Kain Batik / Bawahan', category: 'Busana' },
  { name: 'Complexion & Foundation', category: 'Makeup' },
  { name: 'Softlens', category: 'Makeup' },
  { name: 'Bulu Mata Palsu', category: 'Makeup' },
  { name: 'Lipstik / Ombre Lips', category: 'Makeup' },
  { name: 'Anting & Kalung', category: 'Aksesoris' },
  { name: 'Henna & Nail Art', category: 'Tangan' },
  { name: 'Selop / Sepatu', category: 'Alas Kaki' },
  { name: 'Buket Bunga', category: 'Properti' },
];

export const GALLERY_CATEGORIES = [
  'Semua',
  'Adat Jawa',
  'Sunda Siger',
  'Akad Nikah',
  'Resepsi',
  'Lamaran',
  'Modern Bridal',
  'Wisuda',
  'Prewedding',
];

export const PERINTILAN_CATEGORIES = [
  'Aksesoris Kepala',
  'Hair / Hijab',
  'Busana',
  'Makeup',
  'Aksesoris',
  'Tangan',
  'Alas Kaki',
  'Properti',
  'Lainnya',
];

/**
 * Template perintilan otomatis berdasarkan kategori look pengantin.
 * Admin tinggal 1x klik untuk langsung mengisi, lalu bisa diedit atau ditambah fotonya.
 */
export const PERINTILAN_TEMPLATES = {
  'Adat Jawa': [
    { name: 'Paes & Sanggul / Hijab Do', category: 'Hair / Hijab' },
    { name: 'Cunduk Mentul & Subang', category: 'Aksesoris Kepala' },
    { name: 'Roncean Melati Jawa', category: 'Aksesoris Kepala' },
    { name: 'Kebaya & Kain Batik', category: 'Busana' },
    { name: 'Complexion Flawless & Softlens', category: 'Makeup' },
    { name: 'Selop Pengantin', category: 'Alas Kaki' },
  ],
  'Sunda Siger': [
    { name: 'Siger Sunda', category: 'Aksesoris Kepala' },
    { name: 'Roncean Melati Sunda', category: 'Aksesoris Kepala' },
    { name: 'Hijab Do / Sanggul', category: 'Hair / Hijab' },
    { name: 'Kebaya Sunda & Kain', category: 'Busana' },
    { name: 'Complexion & Bulu Mata', category: 'Makeup' },
    { name: 'Henna & Nail Art', category: 'Tangan' },
  ],
  'Akad Nikah': [
    { name: 'Hijab Do / Veil Akad', category: 'Hair / Hijab' },
    { name: 'Kebaya Akad', category: 'Busana' },
    { name: 'Roncean Melati / Crown', category: 'Aksesoris Kepala' },
    { name: 'Complexion Soft Glam', category: 'Makeup' },
    { name: 'Softlens & Bulu Mata', category: 'Makeup' },
    { name: 'Henna & Nail Art', category: 'Tangan' },
  ],
  'Resepsi': [
    { name: 'Mahkota / Headpiece', category: 'Aksesoris Kepala' },
    { name: 'Gaun / Kebaya Resepsi', category: 'Busana' },
    { name: 'Anting & Kalung Statement', category: 'Aksesoris' },
    { name: 'Glam Complexion & Ombre Lips', category: 'Makeup' },
    { name: 'Softlens & Bulu Mata', category: 'Makeup' },
    { name: 'Buket Bunga', category: 'Properti' },
  ],
  'Lamaran': [
    { name: 'Kebaya Lamaran', category: 'Busana' },
    { name: 'Hijab / Hair Do Simple', category: 'Hair / Hijab' },
    { name: 'Makeup Fresh Natural', category: 'Makeup' },
    { name: 'Softlens & Lipstik', category: 'Makeup' },
    { name: 'Anting / Bros Dada', category: 'Aksesoris' },
  ],
  'Modern Bridal': [
    { name: 'Tiara / Crown Modern', category: 'Aksesoris Kepala' },
    { name: 'Veil & Hair / Hijab Do', category: 'Hair / Hijab' },
    { name: 'Gaun Pengantin Modern', category: 'Busana' },
    { name: 'Flawless Glam Makeup', category: 'Makeup' },
    { name: 'Anting & Aksesoris', category: 'Aksesoris' },
    { name: 'Buket Bunga', category: 'Properti' },
  ],
  'Wisuda': [
    { name: 'Makeup Flawless Tahan Lama', category: 'Makeup' },
    { name: 'Softlens & Bulu Mata', category: 'Makeup' },
    { name: 'Hijab / Hair Do Rapi', category: 'Hair / Hijab' },
    { name: 'Kebaya Wisuda', category: 'Busana' },
  ],
  'Prewedding': [
    { name: 'Makeup Natural Fotogenik', category: 'Makeup' },
    { name: 'Hair / Hijab Do', category: 'Hair / Hijab' },
    { name: 'Busana / Gaun Tema', category: 'Busana' },
    { name: 'Headpiece & Properti Foto', category: 'Properti' },
  ],
};

/**
 * Ambil label rapi dari nama file foto (mis: "siger_emas-1.jpg" -> "Siger Emas 1")
 */
export function cleanNameFromFile(fileName = '') {
  const base = String(fileName).replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
  if (!base) return 'Perintilan';
  return base.replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 48);
}

/**
 * Normalisasi format nomor WhatsApp ke 62xxxxxxxxxx
 */
export function normalizeWaNumber(num = '') {
  let clean = String(num).replace(/\D/g, '');
  if (!clean) return '62895379178780';
  if (clean.startsWith('0')) clean = '62' + clean.slice(1);
  if (clean.startsWith('8')) clean = '62' + clean;
  return clean;
}

/**
 * Normalisasi status pesanan agar konsisten (Pending, Diproses, Selesai, Dibatalkan)
 */
export function normalizeStatus(status = '') {
  const s = String(status).trim().toLowerCase();
  if (s === 'pending' || !s) return 'Pending';
  if (s === 'diproses' || s === 'process') return 'Diproses';
  if (s === 'selesai' || s === 'done' || s === 'completed') return 'Selesai';
  if (s === 'dibatalkan' || s === 'cancelled' || s === 'canceled') return 'Dibatalkan';
  return status;
}
