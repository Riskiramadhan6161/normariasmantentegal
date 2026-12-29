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
