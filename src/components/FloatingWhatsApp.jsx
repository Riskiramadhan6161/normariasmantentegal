import { MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function FloatingWhatsApp() {
  const { openWhatsAppMessage, settings } = useApp();

  const handleClick = () => {
    openWhatsAppMessage(
      `Halo ${settings?.businessName || 'Norma Rias'}! Saya ingin konsultasi / tanya jadwal rias pengantin & makeup.`
    );
  };

  return (
    <button
      type="button"
      className="floating-wa"
      onClick={handleClick}
      aria-label="Chat WhatsApp Norma Rias"
      title="Chat WhatsApp"
    >
      <span className="floating-wa-pulse" />
      <MessageCircle size={24} />
      <span className="floating-wa-label">Chat WA</span>
    </button>
  );
}
