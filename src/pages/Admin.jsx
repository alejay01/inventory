import { useState } from 'react';
import useInventoryStore from '../store/inventoryStore';
import useAuthStore from '../store/authStore';
import { Settings, Plus, Trash2, ShieldAlert } from 'lucide-react';

const AdminCard = ({ title, items, addFn, deleteFn, value, setValue, placeholder }) => {
  const handleAdd = (e) => {
    e.preventDefault();
    if (value.trim()) {
      addFn(value.trim());
      setValue('');
    }
  };

  const handleDelete = (item) => {
    if (window.confirm(`Are you sure you want to delete "${item}"? This will remove it from dropdown menus globally.`)) {
      deleteFn(item);
    }
  };

  return (
    <div className="glass-card p-6">
      <h3 className="mb-4">{title}</h3>
      <div className="mb-4" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {items.map(item => (
          <div key={item} className="badge badge-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {item}
            <button className="text-muted hover:text-danger" style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }} onClick={() => handleDelete(item)}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {items.length === 0 && <span className="text-sm text-muted">No items defined.</span>}
      </div>
      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem' }}>
        <input 
          type="text" 
          className="input-field" 
          style={{ marginBottom: 0 }}
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem' }}>
          <Plus size={20} />
        </button>
      </form>
    </div>
  );
};

export default function Admin() {
  const { user } = useAuthStore();
  
  const { 
    categories, addCategory, deleteCategory,
    vendors, addVendor, deleteVendor,
    baseUnits, addBaseUnit, deleteBaseUnit,
    orderUnits, addOrderUnit, deleteOrderUnit
  } = useInventoryStore();

  const [newCategory, setNewCategory] = useState('');
  const [newVendor, setNewVendor] = useState('');
  const [newBaseUnit, setNewBaseUnit] = useState('');
  const [newOrderUnit, setNewOrderUnit] = useState('');

  if (user?.role !== 'Admin') {
    return (
      <div className="container animate-fade-in text-center mt-12">
        <ShieldAlert size={64} className="mx-auto text-danger mb-4 opacity-50" />
        <h2>Access Denied</h2>
        <p className="text-secondary">You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in">
      <div className="page-header flex-between">
        <div>
          <h1>Admin Settings</h1>
          <p className="text-secondary">Manage global dropdown fields and system configurations.</p>
        </div>
        <Settings size={32} className="text-primary opacity-50" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
        <AdminCard 
          title="Item Categories" 
          items={categories} 
          addFn={addCategory} 
          deleteFn={deleteCategory} 
          value={newCategory} 
          setValue={setNewCategory} 
          placeholder="New Category" 
        />
        <AdminCard 
          title="Preferred Vendors" 
          items={vendors} 
          addFn={addVendor} 
          deleteFn={deleteVendor} 
          value={newVendor} 
          setValue={setNewVendor} 
          placeholder="New Vendor" 
        />
        <AdminCard 
          title="Base Units (e.g. lbs, each)" 
          items={baseUnits} 
          addFn={addBaseUnit} 
          deleteFn={deleteBaseUnit} 
          value={newBaseUnit} 
          setValue={setNewBaseUnit} 
          placeholder="New Base Unit" 
        />
        <AdminCard 
          title="Order Units (e.g. case, pack)" 
          items={orderUnits} 
          addFn={addOrderUnit} 
          deleteFn={deleteOrderUnit} 
          value={newOrderUnit} 
          setValue={setNewOrderUnit} 
          placeholder="New Order Unit" 
        />
      </div>
    </div>
  );
}
