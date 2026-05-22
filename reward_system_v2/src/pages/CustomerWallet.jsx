import { useState } from 'react';
import { useStore } from '../store/useStore';
import { QrCode, Star, Gift, Share2, CheckCircle } from 'lucide-react';
import BoudinSpin from '../components/BoudinSpin';
import GeoFenceMock from '../components/GeoFenceMock';

export default function CustomerWallet() {
  const { currentUser, addSpin } = useStore();
  const [showQR, setShowQR] = useState(false);
  const [checkedInSocial, setCheckedInSocial] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const activeCoupons = currentUser.coupons.filter(c => c.status === 'issued');

  const handleSocialCheckin = () => {
    if (checkedInSocial) return;
    // Simulate redirecting to FB / Insta
    alert("Redirecting to Facebook/Instagram to Check In at The Boudin Company...");
    setTimeout(() => {
      setCheckedInSocial(true);
      addSpin(); // Grant a spin!
    }, 1500);
  };

  if (!showDetails) {
    return (
      <div className="animate-slide-up" style={{ 
        height: '100vh', 
        display: 'flex', 
        flexDirection: 'column', 
        backgroundColor: '#bc141a', // Match the red from the image
        backgroundImage: 'radial-gradient(circle, #d71920 0%, #9f1016 100%)',
        color: 'white',
        textAlign: 'center',
        padding: '40px 20px',
        marginTop: '-80px', // Pull up over the header spacing
        position: 'relative',
        zIndex: 50
      }}>
        {/* TBC Rewards Typography */}
        <div style={{ marginTop: '60px' }}>
          <h1 style={{ fontSize: '52px', fontWeight: '900', letterSpacing: '2px', margin: 0, textShadow: '2px 4px 10px rgba(0,0,0,0.3)' }}>TBC</h1>
          <h2 style={{ fontSize: '28px', color: 'var(--gold)', fontWeight: '800', letterSpacing: '4px', margin: 0, textTransform: 'uppercase', textShadow: '1px 2px 5px rgba(0,0,0,0.4)' }}>Rewards</h2>
        </div>

        {/* Center Food Image */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '20px 0' }}>
          <div style={{ 
            width: '280px', 
            height: '280px', 
            borderRadius: '50%', 
            overflow: 'hidden',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
            border: '4px solid rgba(255,255,255,0.1)'
          }}>
            <img src="/assets/tbc-goods.png" alt="Delicious Food" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>

        {/* Points Display */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ fontSize: '64px', fontWeight: '900', textShadow: '2px 4px 15px rgba(0,0,0,0.3)', lineHeight: '1' }}>
            {currentUser.points}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <span style={{ color: 'var(--gold)', fontSize: '20px' }}>►</span>
            <span style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '2px', color: 'var(--gold)', textTransform: 'uppercase' }}>Points</span>
            <span style={{ color: 'var(--gold)', fontSize: '20px' }}>◄</span>
          </div>
        </div>

        {/* Continue Button */}
        <button 
          onClick={() => setShowDetails(true)} 
          className="btn"
          style={{ 
            backgroundColor: 'var(--white)', 
            color: '#bc141a', 
            padding: '18px 32px', 
            fontSize: '18px', 
            fontWeight: 'bold', 
            boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
            width: '100%'
          }}
        >
          View Wallet Details
        </button>
      </div>
    );
  }

  return (
    <div className="animate-slide-up" style={{ padding: '20px' }}>
      <GeoFenceMock />

      {/* Profile Card with Image Background */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', position: 'relative', overflow: 'hidden', color: 'white' }}>
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0,
          backgroundImage: 'url(/assets/tbc-goods.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.4)'
        }}></div>

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '24px', marginBottom: '4px' }}>Hi, {currentUser.name}!</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.8)', fontSize: '13px', fontWeight: '600' }}>
              <Star size={14} style={{ color: 'var(--gold)' }} />
              {currentUser.tier}
            </div>
          </div>
          <div className="points-badge animate-float">
            <span>{currentUser.points.toLocaleString()}</span>
            <span style={{ fontSize: '10px', textTransform: 'uppercase' }}>Pts</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: '12px' }}>
          <button className="btn btn-primary" style={{ flex: 1, padding: '12px', fontSize: '14px' }} onClick={() => setShowQR(!showQR)}>
            <QrCode size={18} />
            Check-In
          </button>
          <button 
            className="btn" 
            style={{ flex: 1, padding: '12px', fontSize: '14px', background: checkedInSocial ? 'var(--gold)' : 'white', color: checkedInSocial ? 'white' : 'var(--ink)' }} 
            onClick={handleSocialCheckin}
            disabled={checkedInSocial}
          >
            {checkedInSocial ? <CheckCircle size={18} /> : <Share2 size={18} />}
            {checkedInSocial ? 'Earned Spin!' : 'Social Check-in'}
          </button>
        </div>

        {/* Expanded QR View */}
        {showQR && (
          <div className="animate-slide-up" style={{ position: 'relative', zIndex: 1, marginTop: '16px', background: 'white', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
            <img src="/assets/tbc-rewards.png" alt="QR Code" style={{ width: '120px', height: '120px', objectFit: 'contain' }} />
            <p style={{ color: 'var(--ink)', fontSize: '12px', marginTop: '8px', fontWeight: 'bold' }}>Scan at counter</p>
          </div>
        )}
      </div>

      {/* Gamification Area */}
      <BoudinSpin />

      {/* Boudin Passport */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '12px' }}>
          <div>
            <h3 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              Boudin Passport
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>10 visits = Free Reward</p>
          </div>
          <span style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--red)' }}>
            {currentUser.visits} / 10
          </span>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <div className="passport-grid">
            {[...Array(10)].map((_, i) => (
              <div key={i} className={`stamp-slot ${i < currentUser.visits ? 'filled' : ''}`}>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Wallet / Coupons */}
      <div>
        <h3 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Gift size={18} color="var(--red)" />
          Your Rewards
        </h3>

        {activeCoupons.length === 0 ? (
          <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', color: 'var(--gray-500)' }}>
            No active rewards. Keep visiting!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activeCoupons.map(coupon => (
              <div key={coupon.id} className="coupon-card">
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <h4 style={{ fontSize: '20px', marginBottom: '8px' }}>{coupon.title}</h4>
                  <p style={{ fontSize: '13px', opacity: 0.9, marginBottom: '20px', maxWidth: '80%' }}>
                    {coupon.description}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold', letterSpacing: '1px' }}>
                      {coupon.serial}
                    </div>
                    <button className="btn" style={{ background: 'var(--white)', color: 'var(--red)', padding: '8px 16px', fontSize: '13px' }}>
                      Use Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
