import React, { useState, useEffect } from 'react';
import { Sale } from '../types';
import { X, Save, Plus, Trash2 } from 'lucide-react';

interface SalesInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sale: Sale) => void;
  activeDatabaseName: string;
}

export const SalesInvoiceModal: React.FC<SalesInvoiceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  activeDatabaseName,
}) => {
  const [formData, setFormData] = useState<Partial<Sale>>({
    invoiceNo: `INV-${Math.floor(Math.random() * 10000)}`,
    date: new Date().toISOString().split('T')[0],
    customerName: '',
    customerAddress: '',
    customerPhone: '',
    status: 'Unpaid',
    items: [{ description: '', quantity: 1, unitPrice: 0 }],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setFormData({
        invoiceNo: `INV-${Math.floor(Math.random() * 10000)}`,
        date: new Date().toISOString().split('T')[0],
        customerName: '',
        customerAddress: '',
        customerPhone: '',
        status: 'Unpaid',
        items: [{ description: '', quantity: 1, unitPrice: 0 }],
      });
      setErrors({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const calculateTotal = (items: Array<{ description: string; quantity: number; unitPrice: number }>) => {
    return items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.customerName) newErrors.customerName = 'Customer Name is required';
    if (!formData.date) newErrors.date = 'Date is required';
    
    if (formData.items) {
      const hasInvalidItem = formData.items.some(item => !item.description || item.quantity <= 0 || item.unitPrice < 0);
      if (hasInvalidItem) {
         newErrors.items = 'All items must have a description, quantity > 0, and valid price.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const totalAmount = calculateTotal(formData.items || []);
      onSave({
        id: Math.random().toString(36).substr(2, 9),
        databaseName: activeDatabaseName,
        invoiceNo: formData.invoiceNo as string,
        date: formData.date as string,
        customerName: formData.customerName as string,
        customerAddress: formData.customerAddress as string,
        customerPhone: formData.customerPhone as string,
        totalAmount,
        status: formData.status as 'Draft' | 'Paid' | 'Unpaid',
        items: formData.items as Array<{ description: string; quantity: number; unitPrice: number }>
      });
    }
  };

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...(formData.items || []), { description: '', quantity: 1, unitPrice: 0 }]
    });
  };

  const handleRemoveItem = (index: number) => {
    const newItems = [...(formData.items || [])];
    newItems.splice(index, 1);
    setFormData({ ...formData, items: newItems });
  };

  const handleItemChange = (index: number, field: string, value: string | number) => {
    const newItems = [...(formData.items || [])];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-800 px-4 py-3 flex items-center justify-between text-white">
          <div>
            <h2 className="text-sm font-bold tracking-wide flex items-center gap-2">
              <span>Create New Invoice (নতুন সেলস)</span>
            </h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-700 rounded text-slate-300 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Content */}
        <div className="overflow-y-auto p-4 bg-slate-100 flex-1">
          <form id="sales-invoice-form" onSubmit={handleSubmit} className="space-y-4">
            
            {/* Row 1: Invoice No & Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Invoice No *</label>
                <input
                  type="text"
                  value={formData.invoiceNo || ''}
                  onChange={(e) => setFormData({ ...formData, invoiceNo: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500 font-medium"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Date *</label>
                <input
                  type="date"
                  value={formData.date || ''}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Row 2: Customer Info */}
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Customer Name (কাস্টমারের নাম) *</label>
                <input
                  type="text"
                  value={formData.customerName || ''}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500"
                  placeholder="e.g. Rahim & Sons"
                />
                {errors.customerName && (
                  <span className="text-[10px] text-rose-600 mt-0.5 block">{errors.customerName}</span>
                )}
              </div>
              <div className="col-span-1">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Customer Address (ঠিকানা)</label>
                <input
                  type="text"
                  value={formData.customerAddress || ''}
                  onChange={(e) => setFormData({ ...formData, customerAddress: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500"
                  placeholder="e.g. Dhaka, Bangladesh"
                />
              </div>
              <div className="col-span-1">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Customer Phone (ফোন নম্বর)</label>
                <input
                  type="text"
                  value={formData.customerPhone || ''}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500"
                  placeholder="01xxxxxxxxx"
                />
              </div>
            </div>

            {/* Items Table */}
            <div className="mt-4">
               <label className="block text-[11px] font-semibold text-slate-700 mb-1">Items Details (মালের বিবরণ) *</label>
               {errors.items && (
                  <span className="text-[10px] text-rose-600 mb-2 block">{errors.items}</span>
                )}
               <div className="border border-slate-300 rounded bg-white overflow-hidden">
                 <table className="w-full text-left text-sm">
                   <thead className="bg-slate-200 text-slate-700 border-b border-slate-300">
                     <tr>
                       <th className="p-2 font-medium">Item Description</th>
                       <th className="p-2 font-medium w-24 text-center">Qty (পিস)</th>
                       <th className="p-2 font-medium w-32 text-right">Unit Price (দর)</th>
                       <th className="p-2 font-medium w-32 text-right">Total (মোট)</th>
                       <th className="p-2 font-medium w-12 text-center"></th>
                     </tr>
                   </thead>
                   <tbody>
                     {formData.items?.map((item, index) => (
                       <tr key={index} className="border-b border-slate-100 last:border-0">
                         <td className="p-1.5">
                           <input
                             type="text"
                             value={item.description}
                             onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                             className="w-full border border-slate-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-500"
                             placeholder="Item details..."
                           />
                         </td>
                         <td className="p-1.5">
                           <input
                             type="number"
                             min="1"
                             value={item.quantity}
                             onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                             className="w-full border border-slate-300 rounded px-2 py-1 text-sm text-center focus:outline-none focus:border-blue-500"
                           />
                         </td>
                         <td className="p-1.5">
                           <input
                             type="number"
                             min="0"
                             step="0.01"
                             value={item.unitPrice}
                             onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
                             className="w-full border border-slate-300 rounded px-2 py-1 text-sm text-right focus:outline-none focus:border-blue-500"
                           />
                         </td>
                         <td className="p-2 text-right font-medium text-slate-800 bg-slate-50">
                           ৳ {(item.quantity * item.unitPrice).toLocaleString()}
                         </td>
                         <td className="p-1.5 text-center">
                           <button
                             type="button"
                             onClick={() => handleRemoveItem(index)}
                             disabled={(formData.items?.length || 0) <= 1}
                             className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                           >
                             <Trash2 className="w-4 h-4" />
                           </button>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
                 <div className="bg-slate-50 p-2 border-t border-slate-200">
                   <button
                     type="button"
                     onClick={handleAddItem}
                     className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 px-2 py-1 hover:bg-blue-50 rounded transition-colors"
                   >
                     <Plus className="w-3 h-3" /> Add Item
                   </button>
                 </div>
               </div>
               <div className="flex justify-end mt-2">
                 <div className="text-right text-lg font-bold text-slate-800">
                    Grand Total: <span className="text-blue-700">৳ {calculateTotal(formData.items || []).toLocaleString()}</span>
                 </div>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Status</label>
                <select
                   value={formData.status || 'Unpaid'}
                   onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                   className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Paid">Paid (পরিশোধিত)</option>
                  <option value="Unpaid">Unpaid (বাকি)</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="bg-white px-4 py-3 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 font-medium text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="sales-invoice-form"
            className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 shadow-sm text-sm"
          >
            <Save className="w-4 h-4" />
            <span>Save Invoice (সংরক্ষণ)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
