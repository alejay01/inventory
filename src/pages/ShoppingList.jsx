import { useState, useMemo } from 'react';
import useInventoryStore from '../store/inventoryStore';
import { ShoppingCart, RefreshCw, Copy, CheckCircle, Plus, Trash2, CheckSquare, Search, Filter, Eraser } from 'lucide-react';

export default function ShoppingList() {
  const { 
    items, shoppingList, generateShoppingList, addToShoppingList, 
    updateShoppingListItem, removeFromShoppingList, receiveItem,
    clearCompletedShoppingList, vendors 
  } = useInventoryStore();
  
  const [copiedVendor, setCopiedVendor] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItemId, setNewItemId] = useState('');
  const [newOrderQty, setNewOrderQty] = useState(1);
  const [filterVendor, setFilterVendor] = useState('All');

  const [receivingItem, setReceivingItem] = useState(null);
  const [receiveData, setReceiveData] = useState({ actualQty: 0, actualVendor: 'None', totalCost: 0 });

  // Map shopping list items to their full inventory item data
  const populatedList = useMemo(() => {
    return shoppingList.map(sItem => {
      const invItem = items.find(i => i.id === sItem.itemId);
      return { ...sItem, itemData: invItem };
    }).filter(s => s.itemData);
  }, [shoppingList, items]);

  // Apply vendor filter
  const filteredList = useMemo(() => {
    if (filterVendor === 'All') return populatedList;
    return populatedList.filter(s => s.vendor === filterVendor);
  }, [populatedList, filterVendor]);

  const copyToClipboard = () => {
    const text = `Shopping List${filterVendor !== 'All' ? ` - ${filterVendor}` : ''}\n\n` + filteredList.map(s => 
      `- [ ] ${s.orderQty} ${s.itemData.orderUnit} of ${s.itemData.name}`
    ).join('\n');
    
    navigator.clipboard.writeText(text);
    setCopiedVendor('copied');
    setTimeout(() => setCopiedVendor(null), 2000);
  };

  const handleManualAdd = (e) => {
    e.preventDefault();
    if (newItemId) {
      addToShoppingList(newItemId, Number(newOrderQty));
      setNewItemId('');
      setNewOrderQty(1);
      setShowAddForm(false);
    }
  };

  const openReceiveModal = (sItem) => {
    setReceivingItem(sItem);
    setReceiveData({
      actualQty: sItem.orderQty,
      actualVendor: sItem.vendor || sItem.itemData.preferredVendor || 'None',
      totalCost: sItem.itemData.costPerOrderUnit || 0
    });
  };

  const closeReceiveModal = () => {
    setReceivingItem(null);
  };

  const handleReceiveConfirm = (e) => {
    e.preventDefault();
    receiveItem(
      receivingItem.id, 
      Number(receiveData.actualQty), 
      receiveData.actualVendor, 
      Number(receiveData.totalCost)
    );
    closeReceiveModal();
  };

  const rawIngredients = items.filter(i => i.type === 'raw');

  return (
    <div className="container animate-fade-in">
      <div className="page-header flex-between">
        <div>
          <h1>Shopping & Receiving</h1>
          <p className="text-secondary">Generate lists, order supplies, and receive items directly.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={() => setShowAddForm(!showAddForm)}>
            <Plus size={20} /> Add Item
          </button>
          <button className="btn btn-primary" onClick={generateShoppingList}>
            <RefreshCw size={20} /> Auto-Generate
          </button>
          {shoppingList.some(s => s.received) && (
            <button className="btn btn-danger" onClick={clearCompletedShoppingList}>
              <Eraser size={20} /> Clear Received
            </button>
          )}
        </div>
      </div>

      <div className="filters-bar flex-between mb-4">
        <div className="input-group" style={{ flex: 1, maxWidth: '300px', marginBottom: 0 }}>
          <div style={{ position: 'relative' }}>
            <Filter size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <select 
              className="input-field" 
              value={filterVendor} 
              onChange={(e) => setFilterVendor(e.target.value)}
              style={{ paddingLeft: '2.5rem', width: '100%' }}
            >
              <option value="All">All Vendors</option>
              {vendors.map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
        </div>
        <button 
          className="btn btn-secondary text-sm" 
          onClick={copyToClipboard}
          disabled={filteredList.length === 0}
        >
          {copiedVendor ? <CheckCircle size={16} className="text-success" /> : <Copy size={16} />}
          {copiedVendor ? 'Copied!' : 'Copy to Clipboard'}
        </button>
      </div>

      {showAddForm && (
        <div className="glass-card p-8 mb-4">
          <h3>Manually Add to List</h3>
          <form onSubmit={handleManualAdd} style={{ display: 'flex', gap: '1rem', marginTop: '1rem', alignItems: 'flex-end' }}>
            <div className="input-group" style={{ flex: 2, marginBottom: 0 }}>
              <label className="input-label">Select Raw Ingredient</label>
              <select className="input-field" value={newItemId} onChange={(e) => setNewItemId(e.target.value)} required>
                <option value="" disabled>-- Select Item --</option>
                {rawIngredients.map(i => <option key={i.id} value={i.id}>{i.name} (from {i.preferredVendor || 'None'})</option>)}
              </select>
            </div>
            <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
              <label className="input-label">Order Qty</label>
              <input type="number" min="1" step="0.1" className="input-field" value={newOrderQty} onChange={(e) => setNewOrderQty(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginBottom: '2px' }}>Add</button>
          </form>
        </div>
      )}

      <div className="glass-card overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '50px' }}>Status</th>
              <th>Item Details</th>
              <th>Vendor</th>
              <th>Expected Qty</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredList.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-8 text-secondary">
                  <ShoppingCart size={48} className="mx-auto mb-4 opacity-50" />
                  No items on the list.
                </td>
              </tr>
            ) : (
              filteredList.map(s => (
                <tr key={s.id} style={{ backgroundColor: s.received ? 'rgba(16, 185, 129, 0.1)' : 'transparent' }}>
                  <td className="text-center">
                    {s.received ? (
                      <CheckCircle size={24} className="text-success mx-auto" />
                    ) : (
                      <div style={{ width: '24px', height: '24px', border: '2px solid var(--border)', borderRadius: '4px', margin: '0 auto' }}></div>
                    )}
                  </td>
                  <td>
                    <div className="font-medium" style={{ textDecoration: s.received ? 'line-through' : 'none', opacity: s.received ? 0.7 : 1 }}>
                      {s.itemData.name}
                    </div>
                    <div className="text-sm text-muted">
                      ({s.itemData.orderUnitConversion} {s.itemData.baseUnit} per {s.itemData.orderUnit})
                    </div>
                  </td>
                  <td>
                    <select 
                      className="input-field text-sm"
                      style={{ padding: '0.25rem', width: '130px', marginBottom: 0 }}
                      value={s.vendor}
                      onChange={(e) => updateShoppingListItem(s.id, { vendor: e.target.value })}
                      disabled={s.received}
                    >
                      {vendors.map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                  </td>
                  <td>
                    {s.received ? (
                      <span className="text-success font-medium">{s.actualQtyReceived} {s.itemData.orderUnit}s</span>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <input 
                          type="number" 
                          min="0.1" 
                          step="0.1"
                          className="input-field" 
                          style={{ width: '80px', padding: '0.25rem 0.5rem', marginBottom: 0 }}
                          value={s.orderQty}
                          onChange={(e) => updateShoppingListItem(s.id, { orderQty: Number(e.target.value) })}
                        />
                        <span className="text-sm text-muted">{s.itemData.orderUnit}s</span>
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {!s.received && (
                        <button className="btn btn-success" style={{ padding: '0.5rem 1rem' }} onClick={() => openReceiveModal(s)}>
                          <CheckSquare size={16} /> Receive
                        </button>
                      )}
                      <button className="btn btn-danger" style={{ padding: '0.5rem' }} onClick={() => removeFromShoppingList(s.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Receiving Modal */}
      {receivingItem && (
        <div className="modal-overlay">
          <div className="modal-content glass-card animate-fade-in" style={{ maxWidth: '500px' }}>
            <div className="flex-between mb-4">
              <h2>Receive {receivingItem.itemData.name}</h2>
              <button className="mobile-close" style={{ display: 'block' }} onClick={closeReceiveModal}><X /></button>
            </div>
            
            <form onSubmit={handleReceiveConfirm}>
              <div className="bg-surface p-4 mb-4 rounded border">
                <p className="text-sm text-secondary mb-1">Expected to Receive:</p>
                <div className="font-medium text-lg">
                  {receivingItem.orderQty} {receivingItem.itemData.orderUnit}s 
                  <span className="text-muted text-sm ml-2">({receivingItem.orderQty * receivingItem.itemData.orderUnitConversion} {receivingItem.itemData.baseUnit})</span>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Actual Quantity Received (in {receivingItem.itemData.orderUnit}s)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  className="input-field" 
                  value={receiveData.actualQty} 
                  onChange={(e) => setReceiveData({...receiveData, actualQty: e.target.value})} 
                  required 
                />
              </div>

              <div className="input-group">
                <label className="input-label">Received From Vendor</label>
                <select 
                  className="input-field" 
                  value={receiveData.actualVendor} 
                  onChange={(e) => setReceiveData({...receiveData, actualVendor: e.target.value})}
                >
                  {vendors.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>

              {/* Note: In a real app we might hide this cost update for non-admins too, but letting the receiver update the price paid is common */}
              <div className="input-group">
                <label className="input-label">Update Cost Paid Per Order Unit ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  className="input-field" 
                  value={receiveData.totalCost} 
                  onChange={(e) => setReceiveData({...receiveData, totalCost: e.target.value})} 
                />
                <p className="text-xs text-muted mt-1">This will update the item's standard Cost of Goods.</p>
              </div>

              <div className="flex-between mt-8">
                <button type="button" className="btn btn-secondary" onClick={closeReceiveModal}>Cancel</button>
                <button type="submit" className="btn btn-success">Confirm Receipt</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
