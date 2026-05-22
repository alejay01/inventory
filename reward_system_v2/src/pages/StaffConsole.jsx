import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Search, UserCheck, DollarSign, CheckCircle } from 'lucide-react';

export default function StaffConsole() {
  const { currentUser, recordVisit, redeemCoupon } = useStore();
  const [ticketAmount, setTicketAmount] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [message, setMessage] = useState('');

  const handleRecordVisit = (e) => {
    e.preventDefault();
    if (!ticketAmount || isNaN(ticketAmount)) return;
    
    recordVisit(parseFloat(ticketAmount));
    setMessage(`Visit recorded! Earned ${Math.floor(ticketAmount * 10)} points.`);
    setTicketAmount('');
    
    setTimeout(() => setMessage(''), 3000);
  };

  const handleRedeemCoupon = (e) => {
    e.preventDefault();
    if (!couponCode) return;

    // In a real app we'd search by serial. Here we just mock it for the current user's first matching coupon
    const coupon = currentUser.coupons.find(c => c.serial.includes(couponCode) && c.status === 'issued');
    
    if (coupon) {
      redeemCoupon(coupon.id);
      setMessage(`Coupon redeemed: ${coupon.title}`);
    } else {
      setMessage('Invalid or already redeemed coupon code.');
    }
    
    setCouponCode('');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="animate-slide-up" style={{ padding: '20px' }}>
      <h2 style={{ fontSize: '24px', marginBottom: '24px' }}>Staff Console</h2>

      {message && (
        <div style={{ background: 'var(--red)', color: 'white', padding: '12px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold' }}>
          <CheckCircle size={18} />
          {message}
        </div>
      )}

      {/* Guest Lookup Mock */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Search size={18} color="var(--red)" />
          Guest Lookup
        </h3>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--gray-100)', padding: '12px', borderRadius: '12px' }}>
          <div style={{ width: '40px', height: '40px', background: 'var(--gold)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <UserCheck size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 'bold' }}>{currentUser.name}</div>
            <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{currentUser.phone} • {currentUser.tier}</div>
          </div>
        </div>
      </div>

      {/* Record Visit */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <DollarSign size={18} color="var(--red)" />
          Record Visit
        </h3>
        <form onSubmit={handleRecordVisit}>
          <div className="input-group">
            <label className="input-label">Ticket Amount ($)</label>
            <input 
              type="number" 
              className="input-field" 
              placeholder="e.g. 24.50" 
              step="0.01"
              value={ticketAmount}
              onChange={(e) => setTicketAmount(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Add Points & Visit
          </button>
        </form>
      </div>

      {/* Redeem Coupon */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle size={18} color="var(--red)" />
          Redeem Coupon
        </h3>
        <form onSubmit={handleRedeemCoupon}>
          <div className="input-group">
            <label className="input-label">Coupon Code / Serial</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="TBC-..."
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-outline" style={{ width: '100%' }}>
            Validate & Redeem
          </button>
        </form>
      </div>

    </div>
  );
}
