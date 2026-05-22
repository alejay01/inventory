import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useStore } from './store/useStore';
import { Wallet, Users, Settings, LogOut } from 'lucide-react';
import CustomerWallet from './pages/CustomerWallet';
import StaffConsole from './pages/StaffConsole';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';

function Navigation() {
  const location = useLocation();
  const setRole = useStore(state => state.setRole);

  const navItems = [
    { path: '/', label: 'Wallet', icon: Wallet, role: 'customer' },
    { path: '/staff', label: 'Staff', icon: Users, role: 'staff' },
    { path: '/admin', label: 'Admin', icon: Settings, role: 'admin' },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => setRole(item.role)}
          >
            <Icon className="nav-icon" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function App() {
  const { currentUser, logout } = useStore();

  if (!currentUser) {
    return <Login />;
  }

  return (
    <Router>
      <div className="app-container">
        <header className="app-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', background: 'var(--red)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: 'white', fontWeight: 'bold' }}>TBC</span>
            </div>
            <div>
              <h1 style={{ fontSize: '18px', margin: 0 }}>The Boudin Company</h1>
              <p style={{ fontSize: '12px', color: 'var(--gray-500)', margin: 0 }}>Rewards</p>
            </div>
          </div>
          <button onClick={logout} style={{ background: 'none', border: 'none', color: 'var(--gray-500)', cursor: 'pointer' }}>
            <LogOut size={20} />
          </button>
        </header>

        <main style={{ paddingBottom: '80px' }}>
          <Routes>
            <Route path="/" element={<CustomerWallet />} />
            <Route path="/staff" element={<StaffConsole />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
        
        <Navigation />
      </div>
    </Router>
  );
}

export default App;
