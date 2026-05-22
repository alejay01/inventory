import { useState, useEffect } from 'react';
import { MapPin, X } from 'lucide-react';

export default function GeoFenceMock() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Simulate detecting the user near the restaurant after 3 seconds
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="animate-slide-up" style={{
      position: 'fixed',
      top: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '90%',
      maxWidth: '400px',
      background: 'rgba(17, 17, 17, 0.95)',
      backdropFilter: 'blur(10px)',
      color: 'white',
      padding: '16px',
      borderRadius: '16px',
      boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
      zIndex: 100,
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px',
      border: '1px solid rgba(255,255,255,0.1)'
    }}>
      <div style={{ background: 'var(--red)', padding: '10px', borderRadius: '50%', flexShrink: 0 }}>
        <MapPin size={24} color="white" />
      </div>
      
      <div style={{ flex: 1 }}>
        <h4 style={{ margin: '0 0 4px 0', fontSize: '15px' }}>You're near The Boudin Company!</h4>
        <p style={{ margin: 0, fontSize: '13px', color: 'var(--gray-500)', lineHeight: '1.4' }}>
          Stop by to use your Free Boudin Ball reward, or tap to open your Member QR code for check-in.
        </p>
      </div>

      <button onClick={() => setIsVisible(false)} style={{ background: 'none', border: 'none', color: 'var(--gray-500)', cursor: 'pointer', padding: '4px' }}>
        <X size={16} />
      </button>
    </div>
  );
}
