import { useState } from 'react';
import { useStore } from '../store/useStore';
import { BarChart3, Users, Gift, AlertTriangle, ChevronDown, ChevronUp, Search, Plus, Minus } from 'lucide-react';

// Reusable Collapsible Component
function CollapsibleSection({ title, children }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="glass-panel" style={{ marginBottom: '12px', overflow: 'hidden' }}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ width: '100%', background: 'transparent', border: 'none', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', color: 'var(--ink)' }}
      >
        <span style={{ fontWeight: 'bold', fontSize: '15px' }}>{title}</span>
        {isOpen ? <ChevronUp size={20} color="var(--gray-500)" /> : <ChevronDown size={20} color="var(--gray-500)" />}
      </button>
      {isOpen && (
        <div style={{ padding: '0 16px 16px 16px', borderTop: '1px solid var(--gray-200)', paddingTop: '16px' }}>
          {children}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const { auditLogs, currentUser, adjustPoints } = useStore();
  const [searchPhone, setSearchPhone] = useState('');
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');

  const stats = [
    { label: 'Total Members', value: '4,281', icon: Users, color: 'var(--gold)' },
    { label: 'Visits Today', value: '142', icon: BarChart3, color: 'var(--red)' },
    { label: 'Rewards Issued', value: '89', icon: Gift, color: '#2ecc71' },
    { label: 'Abuse Flags', value: '2', icon: AlertTriangle, color: '#e74c3c' },
  ];

  const handleAdjustPoints = (e, type) => {
    e.preventDefault();
    if (!adjustAmount || !adjustReason) return;
    const amount = type === 'add' ? parseInt(adjustAmount) : -parseInt(adjustAmount);
    adjustPoints(amount, adjustReason, 'Admin');
    setAdjustAmount('');
    setAdjustReason('');
    alert(`Successfully ${type === 'add' ? 'added' : 'removed'} ${Math.abs(amount)} points.`);
  };

  return (
    <div className="animate-slide-up" style={{ padding: '20px' }}>
      <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>Program Insights</h2>
      <p style={{ color: 'var(--gray-500)', fontSize: '14px', marginBottom: '24px' }}>System health and daily metrics.</p>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '32px' }}>
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="glass-panel" style={{ padding: '16px' }}>
              <Icon size={20} color={stat.color} style={{ marginBottom: '12px' }} />
              <div style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px' }}>{stat.value}</div>
              <div style={{ fontSize: '11px', color: 'var(--gray-500)', textTransform: 'uppercase', fontWeight: 'bold' }}>{stat.label}</div>
            </div>
          );
        })}
      </div>

      <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Management</h3>

      <CollapsibleSection title="Reward Rules">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Visit Milestone</span>
            <span style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Every 10 visits</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Points Earn Rate</span>
            <span style={{ fontSize: '13px', color: 'var(--gray-500)' }}>10 pts / $1 spent</span>
          </div>
          <button className="btn btn-outline" style={{ width: '100%', marginTop: '8px', padding: '10px' }}>Edit Rules</button>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Staff Members">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 'bold' }}>Jane Doe</div>
              <div style={{ fontSize: '11px', color: 'var(--gray-500)' }}>Manager</div>
            </div>
            <span style={{ fontSize: '12px', background: '#e8f5e9', color: '#2ecc71', padding: '4px 8px', borderRadius: '4px' }}>Active</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 'bold' }}>John Smith</div>
              <div style={{ fontSize: '11px', color: 'var(--gray-500)' }}>Cashier</div>
            </div>
            <span style={{ fontSize: '12px', background: '#e8f5e9', color: '#2ecc71', padding: '4px 8px', borderRadius: '4px' }}>Active</span>
          </div>
          <button className="btn btn-secondary" style={{ width: '100%', marginTop: '8px', padding: '10px' }}>Add Staff</button>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Message Queue">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--gray-200)' }}>
            <span style={{ fontSize: '13px' }}>Queued</span>
            <span style={{ fontWeight: 'bold' }}>0</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--gray-200)' }}>
            <span style={{ fontSize: '13px' }}>Processing</span>
            <span style={{ fontWeight: 'bold', color: 'var(--gold)' }}>Dry-Run Mode</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px' }}>Failed</span>
            <span style={{ fontWeight: 'bold', color: '#e74c3c' }}>0</span>
          </div>
          <button className="btn btn-secondary" style={{ width: '100%', marginTop: '8px', padding: '10px' }}>Process Due Messages</button>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Abuse Flags (2)">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ padding: '12px', background: '#fff5f5', borderLeft: '4px solid #e74c3c', borderRadius: '4px' }}>
            <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#c0392b' }}>Rapid Scanning</div>
            <div style={{ fontSize: '11px', color: 'var(--gray-700)' }}>User 555-0100 attempted to redeem 3 coupons in 1 minute.</div>
          </div>
          <button className="btn btn-secondary" style={{ width: '100%', padding: '10px' }}>Review All Flags</button>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Audit Logs">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {auditLogs.map(log => (
            <div key={log.id} style={{ padding: '12px', background: 'rgba(0,0,0,0.03)', borderLeft: `4px solid ${log.action.includes('REVOKE') ? '#e74c3c' : 'var(--gold)'}`, borderRadius: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{log.action}</span>
                <span style={{ fontSize: '11px', color: 'var(--gray-500)' }}>{new Date(log.date).toLocaleTimeString()}</span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--gray-700)' }}>{log.details}</div>
              <div style={{ fontSize: '11px', color: 'var(--gray-500)', marginTop: '4px' }}>By: {log.staff}</div>
            </div>
          ))}
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Member Management">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <div style={{ position: 'relative' }}>
              <Search size={16} color="var(--gray-500)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="text" 
                className="input-field" 
                placeholder="Search by Phone" 
                value={searchPhone}
                onChange={(e) => setSearchPhone(e.target.value)}
                style={{ paddingLeft: '36px' }}
              />
            </div>
          </div>

          {searchPhone && currentUser && (
            <div style={{ background: 'white', padding: '16px', borderRadius: '8px', border: '1px solid var(--gray-200)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{currentUser.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{currentUser.phone}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '16px', color: 'var(--red)' }}>{currentUser.points}</div>
                  <div style={{ fontSize: '11px', color: 'var(--gray-500)' }}>Points</div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--gray-200)', paddingTop: '16px' }}>
                <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '8px' }}>Adjust Points</div>
                <input 
                  type="number" 
                  className="input-field" 
                  placeholder="Amount (e.g. 100)" 
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  style={{ marginBottom: '8px' }}
                />
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Reason for adjustment" 
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  style={{ marginBottom: '12px' }}
                />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-outline" style={{ flex: 1, padding: '10px', color: '#e74c3c', borderColor: '#e74c3c' }} onClick={(e) => handleAdjustPoints(e, 'subtract')}>
                    <Minus size={16} style={{ marginRight: '4px' }} /> Revoke
                  </button>
                  <button className="btn btn-primary" style={{ flex: 1, padding: '10px' }} onClick={(e) => handleAdjustPoints(e, 'add')}>
                    <Plus size={16} style={{ marginRight: '4px' }} /> Add
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* Quick Actions */}
      <h3 style={{ fontSize: '18px', margin: '24px 0 16px 0' }}>Data & Reports</h3>
      <div style={{ display: 'grid', gap: '12px' }}>
        <button className="btn btn-primary" style={{ justifyContent: 'center' }}>Export CSV Data</button>
      </div>

    </div>
  );
}
