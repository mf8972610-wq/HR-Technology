import React, { useState, useEffect } from 'react';
import { Purchase } from '../types';
import { Printer, Plus, Trash2 } from 'lucide-react';
import { PurchaseInvoiceModal } from './PurchaseInvoiceModal';

interface PurchasesModuleProps {
  activeDatabaseName: string;
}

export const PurchasesModule: React.FC<PurchasesModuleProps> = ({ activeDatabaseName }) => {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const loadPurchases = () => {
      try {
        const saved = localStorage.getItem('astgd_purchases');
        if (saved) {
          const allPurchases: Purchase[] = JSON.parse(saved);
          setPurchases(
            allPurchases.filter(
              (p) => !p.databaseName || p.databaseName === activeDatabaseName || p.databaseName === 'MainDatabase'
            )
          );
        } else {
          setPurchases([]);
        }
      } catch (e) {
        console.error('Error loading purchases', e);
      } finally {
        setLoading(false);
      }
    };
    loadPurchases();
    window.addEventListener('storage', loadPurchases);
    return () => window.removeEventListener('storage', loadPurchases);
  }, [activeDatabaseName]);

  useEffect(() => {
    const handleTriggerNewPurchase = () => {
      setIsModalOpen(true);
    };
    window.addEventListener('trigger-new-purchase', handleTriggerNewPurchase);
    return () => window.removeEventListener('trigger-new-purchase', handleTriggerNewPurchase);
  }, [activeDatabaseName]);

  const savePurchases = (updatedPurchases: Purchase[]) => {
    // We need to merge with other databases' purchases
    const saved = localStorage.getItem('astgd_purchases');
    let allPurchases: Purchase[] = saved ? JSON.parse(saved) : [];
    
    // Remove existing purchases for this DB
    allPurchases = allPurchases.filter(p => p.databaseName !== activeDatabaseName);
    
    // Add the updated ones
    allPurchases = [...allPurchases, ...updatedPurchases];
    localStorage.setItem('astgd_purchases', JSON.stringify(allPurchases));
    setPurchases(updatedPurchases);
    window.dispatchEvent(new Event('storage'));
  };

  const handleSavePurchase = (newPurchase: Purchase) => {
    savePurchases([...purchases, newPurchase]);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    // Removed window.confirm because it is blocked in sandboxed iframes
    savePurchases(purchases.filter(p => p.id !== id));
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading purchases data...</div>;
  }

  return (
    <div className="flex-1 flex flex-col bg-slate-50 h-full overflow-hidden">
      <div className="bg-white border-b border-slate-300 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Printer className="w-5 h-5 text-orange-600" />
          <h2 className="text-lg font-bold text-slate-800">Purchasing & Vendors</h2>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded text-sm font-medium shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Create PO
        </button>
      </div>
      
      <div className="flex-1 overflow-auto p-4">
        {purchases.length === 0 ? (
          <div className="text-center p-8 bg-white rounded border border-slate-200">
            <p className="text-slate-500">No purchase orders found.</p>
          </div>
        ) : (
          <table className="w-full bg-white border border-slate-200 shadow-sm text-sm text-left">
            <thead className="bg-slate-100 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-2 font-medium">PO Number</th>
                <th className="p-2 font-medium">Date</th>
                <th className="p-2 font-medium">Dealer / Vendor</th>
                <th className="p-2 font-medium text-right">Total</th>
                <th className="p-2 font-medium text-right">Deposit</th>
                <th className="p-2 font-medium text-right">Due</th>
                <th className="p-2 font-medium">Status</th>
                <th className="p-2 font-medium text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-2 font-medium text-orange-700">{p.poNumber}</td>
                  <td className="p-2">{p.date}</td>
                  <td className="p-2">
                    <div>{p.vendorName}</div>
                    {(p.vendorPhone || p.vendorAddress) && (
                      <div className="text-xs text-slate-500 mt-0.5">
                        {p.vendorPhone}{p.vendorPhone && p.vendorAddress ? ' • ' : ''}{p.vendorAddress}
                      </div>
                    )}
                  </td>
                  <td className="p-2 font-bold text-right text-slate-800">৳ {p.totalAmount.toLocaleString()}</td>
                  <td className="p-2 text-right text-emerald-600 font-medium">৳ {(p.depositAmount || 0).toLocaleString()}</td>
                  <td className="p-2 text-right text-rose-600 font-medium">৳ {(p.dueAmount || 0).toLocaleString()}</td>
                  <td className="p-2">
                    <span className={`px-2 py-0.5 rounded text-xs ${p.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-2 text-center">
                    <button onClick={() => handleDelete(p.id)} className="text-slate-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <PurchaseInvoiceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSavePurchase}
        activeDatabaseName={activeDatabaseName}
      />
    </div>
  );
};
