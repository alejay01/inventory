import useInventoryStore from '../store/inventoryStore';
import { Download, FileSpreadsheet } from 'lucide-react';

export default function Reports() {
  const { items, calculateCost } = useInventoryStore();

  const exportToCSV = () => {
    // 1. Define CSV Headers
    const headers = [
      'Item Name',
      'Category',
      'Type',
      'Vendor',
      'Current Quantity',
      'Par Level',
      'Base Unit',
      'Unit Cost ($)',
      'Total Value ($)'
    ];

    // 2. Map data to rows
    const rows = items.map(item => {
      const unitCost = calculateCost(item.id);
      const totalValue = unitCost * item.quantity;
      
      return [
        `"${item.name}"`, // Quote strings to avoid comma issues
        `"${item.category}"`,
        `"${item.type}"`,
        `"${item.preferredVendor || 'None'}"`,
        item.quantity,
        item.parLevel,
        `"${item.baseUnit}"`,
        unitCost.toFixed(2),
        totalValue.toFixed(2)
      ].join(',');
    });

    // 3. Combine headers and rows
    const csvContent = [headers.join(','), ...rows].join('\n');

    // 4. Create Blob and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    // Create a timestamp for the filename
    const date = new Date();
    const dateString = date.toISOString().split('T')[0];
    
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `boudin_inventory_report_${dateString}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="container animate-fade-in">
      <div className="page-header flex-between">
        <div>
          <h1>Reports & Exports</h1>
          <p className="text-secondary">Download your inventory data for accounting and analysis.</p>
        </div>
        <FileSpreadsheet size={32} className="text-primary opacity-50" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
        
        <div className="glass-card p-8 text-center border-l-4" style={{ borderLeftColor: 'var(--success)' }}>
          <h2 className="mb-2">Full Inventory CSV</h2>
          <p className="text-secondary text-sm mb-6">
            Generates a complete spreadsheet of all raw and prepared items, current stock levels, calculated Cost of Goods (COG), and the total extended value of your stock.
          </p>
          <button className="btn btn-primary mx-auto" onClick={exportToCSV}>
            <Download size={20} /> Download CSV Report
          </button>
          <p className="text-xs text-muted mt-4">
            Perfect for importing into Excel, Google Sheets, or Quickbooks.
          </p>
        </div>

      </div>
    </div>
  );
}
