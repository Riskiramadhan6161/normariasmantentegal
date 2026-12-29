import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, Mail, Phone, Calendar, MessageSquare, MessageCircle, MapPin, ExternalLink } from 'lucide-react';

export default function ContactSection() {
  const { services, addOrder, sendWhatsApp, settings } = useApp();

  const [form, setForm] = useState({
    name: '', email: '', phone: '', service: '', date: '', message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.service) return;

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await addOrder(form);
      if (res && !res.success) {
        // Tetap lanjut buka WA agar pelanggan tidak gagal menghubungi pemilik
        setErrorMsg('Pesan dialihkan ke WhatsApp (data sedang disinkronkan).');
      }
      sendWhatsApp(form);
      setSubmitted(true);
    } catch (error) {
      console.error('Gagal mengirim pesanan:', error);
      sendWhatsApp(form);
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setErrorMsg('');
    setForm({ name: '', email: '', phone: '', service: '', date: '', message: '' });
  };

  return (
    <section className="contact" id="contact">
      <div className="contact-inner">
        <h2 className="section-title reveal visible"><span>Kontak</span> & Pesan</h2>
        <div className="gold-divider reveal visible">
          <span className="gold-divider-icon">✦</span>
        </div>
        <p className="section-sub reveal visible" style={{ marginTop: '-2.5rem' }}>
          Isi form di bawah ini — pesanan kamu langsung terkirim ke WhatsApp kami secara otomatis.
        </p>

        <div className="contact-row reveal visible">
          <div className="contact-map-col">
            <iframe
              className="contact-map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.651768007041!2d109.15474117475715!3d-6.9321593930677325!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e6fb9a9c44163df%3A0xa74784a13c411d46!2sNorma%20Rias!5e0!3m2!1sid!2sid!4v1790151544636!5m2!1sid!2sid"
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Lokasi Norma Rias"
            />
            <a
              href={settings?.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=Norma+Rias+Kabukan+Tarub+Tegal'}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-map-bar"
            >
              <MapPin size={16} />
              <span>
                {settings?.address || 'Jln Mbah Buka RT 04/RW 01, Kabukan Tengah, Tarub, Tegal'}
                <small> ({settings?.landmark || '100m dari SD Kabukan 01'})</small>
              </span>
              <ExternalLink size={15} />
            </a>
          </div>

          <div className="contact-form-wrap">
            {submitted ? (
              <div className="contact-success">
                <div className="contact-success-icon">
                  <MessageCircle size={36} />
                </div>
                <h3>Pesanan Terkirim!</h3>
                <p>
                  Terima kasih <strong style={{ color: 'var(--text)' }}>{form.name}</strong>!
                  {errorMsg ? ` ${errorMsg}` : ' Pesanan telah tersimpan dan WhatsApp sudah terbuka otomatis.'} Jika belum terbuka, klik tombol di bawah.
                </p>
                <button
                  className="btn-wa"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => sendWhatsApp(form)}
                >
                  <MessageCircle size={18} /> Buka WhatsApp
                </button>
                <button
                  className="btn btn-ghost"
                  style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}
                  onClick={handleReset}
                >
                  Pesan Lagi
                </button>
              </div>
            ) : (
              <>
                <h3 className="contact-form-title">Form Pemesanan</h3>
                <p className="contact-form-sub">
                  Pesanan akan langsung terkirim ke WhatsApp kami secara otomatis.
                </p>
                <div className="wa-badge">
                  <MessageCircle size={15} />
                  Terhubung ke WhatsApp Pemilik
                </div>

                <form className="contact-form" onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label className="form-label">
                      <User size={11} style={{ display: 'inline', marginRight: '0.4rem' }} />
                      Nama Lengkap *
                    </label>
                    <input
                      className="form-input"
                      name="name"
                      placeholder="Nama kamu"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">
                        <Mail size={11} style={{ display: 'inline', marginRight: '0.4rem' }} />Email
                      </label>
                      <input
                        className="form-input"
                        type="email"
                        name="email"
                        placeholder="email@kamu.com"
                        value={form.email}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">
                        <Phone size={11} style={{ display: 'inline', marginRight: '0.4rem' }} />No. HP/WA *
                      </label>
                      <input
                        className="form-input"
                        type="tel"
                        name="phone"
                        placeholder="08xxxxxxxxxx"
                        value={form.phone}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Pilih Layanan *</label>
                    <select
                      className="form-select"
                      name="service"
                      value={form.service}
                      onChange={handleChange}
                      required
                    >
                      <option value="">-- Pilih layanan --</option>
                      {services && services.map((s) => (
                        <option key={s.id} value={s.name}>{s.name}</option>
                      ))}
                      <option value="Konsultasi Look Pengantin">Konsultasi Look Pengantin</option>
                      <option value="Kelas Makeup">Daftar Kelas Makeup</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <Calendar size={11} style={{ display: 'inline', marginRight: '0.4rem' }} />
                      Tanggal Acara
                    </label>
                    <input
                      className="form-input"
                      type="date"
                      name="date"
                      value={form.date}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <MessageSquare size={11} style={{ display: 'inline', marginRight: '0.4rem' }} />
                      Pesan Tambahan
                    </label>
                    <textarea
                      className="form-textarea"
                      name="message"
                      placeholder="Ceritakan konsep riasan / perintilan yang kamu inginkan..."
                      value={form.message}
                      onChange={handleChange}
                      rows={3}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-wa"
                    disabled={loading}
                    style={{ width: '100%', justifyContent: 'center', padding: '1.35rem' }}
                  >
                    {loading ? 'Menyimpan...' : (<><MessageCircle size={18} /> Kirim via WhatsApp</>)}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
