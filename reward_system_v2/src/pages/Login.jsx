import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Phone, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login } = useStore();
  const [phone, setPhone] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    if (phone.length > 5) {
      login(phone);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--black)', color: 'var(--white)' }}>
      {/* Hero Image Section */}
      <div style={{ 
        flex: '1', 
        backgroundImage: 'url(/assets/hero-flamin.png)', 
        backgroundSize: 'cover', 
        backgroundPosition: 'center',
        position: 'relative'
      }}>
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(17,17,17,1) 100%)'
        }}></div>
      </div>

      {/* Login Form Section */}
      <div style={{ padding: '32px 24px', zIndex: 10, marginTop: '-100px' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '8px', color: 'var(--white)' }}>
          The Boudin Company <span className="text-brand-red">Rewards</span>
        </h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '15px', marginBottom: '32px' }}>
          Enter your phone number to sign in or join for free.
        </p>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <div style={{ position: 'relative' }}>
              <Phone size={20} color="var(--gray-500)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="tel" 
                className="input-field" 
                placeholder="(555) 000-0000" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ width: '100%', paddingLeft: '48px', backgroundColor: 'rgba(255,255,255,0.1)', color: 'var(--white)', border: '1px solid rgba(255,255,255,0.2)' }}
              />
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '16px', marginTop: '16px', fontSize: '16px' }}>
            Continue
            <ArrowRight size={20} />
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '12px', color: 'var(--gray-700)' }}>
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </div>
      </div>
    </div>
  );
}
