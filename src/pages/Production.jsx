import { useState } from 'react';
import useInventoryStore from '../store/inventoryStore';
import { ChefHat, RefreshCw, CheckSquare, Search } from 'lucide-react';

export default function Production() {
  const { items, productionList, generateProductionList, completeProductionBatch, calculateCost } = useInventoryStore();
  const [searchTerm, setSearchTerm] = useState('');

  // Map production list items to their full inventory item data
  const pendingItems = productionList.map(pItem => {
    const invItem = items.find(i => i.id === pItem.itemId);
    return { ...pItem, itemData: invItem };
  }).filter(p => p.itemData);

  const filteredItems = pendingItems.filter(p => 
    p.itemData.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleComplete = (productionListId, itemName, batchesToMake, baseQty, baseUnit) => {
    if (window.confirm(`Complete production for ${batchesToMake} batches of ${itemName}?\n\nThis will add ${baseQty} ${baseUnit} to your inventory AND automatically deduct the raw ingredients used.`)) {
      completeProductionBatch(productionListId, batchesToMake);
    }
  };

  return (
    <div className="container animate-fade-in">
      <div className="page-header flex-between">
        <div>
          <h1>Production Schedule</h1>
          <p className="text-secondary">Manage prepared item batches and auto-deduct ingredients.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-primary" onClick={generateProductionList}>
            <RefreshCw size={20} /> Auto-Generate from Low Stock
          </button>
        </div>
      </div>

      <div className="filters-bar flex-between mb-4">
        <div className="input-group" style={{ flex: 1, maxWidth: '400px', marginBottom: 0 }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="input-field" 
              placeholder="Search production list..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2.5rem', width: '100%' }}
            />
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden mt-8">
        <table className="data-table">
          <thead>
            <tr>
              <th>Prepared Item</th>
              <th>Recipe / BOM</th>
              <th>Batches Needed</th>
              <th>Yields</th>
              <th>Total COG</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-8 text-secondary">
                  <ChefHat size={48} className="mx-auto mb-4 opacity-50" />
                  No items pending production. Generate schedule first.
                </td>
              </tr>
            ) : (
              filteredItems.map(p => {
                const yieldQty = p.batches * p.itemData.orderUnitConversion;
                const costPerBatch = calculateCost(p.itemData.id);
                const totalCost = costPerBatch * p.batches;

                return (
                  <tr key={p.id}>
                    <td className="font-medium">{p.itemData.name}</td>
                    <td className="text-sm text-muted">
                      {p.itemData.recipe && p.itemData.recipe.length > 0 ? (
                        p.itemData.recipe.map((req, i) => {
                          const raw = items.find(ri => ri.id === req.ingredientId);
                          return <div key={i}>• {req.quantityUsed} {raw?.baseUnit} of {raw?.name}</div>;
                        })
                      ) : (
                        <span className="text-danger">No recipe set</span>
                      )}
                    </td>
                    <td className="font-medium">{p.batches}</td>
                    <td className="text-success font-medium">+{yieldQty} {p.itemData.baseUnit}</td>
                    <td>${totalCost.toFixed(2)}</td>
                    <td>
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '0.5rem 1rem' }}
                        onClick={() => handleComplete(p.id, p.itemData.name, p.batches, yieldQty, p.itemData.baseUnit)}
                        disabled={!p.itemData.recipe || p.itemData.recipe.length === 0}
                      >
                        <CheckSquare size={16} /> Complete Batch
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
