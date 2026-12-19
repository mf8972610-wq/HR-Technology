import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Printer, 
  FileDown, 
  Search, 
  X, 
  Check, 
  RotateCcw,
  FileSpreadsheet,
  Layers,
  Calendar,
  User,
  Phone,
  MapPin,
  FileText,
  DollarSign,
  ChevronRight,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { 
  INITIAL_SELL_RECORDS, 
  INITIAL_SELL_INVOICES, 
  SellRecordItem, 
  SellInvoiceItem 
} from '../data/salesVideoData';
import { getDefaultUnit } from '../lib/unitConfig';

interface DevExpressMdiSalesProps {
  activeTab: 'sellRecords' | 'sellInvoice' | 'sellInvoiceDetail' | 'sellRecordDetail';
  onChangeTab: (tab: 'sellRecords' | 'sellInvoice' | 'sellInvoiceDetail' | 'sellRecordDetail') => void;
  openTabs: Array<{ id: string; title: string; tab: any }>;
  onCloseTab: (tabId: string) => void;
  onNotify?: (msg: string) => void;
}

export const DevExpressMdiSales: React.FC<DevExpressMdiSalesProps> = ({
  activeTab,
  onChangeTab,
  openTabs,
  onCloseTab,
  onNotify,
}) => {
  // Persistence with localStorage
  const [sellRecords, setSellRecords] = useState<SellRecordItem[]>(() => {
    const saved = localStorage.getItem('devexpress_sell_records');
    return saved ? JSON.parse(saved) : INITIAL_SELL_RECORDS;
  });

  const [sellInvoices, setSellInvoices] = useState<SellInvoiceItem[]>(() => {
    const saved = localStorage.getItem('devexpress_sell_invoices');
    return saved ? JSON.parse(saved) : INITIAL_SELL_INVOICES;
  });

  // Selected records
  const [selectedRecordId, setSelectedRecordId] = useState<string>('sr-1');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>('inv-2');
  
  // Active editing invoice
  const [activeInvoice, setActiveInvoice] = useState<SellInvoiceItem>(() => {
    return sellInvoices.find(inv => inv.id === 'inv-2') || sellInvoices[0];
  });

  // Active editing sell record
  const [activeRecord, setActiveRecord] = useState<SellRecordItem>(() => {
    return sellRecords[0];
  });

  // Find panel query for each view
  const [findQuery, setFindQuery] = useState('');

  // Filtered sell records
  const filteredRecords = useMemo(() => {
    if (!findQuery.trim()) return sellRecords;
    const q = findQuery.toLowerCase();
    return sellRecords.filter(r => 
      r.sellInvoice.toLowerCase().includes(q) ||
      r.products.toLowerCase().includes(q) ||
      r.customer.toLowerCase().includes(q) ||
      r.sellDate.toLowerCase().includes(q)
    );
  }, [sellRecords, findQuery]);

  // Filtered sell invoices
  const filteredInvoices = useMemo(() => {
    if (!findQuery.trim()) return sellInvoices;
    const q = findQuery.toLowerCase();
    return sellInvoices.filter(inv =>
      inv.sellInvoice.toLowerCase().includes(q) ||
      inv.customerName.toLowerCase().includes(q) ||
      inv.mobile.toLowerCase().includes(q) ||
      inv.date.toLowerCase().includes(q)
    );
  }, [sellInvoices, findQuery]);

  // Summaries for Sell Records
  const recordCount = filteredRecords.length;
  const totalQuantitySum = useMemo(() => {
    return filteredRecords.reduce((sum, r) => sum + r.quantity, 0);
  }, [filteredRecords]);
  const totalAmountSum = useMemo(() => {
    return filteredRecords.reduce((sum, r) => sum + r.totalSaleAmount, 0);
  }, [filteredRecords]);

  // Summaries for Sell Invoices
  const invoiceCount = filteredInvoices.length;
  const invoiceTotalSum = useMemo(() => {
    return filteredInvoices.reduce((sum, i) => sum + i.total, 0);
  }, [filteredInvoices]);
  const invoiceDepositSum = useMemo(() => {
    return filteredInvoices.reduce((sum, i) => sum + i.depositAmount, 0);
  }, [filteredInvoices]);

  const handleOpenInvoiceDetail = (invoice: SellInvoiceItem) => {
    setActiveInvoice(invoice);
    setSelectedInvoiceId(invoice.id);
    onChangeTab('sellInvoiceDetail');
  };

  const handleOpenRecordDetail = (record: SellRecordItem) => {
    setActiveRecord(record);
    setSelectedRecordId(record.id);
    onChangeTab('sellRecordDetail');
  };

  const handleDeleteRecord = (id: string) => {
    const updated = sellRecords.filter(r => r.id !== id);
    setSellRecords(updated);
    localStorage.setItem('devexpress_sell_records', JSON.stringify(updated));
    onNotify?.('Record deleted from SQL database.');
  };

  const handleDeleteInvoice = (id: string) => {
    const updated = sellInvoices.filter(i => i.id !== id);
    setSellInvoices(updated);
    localStorage.setItem('devexpress_sell_invoices', JSON.stringify(updated));
    onNotify?.('Sell invoice deleted.');
  };

  // Listen to external triggers (Ribbon & Tile Dashboard)
  React.useEffect(() => {
    const handleNewSale = () => {
      const newInv: SellInvoiceItem = {
        id: `inv-${Date.now()}`,
        serialNo: sellInvoices.length + 1,
        sellInvoice: `${32000 + Math.floor(Math.random() * 500)}`,
        date: new Date().toLocaleDateString('en-US'),
        total: 15400,
        discount: 'cash',
        deposit: 'cash',
        depositAmount: 15400,
        due: 0,
        mobile: '01712000000',
        customerName: 'New Customer',
        customerAddress: 'Jessore',
        memo: `M-${Date.now()}`,
        items: []
      };
      const updated = [newInv, ...sellInvoices];
      setSellInvoices(updated);
      localStorage.setItem('devexpress_sell_invoices', JSON.stringify(updated));
      handleOpenInvoiceDetail(newInv);
      onNotify?.('New sell invoice created.');
    };

    const handleOpenInvoices = () => {
      onChangeTab('sellInvoice');
    };

    window.addEventListener('trigger-new-sale', handleNewSale);
    window.addEventListener('open-sales-invoices', handleOpenInvoices);
    return () => {
      window.removeEventListener('trigger-new-sale', handleNewSale);
      window.removeEventListener('open-sales-invoices', handleOpenInvoices);
    };
  }, [sellInvoices, onChangeTab, onNotify]);

  const exportSellRecordsToCsv = () => {
    if (filteredRecords.length === 0) {
      onNotify?.('No records to export.');
      return;
    }
    const headers = ['Sell Date', 'Sell Invoice', 'Products', 'Quantity', 'Purchase Price', 'VAT %', 'VAT Amount', 'Total Sale Amount', 'Customer'];
    const rows = filteredRecords.map(r => [
      `"${r.sellDate}"`,
      `"${r.sellInvoice}"`,
      `"${r.products.replace(/"/g, '""')}"`,
      r.quantity,
      r.purchasePrice,
      r.vatPercent,
      r.vatAmount,
      r.totalSaleAmount,
      `"${r.customer.replace(/"/g, '""')}"`
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SellRecords_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onNotify?.(`Exported ${filteredRecords.length} sell records to CSV.`);
  };

  const exportSellInvoicesToCsv = () => {
    if (filteredInvoices.length === 0) {
      onNotify?.('No invoices to export.');
      return;
    }
    const headers = ['Serial No', 'Sell Invoice', 'Date', 'Total', 'Discount', 'Deposit', 'Due', 'Mobile', 'Customer Name'];
    const rows = filteredInvoices.map(i => [
      i.serialNo,
      `"${i.sellInvoice}"`,
      `"${i.date}"`,
      i.total,
      `"${i.discount}"`,
      `"${i.deposit}"`,
      i.due,
      `"${i.mobile}"`,
      `"${i.customerName.replace(/"/g, '""')}"`
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SellInvoices_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onNotify?.(`Exported ${filteredInvoices.length} invoices to CSV.`);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#edf3f8] text-slate-800 text-xs font-sans select-none">
      {/* DevExpress MDI Document Tabs Header (as seen in video 0:00 - 0:15) */}
      <div className="bg-[#deecf9] border-b border-[#a8c7e4] px-1.5 pt-1.5 flex items-center justify-between shrink-0 shadow-2xs">
        <div className="flex items-center gap-1 overflow-x-auto">
          {/* Sell Records Tab */}
          <button
            onClick={() => onChangeTab('sellRecords')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t text-xs font-medium border-t-2 transition-all cursor-pointer ${
              activeTab === 'sellRecords'
                ? 'bg-white text-blue-900 border-t-amber-500 font-semibold shadow-xs border-x border-[#b9d3ec]'
                : 'bg-[#e4eff8] text-slate-600 border-t-transparent hover:bg-white/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-amber-500" />
            <span>Sell Records</span>
            <span
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab('sellRecords');
              }}
              className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 ml-1"
            >
              <X className="w-3 h-3" />
            </span>
          </button>

          {/* Sell Invoice Tab */}
          <button
            onClick={() => onChangeTab('sellInvoice')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t text-xs font-medium border-t-2 transition-all cursor-pointer ${
              activeTab === 'sellInvoice'
                ? 'bg-white text-blue-900 border-t-blue-600 font-semibold shadow-xs border-x border-[#b9d3ec]'
                : 'bg-[#e4eff8] text-slate-600 border-t-transparent hover:bg-white/60'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-blue-600" />
            <span>Sell Invoice</span>
            <span
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab('sellInvoice');
              }}
              className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 ml-1"
            >
              <X className="w-3 h-3" />
            </span>
          </button>

          {/* Sell Invoice Detail Tab */}
          <button
            onClick={() => onChangeTab('sellInvoiceDetail')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t text-xs font-medium border-t-2 transition-all cursor-pointer ${
              activeTab === 'sellInvoiceDetail'
                ? 'bg-white text-blue-900 border-t-emerald-500 font-semibold shadow-xs border-x border-[#b9d3ec]'
                : 'bg-[#e4eff8] text-slate-600 border-t-transparent hover:bg-white/60'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-emerald-600" />
            <span>Invoice #{activeInvoice.sellInvoice}</span>
            <span
              onClick={(e) => {
                e.stopPropagation();
                onChangeTab('sellInvoice');
              }}
              className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 ml-1"
            >
              <X className="w-3 h-3" />
            </span>
          </button>

          {/* Sell Record Detail Tab */}
          <button
            onClick={() => onChangeTab('sellRecordDetail')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t text-xs font-medium border-t-2 transition-all cursor-pointer ${
              activeTab === 'sellRecordDetail'
                ? 'bg-white text-blue-900 border-t-purple-500 font-semibold shadow-xs border-x border-[#b9d3ec]'
                : 'bg-[#e4eff8] text-slate-600 border-t-transparent hover:bg-white/60'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5 text-purple-600" />
            <span>Sell Record #{activeRecord.sellInvoice}</span>
            <span
              onClick={(e) => {
                e.stopPropagation();
                onChangeTab('sellRecords');
              }}
              className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 ml-1"
            >
              <X className="w-3 h-3" />
            </span>
          </button>
        </div>
      </div>

      {/* VIEW 1: SELL RECORDS DATA GRID (0:00 - 0:07, 2:05 - 2:31) */}
      {activeTab === 'sellRecords' && (
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {/* Action Toolbar & Find Panel */}
          <div className="bg-[#f0f6fb] border-b border-[#c8dcee] px-2.5 py-1.5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  const newRec: SellRecordItem = {
                    id: `sr-${Date.now()}`,
                    sellDate: '10/9/2026',
                    sellInvoice: `${32000 + Math.floor(Math.random() * 500)}`,
                    products: '5mm White Deeb',
                    quantity: 15,
                    purchasePrice: 0,
                    vatPercent: 0,
                    vatAmount: 0,
                    totalSaleAmount: 1800,
                    customer: 'Mamun Thai',
                    department: 'Glass'
                  };
                  setSellRecords([newRec, ...sellRecords]);
                  setSelectedRecordId(newRec.id);
                  onNotify?.('New sell record created.');
                }}
                className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 hover:text-blue-900 font-medium shadow-2xs cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-600" />
                <span>New</span>
              </button>

              <button
                onClick={() => {
                  if (selectedRecordId) handleDeleteRecord(selectedRecordId);
                }}
                className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-rose-50 border border-[#b8d4ee] hover:border-rose-300 rounded text-slate-700 hover:text-rose-700 font-medium shadow-2xs cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span>Delete</span>
              </button>

              <button
                onClick={() => {
                  const rec = sellRecords.find(r => r.id === selectedRecordId);
                  if (rec) handleOpenRecordDetail(rec);
                }}
                className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 hover:text-blue-900 font-medium shadow-2xs cursor-pointer transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                <span>Edit Record</span>
              </button>

              <span className="w-[1px] h-4 bg-slate-300 mx-1" />

              <button
                onClick={() => window.print()}
                className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 hover:text-blue-900 font-medium shadow-2xs cursor-pointer transition-colors"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Print</span>
              </button>

              <button
                onClick={exportSellRecordsToCsv}
                className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 hover:text-blue-900 font-medium shadow-2xs cursor-pointer transition-colors"
                title="Export Sell Records to Excel/CSV"
              >
                <FileDown className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export to...</span>
              </button>
            </div>

            {/* DevExpress Find Panel on Top Right (matching video) */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-600 font-medium text-[11px]">Find:</span>
              <div className="relative">
                <input
                  type="text"
                  value={findQuery}
                  onChange={(e) => setFindQuery(e.target.value)}
                  placeholder="Search sell records..."
                  className="w-48 pl-2 pr-6 py-1 bg-white border border-[#b8d4ee] rounded text-xs text-slate-800 focus:outline-none focus:border-blue-500 font-sans"
                />
                {findQuery && (
                  <button
                    onClick={() => setFindQuery('')}
                    className="absolute right-1.5 top-1.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              <button
                onClick={() => {
                  if (findQuery) {
                    onNotify?.(`Filter applied: ${filteredRecords.length} records found.`);
                  }
                }}
                className="px-2 py-1 bg-[#e4eff8] hover:bg-[#d0e5f5] border border-[#b8d4ee] rounded text-[11px] font-medium text-slate-700 cursor-pointer"
              >
                Find
              </button>
              <button
                onClick={() => setFindQuery('')}
                className="px-2 py-1 bg-[#e4eff8] hover:bg-[#d0e5f5] border border-[#b8d4ee] rounded text-[11px] font-medium text-slate-700 cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {/* DevExpress Grid Table */}
          <div className="flex-1 overflow-auto bg-white">
            <table className="w-full border-collapse text-left text-slate-800 text-[11.5px]">
              <thead className="sticky top-0 bg-[#e2effa] border-b border-[#adcce9] text-slate-700 font-semibold z-10 select-none shadow-2xs">
                <tr>
                  <th className="p-1.5 border-r border-[#c2daf0] w-24">Sell Date</th>
                  <th className="p-1.5 border-r border-[#c2daf0] w-24">Sell Invoice</th>
                  <th className="p-1.5 border-r border-[#c2daf0]">Products</th>
                  <th className="p-1.5 border-r border-[#c2daf0] text-right w-24">Quantity</th>
                  <th className="p-1.5 border-r border-[#c2daf0] text-right w-24">Purchase Price</th>
                  <th className="p-1.5 border-r border-[#c2daf0] text-right w-16">vat(%)</th>
                  <th className="p-1.5 border-r border-[#c2daf0] text-right w-20">VAT Amount</th>
                  <th className="p-1.5 border-r border-[#c2daf0] text-right w-28">Total Sale Amount</th>
                  <th className="p-1.5">Customer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e3edf7]">
                {filteredRecords.map((row, idx) => {
                  const isSelected = row.id === selectedRecordId;
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedRecordId(row.id)}
                      onDoubleClick={() => handleOpenRecordDetail(row)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#3399ff] text-white font-medium'
                          : idx % 2 === 0
                          ? 'bg-white hover:bg-[#f0f7fd]'
                          : 'bg-[#f7fafe] hover:bg-[#f0f7fd]'
                      }`}
                    >
                      <td className={`p-1.5 border-r ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9]'}`}>
                        {row.sellDate}
                      </td>
                      <td className={`p-1.5 border-r font-mono ${isSelected ? 'border-blue-400 text-white' : 'border-[#e8f1f9] text-blue-700 font-semibold'}`}>
                        {row.sellInvoice}
                      </td>
                      <td className={`p-1.5 border-r ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9]'}`}>
                        {row.products}
                      </td>
                      <td className={`p-1.5 border-r text-right font-mono ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9]'}`}>
                        {row.quantity.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}
                      </td>
                      <td className={`p-1.5 border-r text-right font-mono ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9]'}`}>
                        {row.purchasePrice.toFixed(2)}
                      </td>
                      <td className={`p-1.5 border-r text-right font-mono ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9]'}`}>
                        {row.vatPercent}
                      </td>
                      <td className={`p-1.5 border-r text-right font-mono ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9]'}`}>
                        {row.vatAmount.toFixed(2)}
                      </td>
                      <td className={`p-1.5 border-r text-right font-mono font-semibold ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9] text-slate-900'}`}>
                        {row.totalSaleAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="p-1.5 truncate max-w-xs">
                        {row.customer}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* DevExpress Grid Footer Summary (from video: 25, SUM=2,883.97, SUM=64,824.33৳) */}
          <div className="bg-[#deecf9] border-t border-[#a8c7e4] px-4 py-1.5 flex items-center justify-between font-mono text-[11px] text-slate-800 shrink-0 font-semibold">
            <div className="flex items-center gap-6">
              <span className="bg-white/80 border border-[#adcce9] px-2 py-0.5 rounded">
                Records: <strong className="text-blue-900">{recordCount}</strong>
              </span>
              <span className="text-slate-700">
                SUM={totalQuantitySum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <span className="bg-amber-100/90 border border-amber-300 px-2 py-0.5 rounded text-amber-900">
                SUM={totalAmountSum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}৳
              </span>
            </div>
          </div>

          {/* Bottom Row Badge (Sell Date is same day 10/9/2026) */}
          <div className="bg-[#f0f6fb] border-t border-[#c8dcee] px-3 py-1 text-[10px] text-slate-600 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Sell Date is same day 10/9/2026</span>
            </span>
            <span>Double click any row to inspect Sell Record Detail</span>
          </div>
        </div>
      )}

      {/* VIEW 2: SELL INVOICE DATA GRID (0:10 - 0:22) */}
      {activeTab === 'sellInvoice' && (
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {/* Action Toolbar & Find Panel */}
          <div className="bg-[#f0f6fb] border-b border-[#c8dcee] px-2.5 py-1.5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  const newInv: SellInvoiceItem = {
                    id: `inv-${Date.now()}`,
                    serialNo: sellInvoices.length + 1,
                    sellInvoice: `${32000 + Math.floor(Math.random() * 500)}`,
                    date: '10/9/2026',
                    total: 15400,
                    discount: 'cash',
                    deposit: 'cash',
                    depositAmount: 15400,
                    due: 0,
                    mobile: '01712000000',
                    customerName: 'New Customer',
                    customerAddress: 'Jessore',
                    memo: `M-${Date.now()}`,
                    items: []
                  };
                  setSellInvoices([newInv, ...sellInvoices]);
                  handleOpenInvoiceDetail(newInv);
                  onNotify?.('New invoice created.');
                }}
                className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 hover:text-blue-900 font-medium shadow-2xs cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-600" />
                <span>New</span>
              </button>

              <button
                onClick={() => {
                  if (selectedInvoiceId) handleDeleteInvoice(selectedInvoiceId);
                }}
                className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-rose-50 border border-[#b8d4ee] hover:border-rose-300 rounded text-slate-700 hover:text-rose-700 font-medium shadow-2xs cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span>Delete</span>
              </button>

              <button
                onClick={() => {
                  const inv = sellInvoices.find(i => i.id === selectedInvoiceId);
                  if (inv) handleOpenInvoiceDetail(inv);
                }}
                className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 hover:text-blue-900 font-medium shadow-2xs cursor-pointer transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                <span>Edit Record</span>
              </button>

              <span className="w-[1px] h-4 bg-slate-300 mx-1" />

              <button
                onClick={() => window.print()}
                className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 hover:text-blue-900 font-medium shadow-2xs cursor-pointer transition-colors"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Print</span>
              </button>

              <button
                onClick={exportSellInvoicesToCsv}
                className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 hover:text-blue-900 font-medium shadow-2xs cursor-pointer transition-colors"
                title="Export Sell Invoices to Excel/CSV"
              >
                <FileDown className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export to...</span>
              </button>
            </div>

            {/* Find Panel */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-600 font-medium text-[11px]">Find:</span>
              <div className="relative">
                <input
                  type="text"
                  value={findQuery}
                  onChange={(e) => setFindQuery(e.target.value)}
                  placeholder="Search sell invoices..."
                  className="w-48 pl-2 pr-6 py-1 bg-white border border-[#b8d4ee] rounded text-xs text-slate-800 focus:outline-none focus:border-blue-500 font-sans"
                />
                {findQuery && (
                  <button
                    onClick={() => setFindQuery('')}
                    className="absolute right-1.5 top-1.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              <button
                onClick={() => {
                  if (findQuery) {
                    onNotify?.(`Filter applied: ${filteredInvoices.length} invoices found.`);
                  }
                }}
                className="px-2 py-1 bg-[#e4eff8] hover:bg-[#d0e5f5] border border-[#b8d4ee] rounded text-[11px] font-medium text-slate-700 cursor-pointer"
              >
                Find
              </button>
              <button
                onClick={() => setFindQuery('')}
                className="px-2 py-1 bg-[#e4eff8] hover:bg-[#d0e5f5] border border-[#b8d4ee] rounded text-[11px] font-medium text-slate-700 cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {/* DevExpress Grid Table */}
          <div className="flex-1 overflow-auto bg-white">
            <table className="w-full border-collapse text-left text-slate-800 text-[11.5px]">
              <thead className="sticky top-0 bg-[#e2effa] border-b border-[#adcce9] text-slate-700 font-semibold z-10 select-none shadow-2xs">
                <tr>
                  <th className="p-1.5 border-r border-[#c2daf0] w-16 text-center">Serial No</th>
                  <th className="p-1.5 border-r border-[#c2daf0] w-24">Sell Invoice</th>
                  <th className="p-1.5 border-r border-[#c2daf0] w-24">Date</th>
                  <th className="p-1.5 border-r border-[#c2daf0] text-right w-28">Total</th>
                  <th className="p-1.5 border-r border-[#c2daf0] text-center w-20">Discount</th>
                  <th className="p-1.5 border-r border-[#c2daf0] text-center w-20">Deposit</th>
                  <th className="p-1.5 border-r border-[#c2daf0] text-right w-24">Due</th>
                  <th className="p-1.5 border-r border-[#c2daf0] w-28">Mobile</th>
                  <th className="p-1.5">Customer Name</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e3edf7]">
                {filteredInvoices.map((row, idx) => {
                  const isSelected = row.id === selectedInvoiceId;
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedInvoiceId(row.id)}
                      onDoubleClick={() => handleOpenInvoiceDetail(row)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#3399ff] text-white font-medium'
                          : idx % 2 === 0
                          ? 'bg-white hover:bg-[#f0f7fd]'
                          : 'bg-[#f7fafe] hover:bg-[#f0f7fd]'
                      }`}
                    >
                      <td className={`p-1.5 border-r text-center font-mono ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9]'}`}>
                        {row.serialNo}
                      </td>
                      <td className={`p-1.5 border-r font-mono ${isSelected ? 'border-blue-400 text-white' : 'border-[#e8f1f9] text-blue-700 font-semibold'}`}>
                        {row.sellInvoice}
                      </td>
                      <td className={`p-1.5 border-r ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9]'}`}>
                        {row.date}
                      </td>
                      <td className={`p-1.5 border-r text-right font-mono font-semibold ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9]'}`}>
                        {row.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className={`p-1.5 border-r text-center ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9] text-slate-500'}`}>
                        {row.discount}
                      </td>
                      <td className={`p-1.5 border-r text-center ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9] text-emerald-700 font-medium'}`}>
                        {row.deposit}
                      </td>
                      <td className={`p-1.5 border-r text-right font-mono font-semibold ${
                        isSelected
                          ? 'border-blue-400 text-white'
                          : row.due > 0
                          ? 'border-[#e8f1f9] text-rose-600'
                          : 'border-[#e8f1f9] text-slate-400'
                      }`}>
                        {row.due.toLocaleString('en-US')}
                      </td>
                      <td className={`p-1.5 border-r font-mono ${isSelected ? 'border-blue-400' : 'border-[#e8f1f9]'}`}>
                        {row.mobile}
                      </td>
                      <td className="p-1.5 truncate max-w-xs font-medium">
                        {row.customerName}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* DevExpress Grid Footer Summary (from video: 25, SUM=4,54,829.18৳, SUM=0.00৳, SUM=1,61,381.00৳) */}
          <div className="bg-[#deecf9] border-t border-[#a8c7e4] px-4 py-1.5 flex items-center justify-between font-mono text-[11px] text-slate-800 shrink-0 font-semibold">
            <div className="flex items-center gap-6">
              <span className="bg-white/80 border border-[#adcce9] px-2 py-0.5 rounded">
                Invoices: <strong className="text-blue-900">{invoiceCount}</strong>
              </span>
              <span className="text-blue-900">
                SUM={invoiceTotalSum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}৳
              </span>
              <span className="text-slate-500">
                SUM=0.00৳
              </span>
            </div>

            <div className="flex items-center gap-4">
              <span className="bg-emerald-100/90 border border-emerald-300 px-2 py-0.5 rounded text-emerald-900">
                SUM={invoiceDepositSum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}৳
              </span>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: SELL INVOICE DETAIL VIEW (from video 1:19 - 1:21) */}
      {activeTab === 'sellInvoiceDetail' && (
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {/* Invoice Form Top Toolbar */}
          <div className="bg-[#f0f6fb] border-b border-[#c8dcee] px-3 py-1.5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => {
                  onNotify?.('Sell Invoice saved to SQL Server.');
                  onChangeTab('sellInvoice');
                }}
                className="flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold shadow-2xs cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
              <button
                onClick={() => {
                  onNotify?.('Sell Invoice saved and closed.');
                  onChangeTab('sellInvoice');
                }}
                className="px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 font-medium cursor-pointer"
              >
                Save and Close
              </button>
              <button
                onClick={() => {
                  onNotify?.('Ready for new invoice.');
                }}
                className="px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 font-medium cursor-pointer"
              >
                Save and New
              </button>
              <span className="w-[1px] h-4 bg-slate-300 mx-1" />
              <button
                onClick={() => onNotify?.('Discount applied.')}
                className="px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 font-medium cursor-pointer"
              >
                Apply Discount
              </button>
              <button
                onClick={() => onNotify?.('Reward point calculated.')}
                className="px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 font-medium cursor-pointer"
              >
                Apply Reward Point
              </button>
              <button
                onClick={() => onNotify?.('Rate 15 applied.')}
                className="px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 font-medium cursor-pointer"
              >
                Apply 15 Rate
              </button>
              <button
                onClick={() => onNotify?.('Return product initiated.')}
                className="px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 font-medium cursor-pointer"
              >
                Return Product
              </button>
              <button
                onClick={() => window.print()}
                className="px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 font-medium cursor-pointer"
              >
                Show In Report...
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold text-blue-900 font-mono">Invoice #{activeInvoice.sellInvoice}</span>
            </div>
          </div>

          {/* Split Form: Left Products Lines, Right Customer & Ledger */}
          <div className="flex-1 flex overflow-hidden">
            {/* Left: Product line items */}
            <div className="flex-1 flex flex-col border-r border-[#c8dcee] overflow-hidden p-3 bg-white">
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>Products & Line Items</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onNotify?.('Quick Purchase dialog opened.')}
                    className="text-[11px] text-blue-600 hover:text-blue-800 underline font-medium cursor-pointer"
                  >
                    + Quick Purchase
                  </button>
                  <button
                    onClick={() => onNotify?.('Quick Return dialog opened.')}
                    className="text-[11px] text-emerald-600 hover:text-emerald-800 underline font-medium cursor-pointer"
                  >
                    + Quick Return
                  </button>
                </div>
              </div>

              {/* Items Table */}
              <div className="flex-1 border border-[#c8dcee] rounded overflow-auto bg-slate-50">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#e2effa] border-b border-[#adcce9] font-semibold text-slate-700 sticky top-0">
                    <tr>
                      <th className="p-2 border-r border-[#c2daf0]">Products</th>
                      <th className="p-2 border-r border-[#c2daf0] w-28">Department</th>
                      <th className="p-2 border-r border-[#c2daf0] text-right w-24">Qty</th>
                      <th className="p-2 border-r border-[#c2daf0] text-right w-24">Sell Rate</th>
                      <th className="p-2 border-r border-[#c2daf0] text-right w-24">Editable Total</th>
                      <th className="p-2 text-right w-28">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e3edf7] bg-white">
                    {activeInvoice.items.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-slate-400">
                          No line items. Add products using Quick Purchase or from catalog.
                        </td>
                      </tr>
                    ) : (
                      activeInvoice.items.map((it) => (
                        <tr key={it.id} className="hover:bg-[#f0f7fd]">
                          <td className="p-2 font-medium border-r border-[#e8f1f9]">{it.productName}</td>
                          <td className="p-2 border-r border-[#e8f1f9] text-slate-600">{it.department}</td>
                          <td className="p-2 border-r border-[#e8f1f9] text-right font-mono">{it.qty}</td>
                          <td className="p-2 border-r border-[#e8f1f9] text-right font-mono">{it.sellRate.toFixed(2)}৳</td>
                          <td className="p-2 border-r border-[#e8f1f9] text-right font-mono text-slate-500">{it.editableTotalPercent.toFixed(2)}%</td>
                          <td className="p-2 text-right font-mono font-bold text-slate-900">{it.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}৳</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Line items footer summary */}
              <div className="mt-2 flex items-center justify-end gap-3 text-xs font-mono font-bold">
                <span className="text-slate-600">Subtotal:</span>
                <span className="text-base text-blue-900">
                  SUM={activeInvoice.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}৳
                </span>
              </div>
            </div>

            {/* Right: Customer Info, Ledgers, Payment Box */}
            <div className="w-80 p-3 bg-[#f8fbfe] flex flex-col justify-between overflow-y-auto shrink-0 border-l border-[#dbe7f2]">
              <div className="space-y-3">
                <div className="font-semibold text-slate-800 border-b border-slate-300 pb-1 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-slate-600" />
                  <span>Customer Information</span>
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 font-medium">Customer Name:</label>
                  <input
                    type="text"
                    value={activeInvoice.customerName}
                    readOnly
                    className="w-full mt-0.5 bg-white border border-[#c8dcee] rounded px-2 py-1 text-xs text-slate-800 font-medium"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 font-medium">Customer Mobile:</label>
                  <input
                    type="text"
                    value={activeInvoice.mobile}
                    readOnly
                    className="w-full mt-0.5 bg-white border border-[#c8dcee] rounded px-2 py-1 text-xs font-mono text-slate-800"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 font-medium">Customer Address:</label>
                  <input
                    type="text"
                    value={activeInvoice.customerAddress}
                    readOnly
                    className="w-full mt-0.5 bg-white border border-[#c8dcee] rounded px-2 py-1 text-xs text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-500 font-medium">Memo *:</label>
                    <input
                      type="text"
                      value={activeInvoice.memo}
                      readOnly
                      className="w-full mt-0.5 bg-white border border-[#c8dcee] rounded px-2 py-1 text-xs font-mono font-bold text-blue-900"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 font-medium">Date:</label>
                    <input
                      type="text"
                      value={activeInvoice.date}
                      readOnly
                      className="w-full mt-0.5 bg-white border border-[#c8dcee] rounded px-2 py-1 text-xs font-mono text-slate-800"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <label className="text-[11px] font-semibold text-slate-700">Ledgers / Payments:</label>
                  <div className="mt-1 bg-white border border-[#c8dcee] rounded p-2 text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Cash Ledger:</span>
                      <span className="font-mono font-bold text-slate-800">৳ {activeInvoice.depositAmount.toLocaleString('en-US')}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Total & Due Box (matching video right sidebar) */}
              <div className="bg-[#deecf9] border border-[#adcce9] rounded p-3 mt-4 space-y-1.5 font-mono">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Discount:</span>
                  <span>0.00৳</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Deposit:</span>
                  <span>৳ {activeInvoice.depositAmount.toLocaleString('en-US')}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-rose-700 font-bold pt-1 border-t border-[#adcce9]">
                  <span>Due:</span>
                  <span>৳ {activeInvoice.due.toLocaleString('en-US')}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-blue-950 font-bold pt-1 border-t border-[#adcce9]">
                  <span>Total:</span>
                  <span className="text-base text-blue-800">৳ {activeInvoice.total.toLocaleString('en-US')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Total Cash Paid, Change Calculated */}
          <div className="bg-[#f0f6fb] border-t border-[#c8dcee] px-4 py-1.5 flex items-center justify-between text-xs font-mono font-semibold text-slate-700 shrink-0">
            <div>
              Total Cash Paid: <strong className="text-emerald-700">৳ {activeInvoice.depositAmount.toLocaleString('en-US')}</strong>
            </div>
            <div>0.00%</div>
            <div>Change Calculated: <strong>0.00</strong></div>
          </div>
        </div>
      )}

      {/* VIEW 4: SELL RECORD DETAIL VIEW (0:08 - 0:09) */}
      {activeTab === 'sellRecordDetail' && (
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          <div className="bg-[#f0f6fb] border-b border-[#c8dcee] px-3 py-1.5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  onNotify?.('Sell record saved.');
                  onChangeTab('sellRecords');
                }}
                className="flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold shadow-2xs cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
              <button
                onClick={() => onChangeTab('sellRecords')}
                className="px-2.5 py-1 bg-white hover:bg-[#e4eff8] border border-[#b8d4ee] rounded text-slate-700 font-medium cursor-pointer"
              >
                Save and Close
              </button>
            </div>
            <span className="font-semibold text-blue-900 font-mono">Invoice #{activeRecord.sellInvoice}</span>
          </div>

          {/* Form fields layout matching video 0:08 - 0:09 */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="max-w-4xl mx-auto bg-white border border-[#c8dcee] rounded-lg p-6 shadow-xs">
              <h3 className="font-bold text-base text-slate-800 border-b border-slate-200 pb-2 mb-4">
                Sell Record Specification
              </h3>

              <div className="grid grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-600 font-medium">Category:</label>
                    <input
                      type="text"
                      value={activeRecord.department || 'Glass'}
                      readOnly
                      className="w-full mt-1 bg-slate-50 border border-[#c8dcee] rounded px-2.5 py-1.5 text-xs text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 font-semibold text-blue-900">Products *:</label>
                    <input
                      type="text"
                      value={activeRecord.products}
                      readOnly
                      className="w-full mt-1 bg-white border border-blue-400 rounded px-2.5 py-1.5 text-xs font-semibold text-slate-900 shadow-2xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-600 font-medium">Quantity:</label>
                      <input
                        type="text"
                        value={activeRecord.quantity}
                        readOnly
                        className="w-full mt-1 bg-white border border-[#c8dcee] rounded px-2.5 py-1.5 text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-600 font-medium">Bonus Quantity:</label>
                      <input
                        type="text"
                        value="0"
                        readOnly
                        className="w-full mt-1 bg-slate-50 border border-[#c8dcee] rounded px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 font-medium">Sell Invoice:</label>
                    <input
                      type="text"
                      value={activeRecord.sellInvoice}
                      readOnly
                      className="w-full mt-1 bg-slate-50 border border-[#c8dcee] rounded px-2.5 py-1.5 text-xs font-mono font-bold text-blue-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-600 font-medium">Rate:</label>
                      <input
                        type="text"
                        value={activeRecord.sellRate?.toFixed(2) || '0.00'}
                        readOnly
                        className="w-full mt-1 bg-white border border-[#c8dcee] rounded px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-600 font-medium">Sell Rate:</label>
                      <input
                        type="text"
                        value={`${activeRecord.sellRate?.toFixed(2) || '0.00'}৳`}
                        readOnly
                        className="w-full mt-1 bg-slate-50 border border-[#c8dcee] rounded px-2.5 py-1.5 text-xs font-mono font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-600 font-medium">Vat(%):</label>
                      <input
                        type="text"
                        value={activeRecord.vatPercent}
                        readOnly
                        className="w-full mt-1 bg-slate-50 border border-[#c8dcee] rounded px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-600 font-medium">Vatable Total:</label>
                      <input
                        type="text"
                        value="0.00৳"
                        readOnly
                        className="w-full mt-1 bg-slate-50 border border-[#c8dcee] rounded px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-600 font-medium">Total Sale Amount:</label>
                    <input
                      type="text"
                      value={`${activeRecord.totalSaleAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}৳`}
                      readOnly
                      className="w-full mt-1 bg-emerald-50 border border-emerald-300 rounded px-2.5 py-1.5 text-sm font-mono font-bold text-emerald-900"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 font-medium">Cost Rate:</label>
                    <input
                      type="text"
                      value="0.00৳"
                      readOnly
                      className="w-full mt-1 bg-slate-50 border border-[#c8dcee] rounded px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 font-medium">Sell Date:</label>
                    <input
                      type="text"
                      value={activeRecord.sellDate}
                      readOnly
                      className="w-full mt-1 bg-white border border-[#c8dcee] rounded px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 font-medium">Measurement Unit:</label>
                    <input
                      type="text"
                      value={getDefaultUnit() || ""}
                      placeholder="একক নির্বাচন করুন"
                      readOnly
                      className="w-full mt-1 bg-slate-50 border border-[#c8dcee] rounded px-2.5 py-1.5 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 font-medium">Last Purchased From:</label>
                    <input
                      type="text"
                      value="Default Dealer(0000)"
                      readOnly
                      className="w-full mt-1 bg-slate-50 border border-[#c8dcee] rounded px-2.5 py-1.5 text-xs font-medium text-slate-700"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 font-medium">Customer Reference:</label>
                    <input
                      type="text"
                      value={activeRecord.customer}
                      readOnly
                      className="w-full mt-1 bg-blue-50 border border-blue-200 rounded px-2.5 py-1.5 text-xs font-medium text-blue-900"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
