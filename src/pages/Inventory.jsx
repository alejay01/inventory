import { useState } from 'react';
import useInventoryStore from '../store/inventoryStore';
import useAuthStore from '../store/authStore';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';

export default function Inventory() {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'Admin';

  const { 
    items, addItem, updateItem, deleteItem, calculateCost,
    categories, vendors, baseUnits, orderUnits 
  } = useInventoryStore();
  
  const [activeTab, setActiveTab] = useState('raw'); // 'raw' or 'prepared'
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  
  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category: categories[0] || 'Uncategorized',
    type: 'raw',
    quantity: 0,
    parLevel: 0,
    baseUnit: baseUnits[0] || 'lbs',
    orderUnit: orderUnits[0] || 'case',
    orderUnitConversion: 1,
    costPerOrderUnit: 0,
    preferredVendor: 'None',
    recipe: []
  });

  const filteredItems = items.filter(item => {
    const matchesTab = item.type === activeTab;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || item.category === filterCategory;
    return matchesTab && matchesSearch && matchesCategory;
  });

  const rawIngredients = items.filter(i => i.type === 'raw');

  const openModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({...item, recipe: item.recipe || []});
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        category: activeTab === 'prepared' ? (categories.find(c => c === 'Prepared Items') || categories[0]) : categories[0],
        type: activeTab,
        quantity: 0,
        parLevel: 0,
        baseUnit: baseUnits[0] || 'lbs',
        orderUnit: orderUnits[0] || 'case',
        orderUnitConversion: 1,
        costPerOrderUnit: 0,
        preferredVendor: 'None',
        recipe: []
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const dataToSave = {
      ...formData,
      quantity: Number(formData.quantity),
      parLevel: Number(formData.parLevel),
      orderUnitConversion: Number(formData.orderUnitConversion),
      costPerOrderUnit: Number(formData.costPerOrderUnit)
    };

    if (editingItem) {
      updateItem(editingItem.id, dataToSave);
    } else {
      addItem(dataToSave);
    }
    closeModal();
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to delete ${name}?\n\nThis will remove it from all shopping and production lists.`)) {
      deleteItem(id);
    }
  };

  // Recipe Builder Helpers
  const addRecipeIngredient = () => {
    setFormData({
      ...formData,
      recipe: [...formData.recipe, { ingredientId: '', quantityUsed: 1 }]
    });
  };

  const updateRecipeIngredient = (index, field, value) => {
    const newRecipe = [...formData.recipe];
    newRecipe[index][field] = field === 'quantityUsed' ? Number(value) : value;
    setFormData({ ...formData, recipe: newRecipe });
  };

  const removeRecipeIngredient = (index) => {
    const newRecipe = [...formData.recipe];
    newRecipe.splice(index, 1);
    setFormData({ ...formData, recipe: newRecipe });
  };

  return (
    <div className="container animate-fade-in">
      <div className="page-header flex-between">
        <div>
          <h1>Inventory Management</h1>
          <p className="text-secondary">Track costs, build recipes, and manage stock.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={20} /> Add Item
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)' }}>
        <button 
          className={`btn ${activeTab === 'raw' ? 'btn-primary' : 'btn-secondary'}`} 
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: activeTab === 'raw' ? 'none' : '' }}
          onClick={() => setActiveTab('raw')}
        >
          Raw Ingredients
        </button>
        <button 
          className={`btn ${activeTab === 'prepared' ? 'btn-primary' : 'btn-secondary'}`} 
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: activeTab === 'prepared' ? 'none' : '' }}
          onClick={() => setActiveTab('prepared')}
        >
          Prepared Items & Recipes
        </button>
      </div>

      <div className="filters-bar flex-between mb-4" style={{ gap: '1rem', flexWrap: 'wrap' }}>
        <div className="input-group" style={{ flex: 1, minWidth: '250px', marginBottom: 0 }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="input-field" 
              placeholder={`Search ${activeTab} items...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2.5rem', width: '100%' }}
            />
          </div>
        </div>
        
        <div className="input-group" style={{ minWidth: '200px', marginBottom: 0 }}>
          <select 
            className="input-field" 
            value={filterCategory} 
            onChange={(e) => setFilterCategory(e.target.value)}
            style={{ width: '100%' }}
          >
            <option value="All">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Item Details</th>
                <th>Category</th>
                {activeTab === 'raw' && <th>Vendor</th>}
                <th>Current Qty</th>
                <th>Par Level</th>
                {isAdmin && activeTab === 'raw' && <th>Cost (Per Base)</th>}
                {isAdmin && activeTab === 'prepared' && <th>Cost of Goods (COG)</th>}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-8 text-secondary">No {activeTab} items found.</td>
                </tr>
              ) : (
                filteredItems.map(item => {
                  const costPerBase = item.type === 'raw' ? calculateCost(item.id) : 0;
                  const cog = item.type === 'prepared' ? calculateCost(item.id) : 0;
                  
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-muted">1 {item.orderUnit} = {item.orderUnitConversion} {item.baseUnit}</div>
                      </td>
                      <td><span className="badge badge-secondary">{item.category}</span></td>
                      {activeTab === 'raw' && <td><span className="text-sm text-muted">{item.preferredVendor || 'None'}</span></td>}
                      <td>
                        <div className={`font-medium ${item.quantity <= item.parLevel ? 'text-danger' : ''}`}>
                          {item.quantity} {item.baseUnit}
                        </div>
                      </td>
                      <td>{item.parLevel} {item.baseUnit}</td>
                      {isAdmin && activeTab === 'raw' && <td>${costPerBase.toFixed(2)} / {item.baseUnit}</td>}
                      {isAdmin && activeTab === 'prepared' && <td className="text-success font-medium">${cog.toFixed(2)} / batch</td>}
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => openModal(item)}>
                            <Edit2 size={16} />
                          </button>
                          {isAdmin && (
                            <button className="btn btn-danger" style={{ padding: '0.5rem' }} onClick={() => handleDelete(item.id, item.name)}>
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Main Form Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-card animate-fade-in" style={{ maxWidth: '800px' }}>
            <div className="flex-between mb-4">
              <h2>{editingItem ? 'Edit Item' : 'Add New Item'}</h2>
              <button className="mobile-close" style={{ display: 'block' }} onClick={closeModal}><X /></button>
            </div>
            
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Item Name</label>
                  <input type="text" className="input-field" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                </div>
                <div className="input-group">
                  <label className="input-label">Category</label>
                  <select className="input-field" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {formData.type === 'raw' && (
                <div style={{ display: 'grid', gridTemplateColumns: isAdmin ? '1fr 1fr' : '1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Preferred Vendor</label>
                    <select className="input-field" value={formData.preferredVendor} onChange={(e) => setFormData({...formData, preferredVendor: e.target.value})}>
                      {vendors.map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                  </div>
                  {isAdmin && (
                    <div className="input-group">
                      <label className="input-label">Cost per Order Unit ($)</label>
                      <input type="number" step="0.01" className="input-field" value={formData.costPerOrderUnit} onChange={(e) => setFormData({...formData, costPerOrderUnit: e.target.value})} required />
                    </div>
                  )}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Current Qty (Base Unit)</label>
                  <input type="number" step="0.1" className="input-field" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} required />
                </div>
                <div className="input-group">
                  <label className="input-label">Par Level (Base Unit)</label>
                  <input type="number" step="0.1" className="input-field" value={formData.parLevel} onChange={(e) => setFormData({...formData, parLevel: e.target.value})} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Base Unit</label>
                  <select className="input-field" value={formData.baseUnit} onChange={(e) => setFormData({...formData, baseUnit: e.target.value})} required>
                    {baseUnits.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Order Unit</label>
                  <select className="input-field" value={formData.orderUnit} onChange={(e) => setFormData({...formData, orderUnit: e.target.value})} required>
                    {orderUnits.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Conv. (1 Order = ? Base)</label>
                  <input type="number" step="0.1" className="input-field" value={formData.orderUnitConversion} onChange={(e) => setFormData({...formData, orderUnitConversion: e.target.value})} required />
                </div>
              </div>

              {/* Recipe Builder for Prepared Items - Only Admin can see/edit recipes */}
              {formData.type === 'prepared' && isAdmin && (
                <div className="mt-8 p-4 bg-surface rounded" style={{ borderRadius: '8px', border: '1px solid var(--border)' }}>
                  <div className="flex-between mb-4">
                    <h3>Recipe / Bill of Materials</h3>
                    <button type="button" className="btn btn-secondary text-sm" onClick={addRecipeIngredient}>
                      <Plus size={16} /> Add Ingredient
                    </button>
                  </div>
                  
                  {formData.recipe.length === 0 ? (
                    <p className="text-secondary text-sm text-center">No ingredients added to this recipe.</p>
                  ) : (
                    formData.recipe.map((req, index) => (
                      <div key={index} style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'center' }}>
                        <select 
                          className="input-field" 
                          style={{ flex: 2, marginBottom: 0 }}
                          value={req.ingredientId}
                          onChange={(e) => updateRecipeIngredient(index, 'ingredientId', e.target.value)}
                          required
                        >
                          <option value="" disabled>Select Raw Ingredient</option>
                          {rawIngredients.map(r => <option key={r.id} value={r.id}>{r.name} (per {r.baseUnit})</option>)}
                        </select>
                        <input 
                          type="number" 
                          step="0.1"
                          min="0.1"
                          className="input-field" 
                          style={{ flex: 1, marginBottom: 0 }}
                          placeholder={`Qty used`}
                          value={req.quantityUsed}
                          onChange={(e) => updateRecipeIngredient(index, 'quantityUsed', e.target.value)}
                          required
                        />
                        <button type="button" className="btn btn-danger" style={{ padding: '0.75rem' }} onClick={() => removeRecipeIngredient(index)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              <div className="flex-between mt-8">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingItem ? 'Save Changes' : 'Add Item'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
