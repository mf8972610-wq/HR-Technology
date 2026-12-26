import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Printer, 
  Download, 
  Plus, 
  Save, 
  ArrowLeft, 
  RefreshCw, 
  Check, 
  Search, 
  Calendar,
  Layers,
  FileText,
  DollarSign,
  Package,
  BookOpen,
  Filter,
  CheckSquare,
  Square,
  Trash2
} from 'lucide-react';
import { 
  TERIZ_STOCK_DATA, 
  TERIZ_CASH_BOOK_ENTRIES, 
  TERIZ_JOURNAL_DATA, 
  TERIZ_LEDGER_ENTRIES, 
  TERIZ_SALES_REGISTER,
  TERIZ_REGIONS,
  StockItem,
  CashBookEntry,
  LedgerEntry,
  SalesRegisterItem
} from '../../data/terizData';
import { archiveInvoiceToServerAndMaster } from '../../lib/invoiceStore';
import { getDefaultUnit, UNIT_OPTIONS } from '../../lib/unitConfig';

export type TerizActiveView = 
  | 'desktop'
  | 'purchaseEntry' // Purchase Entry
  | 'salesEntry'    // Sales Entry
  | 'depositEntry'  // Deposit Voucher Entry
  | 'expenseEntry'  // Expense Voucher Entry
  | 'cashBook'      // Cash Book
  | 'journalBook'   // Journal Book
  | 'ledgerBook'    // Ledger Book
  | 'stockReport'   // Stock & Valuation Report
  | 'salesReport'   // Sales Statement
  | 'registerDialog'; // Register Dialog

export interface TerizAppProps {
  onBackToMain?: () => void;
  initialView?: TerizActiveView;
  onViewChange?: (view: TerizActiveView) => void;
  companyName?: string;
  bengaliCompanyName?: string;
  hideMenuBar?: boolean;
}

export const TerizApp: React.FC<TerizAppProps> = ({ 
  onBackToMain, 
  initialView = 'desktop', 
  onViewChange,
  companyName = "HR Technology",
  bengaliCompanyName = "HR Technology",
  hideMenuBar = false
}) => {
  const [activeView, setActiveView] = useState<TerizActiveView>(initialView);
  const [activeMenuDropdown, setActiveMenuDropdown] = useState<string | null>(null);

  useEffect(() => {
    if (initialView) {
      setActiveView(initialView);
    }
  }, [initialView]);

  const switchView = (v: TerizActiveView) => {
    setActiveView(v);
    onViewChange?.(v);
  };

  // States with persistence
  const [stockList, setStockList] = useState<StockItem[]>(() => {
    const saved = localStorage.getItem('teriz_stock_list');
    return saved ? JSON.parse(saved) : TERIZ_STOCK_DATA;
  });

  const [cashBookEntries, setCashBookEntries] = useState<CashBookEntry[]>(() => {
    const saved = localStorage.getItem('teriz_cash_book');
    return saved ? JSON.parse(saved) : TERIZ_CASH_BOOK_ENTRIES;
  });

  // Live Khotiyan (Ledger Book) state synced with saved invoices
  const [ledgerSearch, setLedgerSearch] = useState<string>('');
  const [selectedLedgerParty, setSelectedLedgerParty] = useState<string>('All Ledgers (Invoices & Transactions)');
  const [savedInvoiceRows, setSavedInvoiceRows] = useState<Array<LedgerEntry & { partyName: string; partyAddress: string }>>([]);

  useEffect(() => {
    const syncSavedInvoicesToKhotiyan = () => {
      try {
        const rawHistory = localStorage.getItem('sales_history');
        const historyList: any[] = rawHistory ? JSON.parse(rawHistory) : [];
        const rawAstgd = localStorage.getItem('astgd_sales');
        const astgdList: any[] = rawAstgd ? JSON.parse(rawAstgd) : [];

        const seenMemos = new Set<string>();
        const dynamicEntries: Array<LedgerEntry & { partyName: string; partyAddress: string }> = [];
        let runningBalance =
          TERIZ_LEDGER_ENTRIES.length > 0
            ? TERIZ_LEDGER_ENTRIES[TERIZ_LEDGER_ENTRIES.length - 1].balance
            : 0;

        const orderedHistory = [...historyList].reverse();
        orderedHistory.forEach((inv, idx) => {
          const memo = String(inv.invoiceNo || `INV-${idx + 1}`);
          seenMemos.add(memo);
          const partyName = inv.customerName || 'Walk In Customer';
          const partyAddress = inv.customerAddress || '—';
          const dateLabel = inv.date || '';
          const items: any[] = Array.isArray(inv.items) && inv.items.length > 0
            ? inv.items
            : [{ description: 'Sales Invoice', quantity: 1, unitPrice: Number(inv.netTotal || 0), total: Number(inv.netTotal || 0) }];

          items.forEach((it, itemIdx) => {
            const lineTotal = Number(it.total ?? Number(it.quantity || 0) * Number(it.unitPrice || 0));
            const paidShare = itemIdx === 0 ? Number(inv.paidTotal || 0) : 0;
            runningBalance = runningBalance + lineTotal - paidShare;
            dynamicEntries.push({
              id: `inv-hist-${inv.id || idx}-${itemIdx}`,
              date: dateLabel,
              voucherNo: Number(inv.dueAmount || 0) > 0 ? `Due ${idx + 1}` : `Cash ${idx + 1}`,
              memoNo: memo,
              challanNo: memo,
              itemName: it.description || 'Goods Sale',
              quantity: Number(it.quantity || 0),
              rate: Number(it.unitPrice || 0),
              totalPrice: lineTotal,
              head: 'Goods Sale',
              description: partyName,
              deposit: paidShare,
              expense: lineTotal,
              balance: runningBalance,
              partyName,
              partyAddress,
            });
          });
        });

        astgdList.forEach((sale, idx) => {
          const memo = String(sale.invoiceNo || `SALE-${idx + 1}`);
          if (seenMemos.has(memo)) return;
          seenMemos.add(memo);
          const partyName = sale.customerName || 'Walk In Customer';
          const partyAddress = sale.customerAddress || '—';
          const items: any[] = Array.isArray(sale.items) && sale.items.length > 0
            ? sale.items
            : [{ description: 'Sales Invoice', quantity: 1, unitPrice: Number(sale.totalAmount || 0) }];

          items.forEach((it, itemIdx) => {
            const lineTotal = Number(it.quantity || 0) * Number(it.unitPrice || 0) || Number(sale.totalAmount || 0);
            const paidShare = sale.status === 'Paid' && itemIdx === 0 ? lineTotal : 0;
            runningBalance = runningBalance + lineTotal - paidShare;
            dynamicEntries.push({
              id: `inv-sale-${sale.id || idx}-${itemIdx}`,
              date: sale.date || '',
              voucherNo: sale.status === 'Paid' ? `Cash` : `Due`,
              memoNo: memo,
              challanNo: memo,
              itemName: it.description || 'Goods Sale',
              quantity: Number(it.quantity || 0),
              rate: Number(it.unitPrice || 0),
              totalPrice: lineTotal,
              head: 'Goods Sale',
              description: partyName,
              deposit: paidShare,
              expense: lineTotal,
              balance: runningBalance,
              partyName,
              partyAddress,
            });
          });
        });

        setSavedInvoiceRows(dynamicEntries);
      } catch (err) {
        console.error('Error syncing invoices to Ledger', err);
      }
    };

    syncSavedInvoicesToKhotiyan();
    window.addEventListener('storage', syncSavedInvoicesToKhotiyan);
    return () => window.removeEventListener('storage', syncSavedInvoicesToKhotiyan);
  }, [activeView]);

  const allLedgerRows = useMemo(() => {
    const baseRows = TERIZ_LEDGER_ENTRIES.map((entry) => ({
      ...entry,
      partyName: 'General Ledger',
      partyAddress: '—',
    }));
    return [...baseRows, ...savedInvoiceRows];
  }, [savedInvoiceRows]);

  const ledgerPartyOptions = useMemo(() => {
    const unique = new Set<string>(['All Ledgers (Invoices & Transactions)']);
    savedInvoiceRows.forEach((r) => {
      if (r.partyName) unique.add(r.partyName);
    });
    return Array.from(unique);
  }, [savedInvoiceRows]);

  const filteredLedgerRows = useMemo(() => {
    const q = ledgerSearch.trim().toLowerCase();
    return allLedgerRows.filter((row) => {
      const partyMatch =
        selectedLedgerParty === 'All Ledgers (Invoices & Transactions)' ||
        row.partyName === selectedLedgerParty;
      if (!partyMatch) return false;
      if (!q) return true;
      return (
        row.itemName.toLowerCase().includes(q) ||
        row.memoNo.toLowerCase().includes(q) ||
        row.voucherNo.toLowerCase().includes(q) ||
        row.date.toLowerCase().includes(q) ||
        row.partyName.toLowerCase().includes(q)
      );
    });
  }, [allLedgerRows, selectedLedgerParty, ledgerSearch]);

  const ledgerTotals = useMemo(() => {
    return filteredLedgerRows.reduce(
      (acc, r) => ({
        qty: acc.qty + (r.quantity || 0),
        totalPrice: acc.totalPrice + (r.totalPrice || 0),
        deposit: acc.deposit + (r.deposit || 0),
        expense: acc.expense + (r.expense || 0),
        closingBalance: r.balance,
      }),
      { qty: 0, totalPrice: 0, deposit: 0, expense: 0, closingBalance: 0 }
    );
  }, [filteredLedgerRows]);

  // Notification / Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Forms State - Purchase Entry
  const [purchaseForm, setPurchaseForm] = useState({
    idNo: '',
    voucherType: 'Cash',
    challanNo: '',
    vendorName: '',
    date: new Date().toLocaleDateString('en-GB'),
    vendorItemName: '',
    itemQty: '',
    unit: getDefaultUnit(),
    readyItemName: '',
    qty: '',
    rate: '',
    totalPrice: '',
    grandTotal: '',
    cashPaid: '',
    dueAmount: '',
    remarks: '',
  });

  // Forms State - Sales Entry
  const [salesForm, setSalesForm] = useState({
    idNo: 'SLS-',
    salesType: 'Cash',
    customerType: 'Customer',
    customerName: '',
    date: new Date().toLocaleDateString('en-GB'),
    unit: getDefaultUnit(),
    itemName: '',
    qty: '',
    rate: '',
    totalPrice: '',
    netAmount: '',
    cashReceived: '',
    dueDiscount: '0',
    cashDiscount: '0',
    remarks: '',
  });

  // Forms State - Deposit Entry
  const [depositForm, setDepositForm] = useState({
    voucherNo: '',
    date: new Date().toLocaleDateString('en-GB'),
    accountHead: 'Goods Sale',
    subHead: '',
    address: '',
    balance: '0',
    memoNo: '',
    bearer: 'Cash',
    description: '',
    cashAmount: '',
  });

  // Forms State - Expense Entry
  const [expenseForm, setExpenseForm] = useState({
    voucherNo: '',
    date: new Date().toLocaleDateString('en-GB'),
    accountHead: '',
    subHead: '',
    address: '',
    balance: '0',
    memoNo: '',
    bearer: 'Cash',
    description: '',
    cashAmount: '',
  });

  // Register Dialog
  const [registerDateFrom, setRegisterDateFrom] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toLocaleDateString('en-GB'));
  const [registerDateTo, setRegisterDateTo] = useState(new Date().toLocaleDateString('en-GB'));
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [customRegions, setCustomRegions] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('teriz_custom_regions');
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : TERIZ_REGIONS;
      }
    } catch {
      // ignore storage errors
    }
    return TERIZ_REGIONS;
  });
  const [newRegionName, setNewRegionName] = useState('');

  const handleAddRegion = () => {
    const trimmed = newRegionName.trim();
    if (!trimmed) return;
    if (!customRegions.includes(trimmed)) {
      const next = [...customRegions, trimmed];
      setCustomRegions(next);
      localStorage.setItem('teriz_custom_regions', JSON.stringify(next));
    }
    setNewRegionName('');
  };

  const handleDeleteRegion = (region: string) => {
    const next = customRegions.filter((r) => r !== region);
    setCustomRegions(next);
    setSelectedRegions((prev) => prev.filter((r) => r !== region));
    localStorage.setItem('teriz_custom_regions', JSON.stringify(next));
  };

  const toggleRegion = (region: string) => {
    setSelectedRegions(prev => 
      prev.includes(region) ? prev.filter(r => r !== region) : [...prev, region]
    );
  };

  const handleSavePurchase = () => {
    try {
      const qtyNum = Number(String(purchaseForm.qty).replace(/[^\d.]/g, '')) || 0;
      const rateNum = Number(String(purchaseForm.rate).replace(/[^\d.]/g, '')) || 0;
      const calcTotal = qtyNum * rateNum;
      const totalNum =
        Number(String(purchaseForm.grandTotal || purchaseForm.totalPrice).replace(/[^\d.]/g, '')) || calcTotal;
      const paidNum = purchaseForm.voucherType === 'Cash' ? totalNum : Number(String(purchaseForm.cashPaid).replace(/[^\d.]/g, '')) || 0;
      const dueNum = Math.max(0, totalNum - paidNum);
      const memoNo =
        purchaseForm.challanNo.trim() ||
        purchaseForm.idNo.trim() ||
        `PO-${Date.now().toString().slice(-6)}`;
      const today = new Date().toISOString().split('T')[0];
      const itemName = purchaseForm.readyItemName.trim() || purchaseForm.vendorItemName.trim() || 'Purchase Item';
      const vendorName = purchaseForm.vendorName.trim() || 'Supplier';
      const id = `teriz-purchase-${Date.now()}`;

      const existingPurchasesRaw = localStorage.getItem('astgd_purchases');
      const existingPurchases: any[] = existingPurchasesRaw ? JSON.parse(existingPurchasesRaw) : [];
      const newPurchase = {
        id,
        databaseName: companyName,
        poNumber: memoNo,
        date: today,
        vendorName,
        totalAmount: totalNum,
        depositAmount: paidNum,
        dueAmount: dueNum,
        status: dueNum <= 0 && totalNum > 0 ? 'Completed' : 'Pending',
        items: [
          {
            description: itemName,
            quantity: qtyNum || 1,
            unitPrice: rateNum || totalNum,
          },
        ],
      };
      localStorage.setItem('astgd_purchases', JSON.stringify([newPurchase, ...existingPurchases]));

      const existingMemosRaw = localStorage.getItem('hr_purchase_memos');
      const existingMemos: any[] = existingMemosRaw ? JSON.parse(existingMemosRaw) : [];
      const paymentStatus = dueNum <= 0 && totalNum > 0 ? 'Paid' : paidNum > 0 ? 'Partial' : 'Unpaid';
      const newMemo = {
        id,
        memoNo,
        dealerName: vendorName,
        date: today,
        materialCategory: itemName,
        totalQuantity: qtyNum > 0 ? `${qtyNum}${purchaseForm.unit ? ` ${purchaseForm.unit}` : ''}` : '—',
        grandTotal: totalNum,
        paidAmount: paidNum,
        dueBalance: dueNum,
        paymentStatus,
      };
      localStorage.setItem('hr_purchase_memos', JSON.stringify([newMemo, ...existingMemos]));

      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.error('Failed saving Teriz purchase', e);
    }

    setPurchaseForm({
      idNo: '',
      voucherType: 'Cash',
      challanNo: '',
      vendorName: '',
      date: new Date().toLocaleDateString('en-GB'),
      vendorItemName: '',
      itemQty: '',
      unit: getDefaultUnit(),
      readyItemName: '',
      qty: '',
      rate: '',
      totalPrice: '',
      grandTotal: '',
      cashPaid: '',
      dueAmount: '',
      remarks: '',
    });
    showToast('Purchase entry saved to Purchase Memo!');
    setActiveView('desktop');
  };

  const handleSaveSales = () => {
    try {
      const existingRaw = localStorage.getItem('astgd_sales');
      const existingList: any[] = existingRaw ? JSON.parse(existingRaw) : [];
      const qtyNum = Number(String(salesForm.qty).replace(/[^\d.]/g, '')) || 1;
      const rateNum = Number(String(salesForm.rate).replace(/[^\d.]/g, '')) || 0;
      const totalNum = Number(String(salesForm.netAmount || salesForm.totalPrice).replace(/[^\d.]/g, '')) || qtyNum * rateNum;
      const memo = salesForm.idNo && salesForm.idNo !== 'SLS-' ? salesForm.idNo : `SLS-${Date.now().toString().slice(-6)}`;
      const newSale = {
        id: `teriz-sale-${Date.now()}`,
        databaseName: companyName,
        invoiceNo: memo,
        date: new Date().toISOString().split('T')[0],
        customerName: salesForm.customerName || 'Walk In Customer',
        totalAmount: totalNum,
        status: salesForm.salesType === 'Cash' || salesForm.salesType === '\u09A8\u0997\u09A6' ? 'Paid' : 'Unpaid',
        items: [
          {
            description: salesForm.itemName || 'Goods Sale',
            quantity: qtyNum,
            unitPrice: rateNum || totalNum,
          },
        ],
      };
      localStorage.setItem('astgd_sales', JSON.stringify([newSale, ...existingList]));
      void archiveInvoiceToServerAndMaster(newSale);
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.error('Failed saving Teriz sale to astgd_sales', e);
    }
    showToast('Sales entry saved successfully!');
    setActiveView('desktop');
  };

  const handleSaveDeposit = () => {
    showToast('Deposit voucher saved successfully!');
    setActiveView('desktop');
  };

  const handleSaveExpense = () => {
    showToast('Expense voucher saved successfully!');
    setActiveView('desktop');
  };

  return (
    <div className={`flex flex-col flex-1 w-full h-full min-h-[calc(100vh-80px)] ${activeView === 'desktop' ? 'bg-[#4A90E2]' : 'bg-white'} text-slate-900 font-sans select-none overflow-hidden relative`}>
      {/* Toast Alert */}
      {toastMsg && (
        <div className="absolute top-14 right-6 z-50 bg-emerald-700 text-white px-4 py-2.5 rounded-md shadow-xl flex items-center gap-2 text-xs border border-emerald-500 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 text-emerald-200" />
          <span className="font-semibold">{toastMsg}</span>
        </div>
      )}

      {/* Body Wrapper for Main Desktop & Full-Page Views */}
      <div className="flex-1 relative flex flex-col overflow-hidden" onClick={() => activeMenuDropdown && setActiveMenuDropdown(null)}>
      {/* Main Desktop Container (only visible on desktop view) */}
      {activeView === 'desktop' && (
      <div className="flex-1 relative overflow-auto p-4 flex flex-col items-center justify-between">
        {/* Company Title Banner on Desktop */}
        <div className="w-full flex items-center justify-between z-10 px-4">
          <div>
            <div className="text-sm font-semibold text-white drop-shadow">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <div className="text-xs text-blue-100 font-medium">
              Accounting Suite
            </div>
            <h1 className="text-3xl font-extrabold text-[#D90429] mt-2 drop-shadow-md tracking-tight">
              {bengaliCompanyName}
            </h1>
          </div>

          {/* 4 Interactive Dropdown Command Menus */}
          <div className="flex items-start gap-1 text-xs">
            {/* 1. Goods Purchase & Sales */}
            <div className="bg-[#FFE5B4] border border-[#E0A96D] rounded-t-sm shadow-md overflow-hidden w-40">
              <div className="bg-[#D9534F] text-white px-2 py-1 font-bold text-center text-[11px]">
                Purchase & Sales
              </div>
              <div className="bg-[#FFF8E7] divide-y divide-[#E0A96D]/40 text-slate-800 text-[11px]">
                <button
                  onClick={() => setActiveView('purchaseEntry')}
                  className="w-full text-center py-1.5 hover:bg-[#D9534F] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  Purchase Entry
                </button>
                <button
                  onClick={() => setActiveView('salesEntry')}
                  className="w-full text-center py-1.5 hover:bg-[#D9534F] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  Sales Entry
                </button>
              </div>
            </div>

            {/* 2. Accounts Voucher Entry */}
            <div className="bg-[#FFE5B4] border border-[#E0A96D] rounded-t-sm shadow-md overflow-hidden w-44">
              <div className="bg-[#1F618D] text-white px-2 py-1 font-bold text-center text-[11px]">
                Voucher Entry
              </div>
              <div className="bg-[#FFF8E7] divide-y divide-[#E0A96D]/40 text-slate-800 text-[11px]">
                <button
                  onClick={() => setActiveView('depositEntry')}
                  className="w-full text-center py-1.5 hover:bg-[#1F618D] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  Deposit Entry
                </button>
                <button
                  onClick={() => setActiveView('expenseEntry')}
                  className="w-full text-center py-1.5 hover:bg-[#1F618D] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  Expense Entry
                </button>
              </div>
            </div>

            {/* 3. Inventory Reports */}
            <div className="bg-[#FFE5B4] border border-[#E0A96D] rounded-t-sm shadow-md overflow-hidden w-40">
              <div className="bg-[#2E7D32] text-white px-2 py-1 font-bold text-center text-[11px]">
                Inventory Reports
              </div>
              <div className="bg-[#FFF8E7] divide-y divide-[#E0A96D]/40 text-slate-800 text-[11px]">
                <button
                  onClick={() => setActiveView('stockReport')}
                  className="w-full text-center py-1.5 hover:bg-[#2E7D32] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  Stock Ledger
                </button>
                <button
                  onClick={() => setActiveView('salesReport')}
                  className="w-full text-center py-1.5 hover:bg-[#2E7D32] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  Purchase & Sales Register
                </button>
              </div>
            </div>

            {/* 4. Accounts Reports */}
            <div className="bg-[#FFE5B4] border border-[#E0A96D] rounded-t-sm shadow-md overflow-hidden w-44">
              <div className="bg-[#6C3483] text-white px-2 py-1 font-bold text-center text-[11px]">
                Accounts Reports
              </div>
              <div className="bg-[#FFF8E7] divide-y divide-[#E0A96D]/40 text-slate-800 text-[11px]">
                <button
                  onClick={() => setActiveView('cashBook')}
                  className="w-full text-center py-1.5 hover:bg-[#6C3483] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  Cash Book
                </button>
                <button
                  onClick={() => setActiveView('journalBook')}
                  className="w-full text-center py-1.5 hover:bg-[#6C3483] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  Journal Book
                </button>
                <button
                  onClick={() => setActiveView('ledgerBook')}
                  className="w-full text-center py-1.5 hover:bg-[#6C3483] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  Ledger Book
                </button>
                <button
                  onClick={() => setActiveView('registerDialog')}
                  className="w-full text-center py-1.5 hover:bg-[#6C3483] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  Register Filter
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Center Enterprise Watermark */}
        <div className="my-auto text-center pointer-events-none opacity-40 select-none">
          <div className="text-3xl sm:text-5xl font-black text-slate-600 tracking-wider">
            {bengaliCompanyName}
          </div>
        </div>

        {/* Bottom Status bar */}
        <div className="w-full bg-[#DCE4EC] border border-[#B0C4DE] px-3 py-1 rounded text-[11px] text-slate-700 flex items-center justify-between shadow-xs">
          <span>{bengaliCompanyName} • Version 4.2</span>
          <span>Date: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', weekday: 'short' })}</span>
        </div>
      </div>
      )}

      {/* ========================================================= */}
      {/* PAGE 1: Purchase Entry */}
      {/* ========================================================= */}
      {activeView === 'purchaseEntry' && (
        <div className="w-full flex-1 flex flex-col bg-[#EAF2F8] text-sm">
          <div className="bg-gradient-to-r from-[#1B4F72] to-[#2E86C1] text-white px-5 py-3 flex items-center justify-between font-bold shrink-0">
            <span className="text-base">Purchase Entry - [{bengaliCompanyName}]</span>
            <button onClick={() => setActiveView('desktop')} className="px-3 py-1 bg-white/15 hover:bg-white/25 rounded text-white text-xs font-semibold cursor-pointer">Close</button>
          </div>

          <div className="p-5 sm:p-6 space-y-5 flex-1 flex flex-col overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-white p-5 rounded-lg border border-[#AED6F1] shadow-xs">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ID No</label>
                <input 
                  type="text" 
                  value={purchaseForm.idNo} 
                  onChange={e => setPurchaseForm({...purchaseForm, idNo: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Voucher Type</label>
                <select 
                  value={purchaseForm.voucherType} 
                  onChange={e => setPurchaseForm({...purchaseForm, voucherType: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm"
                >
                  <option value="Cash">Cash</option>
                  <option value="Due">Due</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Challan No</label>
                <input 
                  type="text" 
                  value={purchaseForm.challanNo} 
                  onChange={e => setPurchaseForm({...purchaseForm, challanNo: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date</label>
                <input 
                  type="text" 
                  value={purchaseForm.date} 
                  onChange={e => setPurchaseForm({...purchaseForm, date: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Supplier Name</label>
                <input 
                  type="text" 
                  value={purchaseForm.vendorName} 
                  onChange={e => setPurchaseForm({...purchaseForm, vendorName: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Product Name</label>
                <input 
                  type="text" 
                  value={purchaseForm.readyItemName} 
                  onChange={e => setPurchaseForm({...purchaseForm, readyItemName: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quantity{purchaseForm.unit ? ` (Unit: ${purchaseForm.unit})` : ''}
                </label>
                <div className="flex gap-1.5">
                  <input 
                    type="text" 
                    value={purchaseForm.qty} 
                    onChange={e => {
                      const nextQty = e.target.value;
                      const q = Number(String(nextQty).replace(/[^\d.]/g, '')) || 0;
                      const r = Number(String(purchaseForm.rate).replace(/[^\d.]/g, '')) || 0;
                      const total = q > 0 && r > 0 ? String(q * r) : '';
                      setPurchaseForm({...purchaseForm, qty: nextQty, totalPrice: total, grandTotal: total});
                    }}
                    className="w-full min-w-0 bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                  />
                  <select
                    aria-label="Unit"
                    value={purchaseForm.unit}
                    onChange={e => setPurchaseForm({...purchaseForm, unit: e.target.value})}
                    className="shrink-0 bg-white border border-slate-300 px-2 py-2 rounded text-xs font-semibold text-slate-700"
                  >
                    <option value="">Unit</option>
                    {UNIT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Rate (৳)</label>
                <input 
                  type="text" 
                  value={purchaseForm.rate} 
                  onChange={e => {
                    const nextRate = e.target.value;
                    const q = Number(String(purchaseForm.qty).replace(/[^\d.]/g, '')) || 0;
                    const r = Number(String(nextRate).replace(/[^\d.]/g, '')) || 0;
                    const total = q > 0 && r > 0 ? String(q * r) : '';
                    setPurchaseForm({...purchaseForm, rate: nextRate, totalPrice: total, grandTotal: total});
                  }}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                />
              </div>
            </div>

            {/* Items Grid */}
            <div className="bg-white border border-[#2980B9] rounded-lg overflow-x-auto flex-1 min-h-[260px]">
              <table className="w-full text-sm">
                <thead className="bg-[#2980B9] text-white text-xs">
                  <tr>
                    <th className="p-3 border border-[#1B4F72] text-left">Product Name</th>
                    <th className="p-3 border border-[#1B4F72]">Process</th>
                    <th className="p-3 border border-[#1B4F72]">Color / Design</th>
                    <th className="p-3 border border-[#1B4F72] text-right">Qty</th>
                    <th className="p-3 border border-[#1B4F72] text-center">Unit</th>
                    <th className="p-3 border border-[#1B4F72] text-right">Total</th>
                    <th className="p-3 border border-[#1B4F72]">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-blue-50/50">
                    <td className="p-3 border border-slate-300 font-semibold">{purchaseForm.readyItemName || '—'}</td>
                    <td className="p-3 border border-slate-300 text-center">Standard</td>
                    <td className="p-3 border border-slate-300 text-center">Plain</td>
                    <td className="p-3 border border-slate-300 text-right font-mono">{purchaseForm.qty}</td>
                    <td className="p-3 border border-slate-300 text-center">{purchaseForm.unit}</td>
                    <td className="p-3 border border-slate-300 text-right font-bold font-mono">৳ {purchaseForm.totalPrice || '0'}</td>
                    <td className="p-3 border border-slate-300">{purchaseForm.remarks}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Total Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-lg border border-slate-300 shrink-0">
              <div className="flex gap-2.5">
                <button 
                  onClick={() => showToast('Ready to add a new item!')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold text-sm cursor-pointer"
                >
                  Add New
                </button>
                <button 
                  onClick={handleSavePurchase}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded font-bold text-sm cursor-pointer"
                >
                  Save
                </button>
                <button 
                  onClick={() => setActiveView('desktop')}
                  className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded font-bold text-sm cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-slate-700 mr-2">Grand Total:</span>
                <span className="text-xl font-black text-rose-700 font-mono">৳ {purchaseForm.grandTotal || '0'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PAGE 2: Sales Entry */}
      {/* ========================================================= */}
      {activeView === 'salesEntry' && (
        <div className="w-full flex-1 flex flex-col bg-[#EAF2F8] text-sm">
          <div className="bg-gradient-to-r from-[#1B4F72] to-[#2E86C1] text-white px-5 py-3 flex items-center justify-between font-bold shrink-0">
            <span className="text-base">Sales Entry - [{bengaliCompanyName}]</span>
            <button onClick={() => setActiveView('desktop')} className="px-3 py-1 bg-white/15 hover:bg-white/25 rounded text-white text-xs font-semibold cursor-pointer">Close</button>
          </div>

          <div className="p-5 sm:p-6 space-y-5 flex-1 flex flex-col overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-white p-5 rounded-lg border border-[#AED6F1] shadow-xs">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ID No</label>
                <input 
                  type="text" 
                  value={salesForm.idNo} 
                  onChange={e => setSalesForm({...salesForm, idNo: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Sale Type</label>
                <select 
                  value={salesForm.salesType} 
                  onChange={e => setSalesForm({...salesForm, salesType: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm"
                >
                  <option value="Cash">Cash</option>
                  <option value="Due">Due</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Customer / Party Name</label>
                <input 
                  type="text" 
                  value={salesForm.customerName} 
                  onChange={e => setSalesForm({...salesForm, customerName: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date</label>
                <input 
                  type="text" 
                  value={salesForm.date} 
                  onChange={e => setSalesForm({...salesForm, date: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Product Name</label>
                <input 
                  type="text" 
                  value={salesForm.itemName} 
                  onChange={e => setSalesForm({...salesForm, itemName: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quantity{salesForm.unit ? ` (Unit: ${salesForm.unit})` : ''}
                </label>
                <div className="flex gap-1.5">
                  <input 
                    type="text" 
                    value={salesForm.qty} 
                    onChange={e => setSalesForm({...salesForm, qty: e.target.value})}
                    className="w-full min-w-0 bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                  />
                  <select
                    aria-label="Unit"
                    value={salesForm.unit}
                    onChange={e => setSalesForm({...salesForm, unit: e.target.value})}
                    className="shrink-0 bg-white border border-slate-300 px-2 py-2 rounded text-xs font-semibold text-slate-700"
                  >
                    <option value="">Unit</option>
                    {UNIT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Rate{salesForm.unit ? ` (per ${salesForm.unit})` : ' (৳)'}
                </label>
                <input 
                  type="text" 
                  value={salesForm.rate} 
                  onChange={e => setSalesForm({...salesForm, rate: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Cash Received (৳)</label>
                <input 
                  type="text" 
                  value={salesForm.cashReceived} 
                  onChange={e => setSalesForm({...salesForm, cashReceived: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2 rounded text-sm font-bold font-mono text-emerald-700" 
                />
              </div>
            </div>

            {/* Items Grid */}
            <div className="bg-white border border-[#2980B9] rounded-lg overflow-x-auto flex-1 min-h-[260px]">
              <table className="w-full text-sm">
                <thead className="bg-[#2980B9] text-white text-xs">
                  <tr>
                    <th className="p-3 border border-[#1B4F72] text-left">Product Name</th>
                    <th className="p-3 border border-[#1B4F72]">Process</th>
                    <th className="p-3 border border-[#1B4F72]">Color / Design</th>
                    <th className="p-3 border border-[#1B4F72] text-right">Qty</th>
                    <th className="p-3 border border-[#1B4F72] text-center">Unit</th>
                    <th className="p-3 border border-[#1B4F72] text-right">Rate</th>
                    <th className="p-3 border border-[#1B4F72] text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-blue-50/50">
                    <td className="p-3 border border-slate-300 font-semibold">{salesForm.itemName || '—'}</td>
                    <td className="p-3 border border-slate-300 text-center">Standard</td>
                    <td className="p-3 border border-slate-300 text-center">-</td>
                    <td className="p-3 border border-slate-300 text-right font-mono">{salesForm.qty}</td>
                    <td className="p-3 border border-slate-300 text-center">{salesForm.unit}</td>
                    <td className="p-3 border border-slate-300 text-right font-mono">৳ {salesForm.rate || '0'}</td>
                    <td className="p-3 border border-slate-300 text-right font-bold font-mono text-emerald-800">৳ {salesForm.totalPrice || '0'}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-lg border border-slate-300 shrink-0">
              <div className="flex gap-2.5">
                <button 
                  onClick={() => showToast('New sales invoice ready')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold text-sm cursor-pointer"
                >
                  Add New
                </button>
                <button 
                  onClick={handleSaveSales}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded font-bold text-sm cursor-pointer"
                >
                  Save
                </button>
                <button 
                  onClick={() => setActiveView('desktop')}
                  className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded font-bold text-sm cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-slate-700 mr-2">Net Payable:</span>
                <span className="text-xl font-black text-emerald-700 font-mono">৳ {salesForm.netAmount || '0'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PAGE 3: Deposit Voucher Entry */}
      {/* ========================================================= */}
      {activeView === 'depositEntry' && (
        <div className="w-full flex-1 flex flex-col bg-[#EAF2F8] text-sm">
          <div className="bg-gradient-to-r from-[#1B4F72] to-[#2E86C1] text-white px-5 py-3 flex items-center justify-between font-bold shrink-0">
            <span className="text-base">Deposit Entry - [{bengaliCompanyName}]</span>
            <button onClick={() => setActiveView('desktop')} className="px-3 py-1 bg-white/15 hover:bg-white/25 rounded text-white text-xs font-semibold cursor-pointer">Close</button>
          </div>

          <div className="p-5 sm:p-8 flex-1 flex flex-col justify-between gap-6 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 bg-white p-6 rounded-lg border border-slate-300 shadow-xs">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Voucher No</label>
                <input 
                  type="text" 
                  value={depositForm.voucherNo} 
                  onChange={e => setDepositForm({...depositForm, voucherNo: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2.5 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date</label>
                <input 
                  type="text" 
                  value={depositForm.date} 
                  onChange={e => setDepositForm({...depositForm, date: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2.5 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Balance</label>
                <input 
                  type="text" 
                  value={depositForm.balance} 
                  readOnly
                  className="w-full bg-slate-100 border border-slate-300 px-3 py-2.5 rounded text-sm font-bold font-mono text-emerald-700" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Account Head</label>
                <input 
                  type="text" 
                  value={depositForm.accountHead} 
                  onChange={e => setDepositForm({...depositForm, accountHead: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2.5 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Sub-Head</label>
                <input 
                  type="text" 
                  value={depositForm.subHead} 
                  onChange={e => setDepositForm({...depositForm, subHead: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2.5 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Cash Amount</label>
                <input 
                  type="text" 
                  value={depositForm.cashAmount} 
                  onChange={e => setDepositForm({...depositForm, cashAmount: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2.5 rounded text-sm font-bold font-mono text-emerald-800" 
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea 
                  rows={4}
                  value={depositForm.description} 
                  onChange={e => setDepositForm({...depositForm, description: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2.5 rounded text-sm" 
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-between items-center gap-3 bg-white p-4 rounded-lg border border-slate-300 shrink-0">
              <div className="flex gap-2.5">
                <button onClick={handleSaveDeposit} className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded font-bold text-sm cursor-pointer">Save</button>
                <button onClick={() => setActiveView('desktop')} className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded font-bold text-sm cursor-pointer">Close</button>
              </div>
              <span className="text-lg font-black text-emerald-800 font-mono">Total Deposit: ৳ {depositForm.cashAmount || '0'}</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PAGE 4: Expense Voucher Entry */}
      {/* ========================================================= */}
      {activeView === 'expenseEntry' && (
        <div className="w-full flex-1 flex flex-col bg-[#EAF2F8] text-sm">
          <div className="bg-gradient-to-r from-[#1B4F72] to-[#2E86C1] text-white px-5 py-3 flex items-center justify-between font-bold shrink-0">
            <span className="text-base">Expense Entry - [{bengaliCompanyName}]</span>
            <button onClick={() => setActiveView('desktop')} className="px-3 py-1 bg-white/15 hover:bg-white/25 rounded text-white text-xs font-semibold cursor-pointer">Close</button>
          </div>

          <div className="p-5 sm:p-8 flex-1 flex flex-col justify-between gap-6 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 bg-white p-6 rounded-lg border border-slate-300 shadow-xs">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Voucher No</label>
                <input 
                  type="text" 
                  value={expenseForm.voucherNo} 
                  onChange={e => setExpenseForm({...expenseForm, voucherNo: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2.5 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date</label>
                <input 
                  type="text" 
                  value={expenseForm.date} 
                  onChange={e => setExpenseForm({...expenseForm, date: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2.5 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Balance</label>
                <input 
                  type="text" 
                  value={expenseForm.balance} 
                  readOnly
                  className="w-full bg-slate-100 border border-slate-300 px-3 py-2.5 rounded text-sm font-bold font-mono text-rose-700" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Account Head</label>
                <input 
                  type="text" 
                  value={expenseForm.accountHead} 
                  onChange={e => setExpenseForm({...expenseForm, accountHead: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2.5 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Sub-Head</label>
                <input 
                  type="text" 
                  value={expenseForm.subHead} 
                  onChange={e => setExpenseForm({...expenseForm, subHead: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2.5 rounded text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Cash Expense</label>
                <input 
                  type="text" 
                  value={expenseForm.cashAmount} 
                  onChange={e => setExpenseForm({...expenseForm, cashAmount: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2.5 rounded text-sm font-bold font-mono text-rose-800" 
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea 
                  rows={4}
                  value={expenseForm.description} 
                  onChange={e => setExpenseForm({...expenseForm, description: e.target.value})}
                  className="w-full bg-white border border-slate-300 px-3 py-2.5 rounded text-sm" 
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-between items-center gap-3 bg-white p-4 rounded-lg border border-slate-300 shrink-0">
              <div className="flex gap-2.5">
                <button onClick={handleSaveExpense} className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded font-bold text-sm cursor-pointer">Save</button>
                <button onClick={() => setActiveView('desktop')} className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded font-bold text-sm cursor-pointer">Close</button>
              </div>
              <span className="text-lg font-black text-rose-800 font-mono">Total Expense: ৳ {expenseForm.cashAmount || '0'}</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* REPORT 1: Cash Book */}
      {/* ========================================================= */}
      {activeView === 'cashBook' && (
        <div className="w-full flex-1 flex flex-col bg-white text-slate-900">
          {/* Top Bar */}
          <div className="bg-slate-800 text-white px-5 py-3 flex items-center justify-between font-bold text-sm shrink-0 print:hidden">
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              Cash Book - [{bengaliCompanyName}]
            </span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => window.print()}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded flex items-center gap-1.5 font-semibold text-xs cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>
              <button 
                onClick={() => setActiveView('desktop')}
                className="px-3.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>

          {/* Document Content */}
          <div className="p-6 sm:p-8 bg-[#FCFDFD] space-y-5 flex-1 flex flex-col overflow-y-auto">
            <div className="text-center space-y-1.5 shrink-0">
              <div className="inline-block bg-[#8A9A5B] text-white px-10 py-2.5 rounded text-3xl font-black shadow-sm tracking-wide">
                {bengaliCompanyName}
              </div>
              <div className="mt-2">
                <span className="inline-block bg-[#D5D8DC] text-slate-800 px-8 py-1.5 rounded-full text-base font-bold">
                  Cash Book
                </span>
              </div>
              <div className="text-sm text-slate-700 font-semibold pt-1">
                Date: {new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
              </div>
            </div>

            {/* Cash Book Table */}
            <div className="border border-slate-700 rounded overflow-x-auto flex-1 flex flex-col justify-between">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-[#EBF5FB] border-b border-slate-700 text-slate-900 font-bold text-xs">
                  <tr>
                    <th className="p-3 border-r border-slate-700 text-center w-36">Date / Voucher No</th>
                    <th className="p-3 border-r border-slate-700">Description / Sub-Head</th>
                    <th className="p-3 border-r border-slate-700 text-center w-28">Receipt No</th>
                    <th className="p-3 border-r border-slate-700 text-right w-36">Deposit</th>
                    <th className="p-3 border-r border-slate-700 text-right w-36">Expense</th>
                    <th className="p-3 text-right w-36">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-400 font-mono text-sm">
                  {cashBookEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-amber-50/40">
                      <td className="p-3 border-r border-slate-700 text-center font-sans">
                        {entry.voucherNo !== '-' && <span className="font-bold text-blue-900">{entry.voucherNo}<br /></span>}
                        {entry.date}
                      </td>
                      <td className="p-3 border-r border-slate-700 font-sans font-medium">
                        {entry.description}
                      </td>
                      <td className="p-3 border-r border-slate-700 text-center">
                        {entry.receiptNo}
                      </td>
                      <td className="p-3 border-r border-slate-700 text-right font-bold text-emerald-800">
                        {entry.deposit > 0 ? entry.deposit.toLocaleString('en-US') : '-'}
                      </td>
                      <td className="p-3 border-r border-slate-700 text-right font-bold text-rose-800">
                        {entry.expense > 0 ? entry.expense.toLocaleString('en-US') : '-'}
                      </td>
                      <td className="p-3 text-right font-bold text-slate-900">
                        {entry.balance.toLocaleString('en-US')}
                      </td>
                    </tr>
                  ))}
                  {cashBookEntries.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-16 text-center font-sans text-slate-500 text-sm">
                        No cash entries yet. New entries will appear here automatically.
                      </td>
                    </tr>
                  )}
                </tbody>
                {(() => {
                  const totalDeposit = cashBookEntries.reduce((sum, e) => sum + (Number(e.deposit) || 0), 0);
                  const totalExpense = cashBookEntries.reduce((sum, e) => sum + (Number(e.expense) || 0), 0);
                  const netBalance = totalDeposit - totalExpense;
                  return (
                    <tfoot className="border-t-2 border-slate-800 bg-[#EAEDED] font-bold text-sm">
                      <tr>
                        <td colSpan={3} className="p-3 border-r border-slate-700 text-right font-sans">Grand Total:</td>
                        <td className="p-3 border-r border-slate-700 text-right text-emerald-900 font-mono">
                          {totalDeposit.toLocaleString('en-US')}
                        </td>
                        <td className="p-3 border-r border-slate-700 text-right text-rose-900 font-mono">
                          {totalExpense.toLocaleString('en-US')}
                        </td>
                        <td className="p-3 text-right text-blue-950 font-black font-mono">
                          {netBalance.toLocaleString('en-US')}
                        </td>
                      </tr>
                    </tfoot>
                  );
                })()}
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* REPORT 2: Journal Book */}
      {/* ========================================================= */}
      {activeView === 'journalBook' && (
        <div className="w-full flex-1 flex flex-col bg-white text-slate-900">
          <div className="bg-slate-800 text-white px-5 py-3 flex items-center justify-between font-bold text-sm shrink-0 print:hidden">
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              Journal Book - [{bengaliCompanyName}]
            </span>
            <div className="flex items-center gap-2">
              <button onClick={() => window.print()} className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-semibold text-xs flex items-center gap-1.5 cursor-pointer">
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>
              <button onClick={() => setActiveView('desktop')} className="px-3.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs cursor-pointer">Close</button>
            </div>
          </div>

          <div className="p-6 sm:p-8 bg-[#FCFDFD] space-y-6 flex-1 flex flex-col overflow-y-auto">
            <div className="text-center space-y-1.5 shrink-0">
              <div className="inline-block bg-[#8A9A5B] text-white px-10 py-2.5 rounded text-3xl font-black">
                {bengaliCompanyName}
              </div>
              <div>
                <span className="inline-block border-2 border-slate-800 px-8 py-1.5 rounded text-base font-extrabold mt-1">
                  Journal Book
                </span>
              </div>
              <div className="text-sm text-slate-700 font-semibold pt-1">
                Date: {new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
              </div>
            </div>

            {(() => {
              const depositRows = cashBookEntries.filter((e) => (Number(e.deposit) || 0) > 0);
              const expenseRows = cashBookEntries.filter((e) => (Number(e.expense) || 0) > 0);
              const totalIncome = depositRows.reduce((sum, e) => sum + (Number(e.deposit) || 0), 0);
              const totalExpense = expenseRows.reduce((sum, e) => sum + (Number(e.expense) || 0), 0);
              const prevBalance = 0;
              const currentBalance = prevBalance + totalIncome - totalExpense;
              const grandTotal = Math.max(prevBalance + totalIncome, totalExpense + currentBalance);
              const fmt = (n: number) =>
                n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

              return (
                <div className="flex-1 flex flex-col justify-between gap-6">
                  {/* Dual Column Journal: Deposit (Left) vs Expense (Right) */}
                  <div className="border border-slate-800 grid grid-cols-1 md:grid-cols-2 text-sm flex-1 min-h-[280px]">
                    {/* Deposit (Left Side) */}
                    <div className="border-b md:border-b-0 md:border-r border-slate-800 flex flex-col">
                      <div className="bg-[#D2B4DE] p-2.5 font-bold text-center border-b border-slate-800">Deposit / Credit</div>
                      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          {depositRows.length === 0 ? (
                            <div className="text-slate-400 text-center py-10">No deposit entries yet</div>
                          ) : (
                            depositRows.map((row) => (
                              <div key={row.id} className="flex justify-between gap-2 text-slate-700">
                                <span className="truncate">{row.description || row.subHead || 'Deposit'}</span>
                                <span className="font-mono font-bold shrink-0">{fmt(Number(row.deposit) || 0)}</span>
                              </div>
                            ))
                          )}
                        </div>
                        <div className="space-y-2 pt-3">
                          <div className="border-t border-slate-300 pt-2 flex justify-between font-bold text-emerald-800">
                            <span>Total Income</span>
                            <span className="font-mono">{fmt(totalIncome)}</span>
                          </div>
                          <div className="flex justify-between font-bold text-slate-700">
                            <span>Previous Balance</span>
                            <span className="font-mono">{fmt(prevBalance)}</span>
                          </div>
                          <div className="border-t-2 border-double border-slate-800 pt-2 flex justify-between font-black text-slate-900">
                            <span>Total</span>
                            <span className="font-mono">{fmt(grandTotal)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Expense (Right Side) */}
                    <div className="flex flex-col">
                      <div className="bg-[#D2B4DE] p-2.5 font-bold text-center border-b border-slate-800">Expense / Debit</div>
                      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          {expenseRows.length === 0 ? (
                            <div className="text-slate-400 text-center py-10">No expense entries yet</div>
                          ) : (
                            expenseRows.map((row) => (
                              <div key={row.id} className="flex justify-between gap-2 text-slate-700">
                                <span className="truncate">{row.description || row.subHead || 'Expense'}</span>
                                <span className="font-mono font-bold shrink-0">{fmt(Number(row.expense) || 0)}</span>
                              </div>
                            ))
                          )}
                        </div>
                        <div className="space-y-2 pt-3">
                          <div className="border-t border-slate-300 pt-2 flex justify-between font-bold text-rose-800">
                            <span>Total Expense</span>
                            <span className="font-mono">{fmt(totalExpense)}</span>
                          </div>
                          <div className="flex justify-between font-bold text-slate-700">
                            <span>Current Balance</span>
                            <span className="font-mono">{fmt(currentBalance)}</span>
                          </div>
                          <div className="border-t-2 border-double border-slate-800 pt-2 flex justify-between font-black text-slate-900">
                            <span>Total</span>
                            <span className="font-mono">{fmt(grandTotal)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Trial Balance Summary */}
                  <div className="border border-slate-800 text-sm shrink-0">
                    <div className="bg-[#7FB3D5] text-white p-2 text-center font-bold">Trial Balance Summary</div>
                    <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <div className="flex justify-between"><span>Previous Deposit:</span><span className="font-mono">{fmt(0)}</span></div>
                        <div className="flex justify-between"><span>Today&apos;s Deposit:</span><span className="font-mono">{fmt(totalIncome)}</span></div>
                        <div className="flex justify-between border-t border-slate-400 pt-2 font-bold"><span>Total Deposit:</span><span className="font-mono">{fmt(totalIncome)}</span></div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between"><span>Previous Advance:</span><span className="font-mono">{fmt(0)}</span></div>
                        <div className="flex justify-between"><span>Today&apos;s Advance:</span><span className="font-mono">{fmt(totalExpense)}</span></div>
                        <div className="flex justify-between border-t border-slate-400 pt-2 font-bold"><span>Total Advance:</span><span className="font-mono">{fmt(totalExpense)}</span></div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* REPORT 3: Ledger Book */}
      {/* ========================================================= */}
      {activeView === 'ledgerBook' && (
        <div className="w-full flex-1 flex flex-col bg-white text-slate-900">
          <div className="bg-slate-800 text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2 font-bold text-sm shrink-0 print:hidden">
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>
                Ledger Book (Due & Invoice Accounts) - [
                {selectedLedgerParty === 'All Ledgers (Invoices & Transactions)'
                  ? 'All Accounts'
                  : selectedLedgerParty}
                ]
              </span>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedLedgerParty}
                onChange={(e) => setSelectedLedgerParty(e.target.value)}
                className="bg-slate-700 border border-slate-500 text-white rounded px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                {ledgerPartyOptions.map((party) => (
                  <option key={party} value={party}>
                    {party}
                  </option>
                ))}
              </select>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={ledgerSearch}
                  onChange={(e) => setLedgerSearch(e.target.value)}
                  placeholder="Search memo, voucher, or item..."
                  className="pl-8 pr-2.5 py-1.5 bg-slate-700 border border-slate-500 rounded text-xs text-white placeholder-slate-300 focus:outline-none focus:border-amber-400 w-56"
                />
              </div>
              <button
                onClick={() => window.print()}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>
              <button
                onClick={() => setActiveView('desktop')}
                className="px-3.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8 bg-white space-y-4 overflow-auto flex-1 flex flex-col">
            <div className="text-center space-y-1.5 shrink-0">
              <div className="inline-block bg-[#8A9A5B] text-white px-10 py-2 rounded text-3xl font-black shadow-xs">
                {bengaliCompanyName}
              </div>
              <div className="text-base font-bold text-slate-800">Ledger Book • Due Accounts & Sales Invoices</div>
              <div className="text-sm text-slate-600">
                As of {new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </div>

            <div className="bg-slate-100 p-3 rounded text-sm flex flex-wrap justify-between gap-2 font-semibold border border-slate-300 shrink-0">
              <div>
                Party Name:{' '}
                <span className="font-bold text-blue-900">
                  {selectedLedgerParty === 'All Ledgers (Invoices & Transactions)'
                    ? 'All Saved Invoices & Accounts'
                    : selectedLedgerParty}
                </span>
              </div>
              <div>
                Address:{' '}
                <span className="text-slate-700">
                  {filteredLedgerRows[0]?.partyAddress || '—'}
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-x-auto border border-slate-700 rounded">
              <table className="w-full text-sm border-collapse">
                <thead className="bg-[#EBF5FB] font-bold text-xs sticky top-0">
                  <tr>
                    <th className="p-2.5 border border-slate-700 text-center">Date</th>
                    <th className="p-2.5 border border-slate-700 text-center">Voucher</th>
                    <th className="p-2.5 border border-slate-700 text-center">Memo</th>
                    <th className="p-2.5 border border-slate-700 text-left">Item / Description</th>
                    <th className="p-2.5 border border-slate-700 text-right">Qty</th>
                    <th className="p-2.5 border border-slate-700 text-right">Rate</th>
                    <th className="p-2.5 border border-slate-700 text-right">Amount</th>
                    <th className="p-2.5 border border-slate-700 text-right">Deposit</th>
                    <th className="p-2.5 border border-slate-700 text-right">Expense</th>
                    <th className="p-2.5 border border-slate-700 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-400 font-mono text-xs">
                  {filteredLedgerRows.map((l) => (
                    <tr key={l.id} className="hover:bg-amber-50/80 transition-colors">
                      <td className="p-2.5 border border-slate-700 text-center font-sans whitespace-nowrap">{l.date}</td>
                      <td className="p-2.5 border border-slate-700 text-center font-sans font-bold whitespace-nowrap">{l.voucherNo}</td>
                      <td className="p-2.5 border border-slate-700 text-center whitespace-nowrap">{l.memoNo}</td>
                      <td className="p-2.5 border border-slate-700 font-sans font-medium">
                        {l.itemName || l.description}
                        {l.partyName && l.partyName !== 'General Ledger' && (
                          <span className="ml-1.5 text-[11px] text-blue-700 font-semibold">
                            ({l.partyName})
                          </span>
                        )}
                      </td>
                      <td className="p-2.5 border border-slate-700 text-right">
                        {l.quantity > 0 ? l.quantity.toLocaleString('en-US') : ''}
                      </td>
                      <td className="p-2.5 border border-slate-700 text-right">
                        {l.rate > 0 ? l.rate.toLocaleString('en-US') : ''}
                      </td>
                      <td className="p-2.5 border border-slate-700 text-right">
                        {l.totalPrice > 0 ? l.totalPrice.toLocaleString('en-US') : ''}
                      </td>
                      <td className="p-2.5 border border-slate-700 text-right text-emerald-800 font-bold">
                        {l.deposit > 0 ? l.deposit.toLocaleString('en-US') : ''}
                      </td>
                      <td className="p-2.5 border border-slate-700 text-right text-rose-800 font-bold">
                        {l.expense > 0 ? l.expense.toLocaleString('en-US') : ''}
                      </td>
                      <td className="p-2.5 border border-slate-700 text-right font-black text-slate-900">
                        {l.balance.toLocaleString('en-US')}
                      </td>
                    </tr>
                  ))}
                  {filteredLedgerRows.length === 0 && (
                    <tr>
                      <td colSpan={10} className="p-16 text-center font-sans text-slate-500 text-sm">
                        No ledger entries found matching your filter.
                      </td>
                    </tr>
                  )}
                </tbody>
                {filteredLedgerRows.length > 0 && (
                  <tfoot className="bg-[#EAEDED] border-t-2 border-slate-800 font-bold text-sm">
                    <tr>
                      <td colSpan={4} className="p-3 border border-slate-700 text-right font-sans">
                        Grand Total:
                      </td>
                      <td className="p-3 border border-slate-700 text-right font-mono">
                        {ledgerTotals.qty > 0 ? ledgerTotals.qty.toLocaleString('en-US') : '-'}
                      </td>
                      <td className="p-3 border border-slate-700 text-right font-mono">-</td>
                      <td className="p-3 border border-slate-700 text-right font-mono text-slate-900">
                        {ledgerTotals.totalPrice.toLocaleString('en-US')}
                      </td>
                      <td className="p-3 border border-slate-700 text-right font-mono text-emerald-900">
                        {ledgerTotals.deposit.toLocaleString('en-US')}
                      </td>
                      <td className="p-3 border border-slate-700 text-right font-mono text-rose-900">
                        {ledgerTotals.expense.toLocaleString('en-US')}
                      </td>
                      <td className="p-3 border border-slate-700 text-right font-mono font-black text-blue-950">
                        {ledgerTotals.closingBalance.toLocaleString('en-US')}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* REPORT 4: Stock & Valuation Report */}
      {/* ========================================================= */}
      {activeView === 'stockReport' && (
        <div className="w-full flex-1 flex flex-col bg-white text-slate-900">
          <div className="bg-slate-800 text-white px-5 py-3 flex items-center justify-between font-bold text-sm shrink-0 print:hidden">
            <span className="flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-400" />
              Stock & Valuation Report - [{bengaliCompanyName}]
            </span>
            <div className="flex items-center gap-2">
              <button onClick={() => window.print()} className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-semibold text-xs flex items-center gap-1.5 cursor-pointer">
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>
              <button onClick={() => setActiveView('desktop')} className="px-3.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs cursor-pointer">Close</button>
            </div>
          </div>

          <div className="p-6 sm:p-8 bg-white space-y-5 overflow-y-auto flex-1 flex flex-col">
            <div className="text-center space-y-1.5 shrink-0">
              <div className="text-3xl font-black text-slate-900">{bengaliCompanyName}</div>
              <div className="text-base font-extrabold text-blue-900">Stock & Valuation Report</div>
              <div className="text-sm text-slate-600">
                Date: {new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </div>

            <div className="border border-slate-700 rounded overflow-x-auto flex-1 flex flex-col justify-between">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-[#EBF5FB] border-b border-slate-700 font-bold text-xs">
                  <tr>
                    <th className="p-3 border border-slate-700">Item Name</th>
                    <th className="p-3 border border-slate-700 text-right">Stock In</th>
                    <th className="p-3 border border-slate-700 text-right">Sold</th>
                    <th className="p-3 border border-slate-700 text-right">Current Stock</th>
                    <th className="p-3 border border-slate-700 text-right">Purchase Value</th>
                    <th className="p-3 border border-slate-700 text-right">Sales Value</th>
                    <th className="p-3 border border-slate-700 text-right bg-amber-50">Stock Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-400 font-mono text-sm">
                  {stockList.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="p-3 border border-slate-700 font-sans font-medium">{item.name}</td>
                      <td className="p-3 border border-slate-700 text-right">{item.inQty.toLocaleString('en-US')}</td>
                      <td className="p-3 border border-slate-700 text-right">{item.outQty.toLocaleString('en-US')}</td>
                      <td className="p-3 border border-slate-700 text-right font-bold text-blue-900">{item.currentStock.toLocaleString('en-US')}</td>
                      <td className="p-3 border border-slate-700 text-right">{item.inValue.toLocaleString('en-US')}</td>
                      <td className="p-3 border border-slate-700 text-right">{item.outValue.toLocaleString('en-US')}</td>
                      <td className="p-3 border border-slate-700 text-right font-bold text-emerald-900 bg-amber-50/50">{item.stockValue.toLocaleString('en-US')}</td>
                    </tr>
                  ))}
                  {stockList.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-16 text-center font-sans text-slate-500 text-sm">
                        No stock items added yet. Stock and valuation will appear once products are added.
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot className="border-t-2 border-slate-800 bg-[#EAEDED] font-bold text-sm">
                  <tr>
                    <td className="p-3 border border-slate-700 font-sans">Total Stock Value:</td>
                    <td colSpan={5} className="border border-slate-700"></td>
                    <td className="p-3 border border-slate-700 text-right font-mono font-black text-rose-800 text-base">
                      ৳ {stockList.reduce((sum, item) => sum + (Number(item.stockValue) || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* REPORT 5: Sales Statement */}
      {/* ========================================================= */}
      {activeView === 'salesReport' && (
        <div className="w-full flex-1 flex flex-col bg-white text-slate-900">
          <div className="bg-slate-800 text-white px-5 py-3 flex items-center justify-between font-bold text-sm shrink-0 print:hidden">
            <span>Sales Statement - [{bengaliCompanyName}]</span>
            <div className="flex items-center gap-2">
              <button onClick={() => window.print()} className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-semibold text-xs flex items-center gap-1.5 cursor-pointer">
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>
              <button onClick={() => setActiveView('desktop')} className="px-3.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs cursor-pointer">Close</button>
            </div>
          </div>

          <div className="p-6 sm:p-8 bg-white space-y-5 overflow-y-auto flex-1 flex flex-col">
            <div className="text-center space-y-1.5 shrink-0">
              <div className="inline-block bg-[#8A9A5B] text-white px-10 py-2 rounded text-3xl font-black">
                {bengaliCompanyName}
              </div>
              <div className="text-base font-extrabold text-slate-900">Sales Statement</div>
              <div className="text-sm text-slate-600">
                As of {new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </div>

            <div className="border border-slate-700 rounded overflow-x-auto flex-1">
              <table className="w-full text-sm text-left border-collapse min-w-[800px]">
                <thead className="bg-[#EBF5FB] border-b border-slate-700 font-bold text-xs">
                  <tr>
                    <th className="p-3 border border-slate-700">Date</th>
                    <th className="p-3 border border-slate-700">Challan No</th>
                    <th className="p-3 border border-slate-700">ID</th>
                    <th className="p-3 border border-slate-700">Party / Item Name</th>
                    <th className="p-3 border border-slate-700 text-right">Qty</th>
                    <th className="p-3 border border-slate-700 text-right">Rate</th>
                    <th className="p-3 border border-slate-700 text-right">Cash Received</th>
                    <th className="p-3 border border-slate-700 text-right">Total Price</th>
                    <th className="p-3 border border-slate-700 text-right">Gross Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-400 font-mono text-sm">
                  {TERIZ_SALES_REGISTER.map(sr => (
                    <tr key={sr.id} className="hover:bg-slate-50">
                      <td className="p-3 border border-slate-700 font-sans">{sr.date}</td>
                      <td className="p-3 border border-slate-700 text-center font-sans font-semibold">{sr.challanNo}</td>
                      <td className="p-3 border border-slate-700 text-center">{sr.itemCode}</td>
                      <td className="p-3 border border-slate-700 font-sans font-medium">{sr.partyOrItemName}</td>
                      <td className="p-3 border border-slate-700 text-right">{sr.quantity > 0 ? sr.quantity : ''}</td>
                      <td className="p-3 border border-slate-700 text-right">{sr.unitPrice > 0 ? sr.unitPrice : ''}</td>
                      <td className="p-3 border border-slate-700 text-right font-bold text-emerald-800">{sr.cashReceived > 0 ? sr.cashReceived.toLocaleString('en-US') : ''}</td>
                      <td className="p-3 border border-slate-700 text-right font-bold">{sr.totalPrice > 0 ? sr.totalPrice.toLocaleString('en-US') : ''}</td>
                      <td className="p-3 border border-slate-700 text-right text-rose-800 font-bold">{sr.grossProfit > 0 ? sr.grossProfit : ''}</td>
                    </tr>
                  ))}
                  {TERIZ_SALES_REGISTER.length === 0 && (
                    <tr>
                      <td colSpan={9} className="p-16 text-center font-sans text-slate-500 text-sm">
                        No sales statement records yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PAGE 6: Register Books (Date & Region Filter) */}
      {/* ========================================================= */}
      {activeView === 'registerDialog' && (
        <div className="w-full flex-1 flex flex-col bg-[#EAF2F8] text-sm">
          <div className="bg-[#1F618D] text-white px-5 py-3 flex items-center justify-between font-bold shrink-0">
            <span className="text-base">Register Books - [Date & Region Filter]</span>
            <button onClick={() => setActiveView('desktop')} className="px-3 py-1 bg-white/15 hover:bg-white/25 rounded text-white text-xs font-semibold cursor-pointer">Close</button>
          </div>

          <div className="p-5 sm:p-8 space-y-5 flex-1 flex flex-col overflow-y-auto">
            {/* Date Filters */}
            <div className="bg-white p-4 rounded-lg border border-slate-300 flex flex-wrap items-center gap-3 shadow-xs shrink-0">
              <span className="font-bold text-slate-700">Voucher Date:</span>
              <input 
                type="text" 
                value={registerDateFrom} 
                onChange={e => setRegisterDateFrom(e.target.value)}
                className="border border-slate-300 px-3 py-1.5 rounded w-36 text-center font-mono text-sm" 
              />
              <span className="font-semibold text-slate-600">To</span>
              <input 
                type="text" 
                value={registerDateTo} 
                onChange={e => setRegisterDateTo(e.target.value)}
                className="border border-slate-300 px-3 py-1.5 rounded w-36 text-center font-mono text-sm" 
              />
            </div>

            {/* Report Links & Region Checklist */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 flex-1 min-h-[320px]">
              {/* Left: Report Buttons */}
              <div className="bg-white p-5 rounded-lg border border-slate-300 space-y-2.5 flex flex-col justify-center shadow-xs">
                <div className="font-bold text-slate-800 text-sm mb-1">Open Register Report</div>
                <button onClick={() => setActiveView('cashBook')} className="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-lg border border-blue-200 font-semibold transition-colors cursor-pointer">
                  Cash Book
                </button>
                <button onClick={() => setActiveView('journalBook')} className="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-lg border border-blue-200 font-semibold transition-colors cursor-pointer">
                  Journal Book
                </button>
                <button onClick={() => setActiveView('ledgerBook')} className="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-lg border border-blue-200 font-semibold transition-colors cursor-pointer">
                  Ledger Book
                </button>
                <button onClick={() => setActiveView('stockReport')} className="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-lg border border-blue-200 font-semibold transition-colors cursor-pointer">
                  Stock & Valuation Report
                </button>
                <button onClick={() => setActiveView('salesReport')} className="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-lg border border-blue-200 font-semibold transition-colors cursor-pointer">
                  Purchase & Sales Register
                </button>
              </div>

              {/* Right: Custom Regions Checklist */}
              <div className="bg-white p-5 rounded-lg border border-slate-300 flex flex-col gap-3 shadow-xs">
                <div className="font-bold text-slate-800 border-b border-slate-200 pb-2 text-sm flex justify-between items-center">
                  <span>Customer Regions</span>
                  {customRegions.length > 0 && (
                    <span className="text-xs text-blue-600 cursor-pointer hover:underline" onClick={() => setSelectedRegions(selectedRegions.length === customRegions.length ? [] : customRegions)}>
                      {selectedRegions.length === customRegions.length ? 'Clear All' : 'Select All'}
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newRegionName}
                    onChange={(e) => setNewRegionName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddRegion()}
                    placeholder="Add new region or zone..."
                    className="flex-1 border border-slate-300 px-3 py-1.5 rounded text-sm"
                  />
                  <button
                    onClick={handleAddRegion}
                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded font-semibold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                <div className="overflow-y-auto flex-1 max-h-80 space-y-1.5 pr-1 custom-scrollbar">
                  {customRegions.length === 0 ? (
                    <div className="text-center text-slate-400 py-12 text-sm">
                      No regions added yet. Add your own zones above.
                    </div>
                  ) : (
                    customRegions.map(reg => {
                      const isChecked = selectedRegions.includes(reg);
                      return (
                        <div 
                          key={reg} 
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 hover:bg-blue-50 rounded text-sm"
                        >
                          <div onClick={() => toggleRegion(reg)} className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                            {isChecked ? (
                              <CheckSquare className="w-4 h-4 text-blue-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className={`truncate ${isChecked ? 'font-semibold text-slate-900' : 'text-slate-600'}`}>{reg}</span>
                          </div>
                          <button
                            onClick={() => handleDeleteRegion(reg)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                            title="Delete region"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1 shrink-0">
              <button 
                onClick={() => setActiveView('desktop')}
                className="px-5 py-2 bg-slate-600 text-white rounded font-bold text-sm hover:bg-slate-500 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
