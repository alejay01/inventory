import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Gift, RotateCw } from 'lucide-react';

export default function BoudinSpin() {
  const { currentUser, useSpin, recordVisit } = useStore();
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState(null);

  const handleSpin = () => {
    if (currentUser.spins <= 0 || isSpinning) return;
    
    setIsSpinning(true);
    useSpin();
    setResult(null);

    // Simulate wheel spin delay
    setTimeout(() => {
      setIsSpinning(false);
      
      // Random mock result
      const prizes = [
        { type: 'points', value: 50, label: '50 Bonus Points' },
        { type: 'points', value: 100, label: '100 Bonus Points' },
        { type: 'coupon', value: 'free-drink', label: 'Free Brown Sugar Lemonade' },
      ];
      
      const wonPrize = prizes[Math.floor(Math.random() * prizes.length)];
      setResult(wonPrize);

      // We add points directly, for a coupon we'd dispatch to store ideally.
      if (wonPrize.type === 'points') {
        recordVisit(wonPrize.value / 10); // Hack to just add points in mock
      }
    }, 2000);
  };

  if (currentUser.spins === 0 && !result) {
    return null; // Don't show if no spins available
  }

  return (
    <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(215, 25, 32, 0.1) 0%, rgba(201, 148, 43, 0.1) 100%)' }}>
      <h3 style={{ fontSize: '18px', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        <RotateCw size={18} color="var(--red)" />
        The Boudin Spin
      </h3>
      <p style={{ fontSize: '13px', color: 'var(--gray-700)', marginBottom: '16px' }}>
        You have {currentUser.spins} spin{currentUser.spins !== 1 ? 's' : ''} available today!
      </p>

      {/* The Visual Wheel Area */}
      <div style={{ position: 'relative', width: '160px', height: '160px', margin: '0 auto 20px auto' }}>
        <img 
          src="/assets/gamification-wheel.png" 
          alt="Spin Wheel" 
          style={{
            width: '100%', 
            height: '100%', 
            objectFit: 'contain',
            transition: 'transform 2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            transform: isSpinning ? 'rotate(1080deg)' : 'rotate(0deg)',
            filter: 'drop-shadow(0 10px 15px rgba(0,0,0,0.2))'
          }}
        />
        {/* Center Pointer */}
        <div style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', width: '0', height: '0', borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: '20px solid var(--red)', zIndex: 10 }}></div>
      </div>

      {!result && !isSpinning && (
        <button className="btn btn-primary animate-pulse-glow" onClick={handleSpin} style={{ width: '100%' }}>
          Spin Now!
        </button>
      )}

      {isSpinning && (
        <button className="btn btn-secondary" disabled style={{ width: '100%' }}>
          Spinning...
        </button>
      )}

      {result && (
        <div className="animate-slide-up" style={{ padding: '16px', background: 'var(--white)', borderRadius: '12px', border: '2px solid var(--gold)' }}>
          <div style={{ color: 'var(--gold)', fontWeight: 'bold', fontSize: '12px', textTransform: 'uppercase', marginBottom: '4px' }}>You Won!</div>
          <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--ink)' }}>{result.label}</div>
        </div>
      )}
    </div>
  );
}
