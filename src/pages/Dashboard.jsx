import { Link } from 'react-router-dom';
import useInventoryStore from '../store/inventoryStore';
import useAuthStore from '../store/authStore';
import { AlertTriangle, Package, DollarSign, TrendingUp, TrendingDown, EyeOff } from 'lucide-react';
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend 
} from 'recharts';

export default function Dashboard() {
  const { items, calculateCost } = useInventoryStore();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'Admin';

  const lowStockItems = items.filter((item) => item.quantity <= item.parLevel);
  const totalItemsCount = items.length;

  // Calculate Financial Metrics (Only calculate if admin to save performance)
  let totalRawValue = 0;
  let totalPreparedValue = 0;
  let categoryDataRaw = {};
  let pieData = [];
  let topCostItems = [];

  if (isAdmin) {
    items.forEach(item => {
      const costPerBase = calculateCost(item.id);
      const totalValue = costPerBase * item.quantity;
      if (item.type === 'raw') totalRawValue += totalValue;
      if (item.type === 'prepared') totalPreparedValue += totalValue;

      if (!categoryDataRaw[item.category]) categoryDataRaw[item.category] = 0;
      categoryDataRaw[item.category] += totalValue;
    });

    pieData = Object.keys(categoryDataRaw)
      .filter(cat => categoryDataRaw[cat] > 0)
      .map(cat => ({
        name: cat,
        value: Number(categoryDataRaw[cat].toFixed(2))
      }));

    topCostItems = [...items]
      .map(item => ({
        name: item.name,
        totalValue: Number((calculateCost(item.id) * item.quantity).toFixed(2))
      }))
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 5);
  }

  const totalInventoryValue = totalRawValue + totalPreparedValue;
  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

  return (
    <div className="container animate-fade-in">
      <div className="page-header">
        <h1>Dashboard Analytics</h1>
        <p className="text-secondary">Real-time overview of your inventory value and alerts.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {isAdmin ? (
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <div className="flex-between">
              <div>
                <p className="text-secondary text-sm font-medium uppercase tracking-wider mb-1">Total Inv. Value</p>
                <h2 style={{ margin: 0, fontSize: '2rem' }}>${totalInventoryValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
              </div>
              <div className="bg-primary bg-opacity-20 p-3 rounded" style={{ borderRadius: '12px' }}>
                <DollarSign size={24} className="text-primary" />
              </div>
            </div>
            <div className="mt-4 text-sm text-muted">
              Raw: ${totalRawValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} | Prep: ${totalPreparedValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        ) : (
          <div className="glass-card flex-center text-center" style={{ padding: '1.5rem', flexDirection: 'column' }}>
            <EyeOff size={32} className="text-muted mb-2" />
            <p className="text-secondary text-sm font-medium uppercase tracking-wider mb-1">Financial Data Hidden</p>
            <div className="text-xs text-muted">Requires Admin Access</div>
          </div>
        )}

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div className="flex-between">
            <div>
              <p className="text-secondary text-sm font-medium uppercase tracking-wider mb-1">Total Items Tracked</p>
              <h2 style={{ margin: 0, fontSize: '2rem' }}>{totalItemsCount}</h2>
            </div>
            <div className="p-3 rounded" style={{ background: 'rgba(16, 185, 129, 0.2)', borderRadius: '12px' }}>
              <Package size={24} className="text-success" />
            </div>
          </div>
          <div className="mt-4 text-sm text-success flex" style={{ alignItems: 'center', gap: '0.25rem' }}>
            <TrendingUp size={16} /> All systems operational
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', border: lowStockItems.length > 0 ? '1px solid rgba(239, 68, 68, 0.3)' : '' }}>
          <div className="flex-between">
            <div>
              <p className="text-secondary text-sm font-medium uppercase tracking-wider mb-1">Low Stock Alerts</p>
              <h2 style={{ margin: 0, fontSize: '2rem' }} className={lowStockItems.length > 0 ? 'text-danger' : 'text-success'}>
                {lowStockItems.length}
              </h2>
            </div>
            <div className="p-3 rounded" style={{ background: lowStockItems.length > 0 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)', borderRadius: '12px' }}>
              <AlertTriangle size={24} className={lowStockItems.length > 0 ? 'text-danger' : 'text-success'} />
            </div>
          </div>
          {lowStockItems.length > 0 ? (
            <Link to="/shopping" className="mt-4 text-sm text-danger flex hover:underline" style={{ alignItems: 'center', gap: '0.25rem' }}>
              <TrendingDown size={16} /> Needs attention! Generate List
            </Link>
          ) : (
            <div className="mt-4 text-sm text-success">Stock levels are healthy.</div>
          )}
        </div>
      </div>

      {/* Charts Section - Admin Only */}
      {isAdmin && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            
            {/* Pie Chart: Value by Category */}
            <div className="glass-card" style={{ padding: '1.5rem', height: '400px', display: 'flex', flexDirection: 'column' }}>
              <h3 className="mb-4">Inventory Value by Category</h3>
              <div style={{ flex: 1, minHeight: 0 }}>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', borderRadius: '8px' }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex-center text-muted h-full" style={{ height: '100%' }}>No value data available.</div>
                )}
              </div>
            </div>

            {/* Bar Chart: Top Costliest Items */}
            <div className="glass-card" style={{ padding: '1.5rem', height: '400px', display: 'flex', flexDirection: 'column' }}>
              <h3 className="mb-4">Top 5 Costliest Assets</h3>
              <div style={{ flex: 1, minHeight: 0 }}>
                {topCostItems.length > 0 && topCostItems[0].totalValue > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topCostItems} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" horizontal={false} />
                      <XAxis type="number" tickFormatter={(value) => `$${value}`} stroke="var(--text-muted)" />
                      <YAxis dataKey="name" type="category" width={100} stroke="var(--text-muted)" tick={{fontSize: 12}} />
                      <Tooltip 
                        formatter={(value) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', borderRadius: '8px' }}
                      />
                      <Bar dataKey="totalValue" fill="var(--primary)" radius={[0, 4, 4, 0]} name="Total Value" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex-center text-muted h-full" style={{ height: '100%' }}>No value data available.</div>
                )}
              </div>
            </div>

          </div>

          <div className="glass-card p-6 mt-8 mb-8 border-l-4" style={{ borderLeftColor: 'var(--primary)' }}>
            <h3>Need to share these reports?</h3>
            <p className="text-secondary mt-2">
              Head over to the <Link to="/reports" className="text-primary hover:underline">Reports</Link> tab to instantly generate and download a comprehensive CSV breakdown of your entire inventory and live Cost of Goods.
            </p>
          </div>
        </  >
      )}
    </div>
  );
}
