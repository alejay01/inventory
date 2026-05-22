import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ChefHat, ShoppingCart, Truck, LogOut, Menu, X, Sparkles } from 'lucide-react';
import { useState } from 'react';
import useAuthStore from './store/authStore';

import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import ShoppingList from './pages/ShoppingList';
import Production from './pages/Production';
import AiRecipes from './pages/AiRecipes';
import Admin from './pages/Admin';
import Reports from './pages/Reports';
import { Settings, FileSpreadsheet } from 'lucide-react';

function Sidebar({ mobileOpen, setMobileOpen }) {
  const location = useLocation();
  const { user, logout } = useAuthStore();
  
  const navLinks = [
    { path: '/', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/inventory', name: 'Inventory', icon: <Package size={20} /> },
    { path: '/shopping', name: 'Shopping & Receiving', icon: <ShoppingCart size={20} /> },
    { path: '/production', name: 'Production', icon: <ChefHat size={20} /> },
    { path: '/recipes', name: 'AI Recipes', icon: <Sparkles size={20} /> },
    { path: '/reports', name: 'Reports', icon: <FileSpreadsheet size={20} /> },
  ];

  if (user?.role === 'Admin') {
    navLinks.push({ path: '/admin', name: 'Admin Settings', icon: <Settings size={20} /> });
  }

  const sidebarClass = `sidebar ${mobileOpen ? 'open' : ''}`;

  return (
    <>
      {mobileOpen && <div className="sidebar-overlay" onClick={() => setMobileOpen(false)}></div>}
      <aside className={sidebarClass}>
        <div className="sidebar-header">
          <h2>Boudin Inv</h2>
          <button className="mobile-close" onClick={() => setMobileOpen(false)}><X /></button>
        </div>
        
        <nav className="sidebar-nav">
          {navLinks.map((link) => (
            <Link 
              key={link.path} 
              to={link.path} 
              className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {link.icon}
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <span className="user-name">{user?.username}</span>
            <span className="badge badge-success">{user?.role}</span>
          </div>
          <button className="btn btn-secondary w-full mt-2" onClick={logout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}

function Login() {
  const login = useAuthStore((state) => state.login);
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('Admin');

  const handleLogin = (e) => {
    e.preventDefault();
    if (username.trim()) {
      login(username, role);
    }
  };

  return (
    <div className="login-container glass-card">
      <div className="login-header">
        <h1>The Boudin Co.</h1>
        <p className="text-secondary">Inventory Management</p>
      </div>
      <form onSubmit={handleLogin} className="login-form">
        <div className="input-group">
          <label className="input-label">Username</label>
          <input 
            type="text" 
            className="input-field" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            placeholder="Enter username"
            required
          />
        </div>
        <div className="input-group">
          <label className="input-label">Role</label>
          <select className="input-field" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="Admin">Admin</option>
            <option value="Staff">Staff</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary w-full">Login</button>
      </form>
    </div>
  );
}

function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <main className="main-content">
        <header className="mobile-header">
          <button className="menu-btn" onClick={() => setMobileOpen(true)}>
            <Menu />
          </button>
          <h2>Boudin Inv</h2>
        </header>
        <div className="content-scroll">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/shopping" element={<ShoppingList />} />
            <Route path="/production" element={<Production />} />
            <Route path="/recipes" element={<AiRecipes />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function App() {
  const user = useAuthStore((state) => state.user);

  return (
    <Router>
      {!user ? (
        <div className="login-screen">
          <Login />
        </div>
      ) : (
        <AppLayout />
      )}
    </Router>
  );
}

export default App;
