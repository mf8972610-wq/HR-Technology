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
  Square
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
import { getDefaultUnit } from '../../lib/unitConfig';

export type TerizActiveView = 
  | 'desktop'
  | 'purchaseEntry' // মালামাল ক্রয়
  | 'salesEntry'    // মালামাল বিক্রয়
  | 'depositEntry'  // বিভিন্ন জমা সমূহ এন্ট্রি
  | 'expenseEntry'  // বিভিন্ন খরচ সমূহ এন্ট্রি
  | 'cashBook'      // ক্যাশ বহি
  | 'journalBook'   // জাবেদা বহি
  | 'ledgerBook'    // খতিয়ান বহি
  | 'stockReport'   // মজুদ মালের স্টক ও মূল্য
  | 'salesReport'   // বিক্রয় বিবরণী
  | 'registerDialog'; // রেজিস্টার বহি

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
  const [selectedLedgerParty, setSelectedLedgerParty] = useState<string>('সকল খতিয়ান (ইনভয়েস ও লেনদেন)');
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
          const partyAddress = inv.customerAddress || 'ঢাকা';
          const dateLabel = inv.date || '';
          const items: any[] = Array.isArray(inv.items) && inv.items.length > 0
            ? inv.items
            : [{ description: 'বিক্রয় ইনভয়েস', quantity: 1, unitPrice: Number(inv.netTotal || 0), total: Number(inv.netTotal || 0) }];

          items.forEach((it, itemIdx) => {
            const lineTotal = Number(it.total ?? Number(it.quantity || 0) * Number(it.unitPrice || 0));
            const paidShare = itemIdx === 0 ? Number(inv.paidTotal || 0) : 0;
            runningBalance = runningBalance + lineTotal - paidShare;
            dynamicEntries.push({
              id: `inv-hist-${inv.id || idx}-${itemIdx}`,
              date: dateLabel,
              voucherNo: Number(inv.dueAmount || 0) > 0 ? `বাকী ${idx + 1}` : `নগদ ${idx + 1}`,
              memoNo: memo,
              challanNo: memo,
              itemName: it.description || 'মালামাল বিক্রয়',
              quantity: Number(it.quantity || 0),
              rate: Number(it.unitPrice || 0),
              totalPrice: lineTotal,
              head: 'মালামাল বিক্রয়',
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
          const partyAddress = sale.customerAddress || 'ঢাকা';
          const items: any[] = Array.isArray(sale.items) && sale.items.length > 0
            ? sale.items
            : [{ description: 'বিক্রয় চালান', quantity: 1, unitPrice: Number(sale.totalAmount || 0) }];

          items.forEach((it, itemIdx) => {
            const lineTotal = Number(it.quantity || 0) * Number(it.unitPrice || 0) || Number(sale.totalAmount || 0);
            const paidShare = sale.status === 'Paid' && itemIdx === 0 ? lineTotal : 0;
            runningBalance = runningBalance + lineTotal - paidShare;
            dynamicEntries.push({
              id: `inv-sale-${sale.id || idx}-${itemIdx}`,
              date: sale.date || '',
              voucherNo: sale.status === 'Paid' ? `নগদ` : `বাকী`,
              memoNo: memo,
              challanNo: memo,
              itemName: it.description || 'মালামাল বিক্রয়',
              quantity: Number(it.quantity || 0),
              rate: Number(it.unitPrice || 0),
              totalPrice: lineTotal,
              head: 'মালামাল বিক্রয়',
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
        console.error('Error syncing invoices to Khotiyan', err);
      }
    };

    syncSavedInvoicesToKhotiyan();
    window.addEventListener('storage', syncSavedInvoicesToKhotiyan);
    return () => window.removeEventListener('storage', syncSavedInvoicesToKhotiyan);
  }, [activeView]);

  const allLedgerRows = useMemo(() => {
    const baseRows = TERIZ_LEDGER_ENTRIES.map((entry) => ({
      ...entry,
      partyName: 'সোনালী বস্ত্র বিতান',
      partyAddress: 'খুলনা, খুলনা',
    }));
    return [...baseRows, ...savedInvoiceRows];
  }, [savedInvoiceRows]);

  const ledgerPartyOptions = useMemo(() => {
    const unique = new Set<string>(['সকল খতিয়ান (সোনালী বস্ত্র বিতান ও ইনভয়েস)', 'সোনালী বস্ত্র বিতান']);
    savedInvoiceRows.forEach((r) => {
      if (r.partyName) unique.add(r.partyName);
    });
    return Array.from(unique);
  }, [savedInvoiceRows]);

  const filteredLedgerRows = useMemo(() => {
    const q = ledgerSearch.trim().toLowerCase();
    return allLedgerRows.filter((row) => {
      const partyMatch =
        selectedLedgerParty === 'সকল খতিয়ান (সোনালী বস্ত্র বিতান ও ইনভয়েস)' ||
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

  // Forms State - Purchase Entry (মালামাল ক্রয়)
  const [purchaseForm, setPurchaseForm] = useState({
    idNo: '',
    voucherType: 'নগদ',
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

  // Forms State - Sales Entry (মালামাল বিক্রয়)
  const [salesForm, setSalesForm] = useState({
    idNo: 'বিক্রয়-',
    salesType: 'নগদ',
    customerType: 'ক্রেতা',
    customerName: '',
    date: new Date().toLocaleDateString('en-GB'),
    unit: getDefaultUnit(),
    itemName: '',
    qty: '',
    rate: '',
    totalPrice: '',
    netAmount: '',
    cashReceived: '',
    dueDiscount: '০',
    cashDiscount: '০',
    remarks: '',
  });

  // Forms State - Deposit Entry (বিভিন্ন জমা সমূহ এন্ট্রি)
  const [depositForm, setDepositForm] = useState({
    voucherNo: '',
    date: new Date().toLocaleDateString('en-GB'),
    accountHead: 'মালামাল বিক্রয়',
    subHead: '',
    address: '',
    balance: '০',
    memoNo: '',
    bearer: 'নগদ',
    description: '',
    cashAmount: '',
  });

  // Forms State - Expense Entry (বিভিন্ন খরচ সমূহ এন্ট্রি)
  const [expenseForm, setExpenseForm] = useState({
    voucherNo: '',
    date: new Date().toLocaleDateString('en-GB'),
    accountHead: '',
    subHead: '',
    address: '',
    balance: '০',
    memoNo: '',
    bearer: 'নগদ',
    description: '',
    cashAmount: '',
  });

  // Register Dialog (Image 8)
  const [registerDateFrom, setRegisterDateFrom] = useState('14/04/2025');
  const [registerDateTo, setRegisterDateTo] = useState('22/12/2025');
  const [selectedRegions, setSelectedRegions] = useState<string[]>(['মেঘনা:অঞ্চল-২৮', 'শেখেরচর:অঞ্চল-০৩']);

  const toggleRegion = (region: string) => {
    setSelectedRegions(prev => 
      prev.includes(region) ? prev.filter(r => r !== region) : [...prev, region]
    );
  };

  const handleSavePurchase = () => {
    showToast('মালামাল ক্রয় এন্ট্রি সফলভাবে সংরক্ষণ করা হয়েছে!');
    setActiveView('desktop');
  };

  const handleSaveSales = () => {
    try {
      const existingRaw = localStorage.getItem('astgd_sales');
      const existingList: any[] = existingRaw ? JSON.parse(existingRaw) : [];
      const qtyNum = Number(String(salesForm.qty).replace(/[^\d.]/g, '')) || 1;
      const rateNum = Number(String(salesForm.rate).replace(/[^\d.]/g, '')) || 0;
      const totalNum = Number(String(salesForm.netAmount || salesForm.totalPrice).replace(/[^\d.]/g, '')) || qtyNum * rateNum;
      const memo = salesForm.idNo && salesForm.idNo !== 'বিক্রয়-' ? salesForm.idNo : `SLS-${Date.now().toString().slice(-6)}`;
      const newSale = {
        id: `teriz-sale-${Date.now()}`,
        databaseName: companyName,
        invoiceNo: memo,
        date: new Date().toISOString().split('T')[0],
        customerName: salesForm.customerName || 'Walk In Customer',
        totalAmount: totalNum,
        status: salesForm.salesType === 'নগদ' ? 'Paid' : 'Unpaid',
        items: [
          {
            description: salesForm.itemName || 'মালামাল বিক্রয়',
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
    showToast('মালামাল বিক্রয় এন্ট্রি সফলভাবে সংরক্ষণ করা হয়েছে!');
    setActiveView('desktop');
  };

  const handleSaveDeposit = () => {
    showToast('জমা ভাউচার সফলভাবে সংরক্ষণ করা হয়েছে!');
    setActiveView('desktop');
  };

  const handleSaveExpense = () => {
    showToast('খরচ ভাউচার সফলভাবে সংরক্ষণ করা হয়েছে!');
    setActiveView('desktop');
  };

  return (
    <div className="flex flex-col flex-1 w-full h-full min-h-[760px] bg-[#4A90E2] text-slate-900 font-sans select-none overflow-hidden relative">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="absolute top-14 right-6 z-50 bg-emerald-700 text-white px-4 py-2.5 rounded-md shadow-xl flex items-center gap-2 text-xs border border-emerald-500 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 text-emerald-200" />
          <span className="font-semibold">{toastMsg}</span>
        </div>
      )}

      {/* Body Wrapper for Main Desktop & Internal Modals */}
      <div className="flex-1 relative flex flex-col overflow-hidden" onClick={() => activeMenuDropdown && setActiveMenuDropdown(null)}>
      {/* Main Desktop Container matching Image 4 */}
      <div className="flex-1 relative overflow-auto p-4 flex flex-col items-center justify-between">
        {/* Company Title Banner on Desktop */}
        <div className="w-full flex items-center justify-between z-10 px-4">
          <div>
            <div className="text-sm font-semibold text-white drop-shadow">
              সোমবার, ৮ পৌষ, ১৪৩২ বঙ্গাব্দ।
            </div>
            <div className="text-xs text-blue-100 font-medium">
              শীতকাল
            </div>
            <h1 className="text-3xl font-extrabold text-[#D90429] mt-2 drop-shadow-md tracking-tight">
              {bengaliCompanyName}
            </h1>
          </div>

          {/* 4 Interactive Dropdown Command Menus (from Image 4) */}
          <div className="flex items-start gap-1 text-xs">
            {/* 1. মালামাল ক্রয়-বিক্রয় এন্ট্রি */}
            <div className="bg-[#FFE5B4] border border-[#E0A96D] rounded-t-sm shadow-md overflow-hidden w-40">
              <div className="bg-[#D9534F] text-white px-2 py-1 font-bold text-center text-[11px]">
                মালামাল ক্রয়-বিক্রয় এন্ট্রি
              </div>
              <div className="bg-[#FFF8E7] divide-y divide-[#E0A96D]/40 text-slate-800 text-[11px]">
                <button
                  onClick={() => setActiveView('purchaseEntry')}
                  className="w-full text-center py-1.5 hover:bg-[#D9534F] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  মালামাল ক্রয়
                </button>
                <button
                  onClick={() => setActiveView('salesEntry')}
                  className="w-full text-center py-1.5 hover:bg-[#D9534F] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  মালামাল বিক্রয়
                </button>
              </div>
            </div>

            {/* 2. একাউন্টস ভাউচার এন্ট্রি */}
            <div className="bg-[#FFE5B4] border border-[#E0A96D] rounded-t-sm shadow-md overflow-hidden w-44">
              <div className="bg-[#1F618D] text-white px-2 py-1 font-bold text-center text-[11px]">
                একাউন্টস ভাউচার এন্ট্রি
              </div>
              <div className="bg-[#FFF8E7] divide-y divide-[#E0A96D]/40 text-slate-800 text-[11px]">
                <button
                  onClick={() => setActiveView('depositEntry')}
                  className="w-full text-center py-1.5 hover:bg-[#1F618D] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  বিভিন্ন জমা সমূহ এন্ট্রি
                </button>
                <button
                  onClick={() => setActiveView('expenseEntry')}
                  className="w-full text-center py-1.5 hover:bg-[#1F618D] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  বিভিন্ন খরচ সমূহ এন্ট্রি
                </button>
              </div>
            </div>

            {/* 3. মালামাল রিপোর্ট */}
            <div className="bg-[#FFE5B4] border border-[#E0A96D] rounded-t-sm shadow-md overflow-hidden w-40">
              <div className="bg-[#2E7D32] text-white px-2 py-1 font-bold text-center text-[11px]">
                মালামাল রিপোর্ট
              </div>
              <div className="bg-[#FFF8E7] divide-y divide-[#E0A96D]/40 text-slate-800 text-[11px]">
                <button
                  onClick={() => setActiveView('stockReport')}
                  className="w-full text-center py-1.5 hover:bg-[#2E7D32] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  স্টক লেজার (মজুদ মাল)
                </button>
                <button
                  onClick={() => setActiveView('salesReport')}
                  className="w-full text-center py-1.5 hover:bg-[#2E7D32] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  ক্রয়-বিক্রয় রেজিস্টার
                </button>
              </div>
            </div>

            {/* 4. একাউন্টস রিপোর্ট */}
            <div className="bg-[#FFE5B4] border border-[#E0A96D] rounded-t-sm shadow-md overflow-hidden w-44">
              <div className="bg-[#6C3483] text-white px-2 py-1 font-bold text-center text-[11px]">
                একাউন্টস রিপোর্ট
              </div>
              <div className="bg-[#FFF8E7] divide-y divide-[#E0A96D]/40 text-slate-800 text-[11px]">
                <button
                  onClick={() => setActiveView('cashBook')}
                  className="w-full text-center py-1.5 hover:bg-[#6C3483] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  ক্যাশ বহি (Cash Book)
                </button>
                <button
                  onClick={() => setActiveView('journalBook')}
                  className="w-full text-center py-1.5 hover:bg-[#6C3483] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  জাবেদা বহি (Journal Book)
                </button>
                <button
                  onClick={() => setActiveView('ledgerBook')}
                  className="w-full text-center py-1.5 hover:bg-[#6C3483] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  খতিয়ান বহি (Ledger)
                </button>
                <button
                  onClick={() => setActiveView('registerDialog')}
                  className="w-full text-center py-1.5 hover:bg-[#6C3483] hover:text-white font-medium cursor-pointer transition-colors block"
                >
                  রেজিস্টার বহি ডায়ালগ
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
          <span>{bengaliCompanyName} • সফটওয়্যার সংস্করণ: 4.2</span>
          <span>তারিখ: 22/12/2025 (সোম)</span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MODAL 1: মালামাল ক্রয় (Goods Purchase) - Matching Image 11 */}
      {/* ========================================================= */}
      {activeView === 'purchaseEntry' && (
        <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-[#D4E6F1] border-2 border-[#2980B9] w-full max-w-4xl rounded shadow-2xl overflow-hidden flex flex-col text-xs">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#1B4F72] to-[#2E86C1] text-white px-3 py-1.5 flex items-center justify-between font-bold">
              <span>মালামাল ক্রয় - [{bengaliCompanyName}]</span>
              <button onClick={() => setActiveView('desktop')} className="text-white hover:text-red-200">✕</button>
            </div>

            <div className="p-4 space-y-3 bg-[#EAF2F8] overflow-y-auto max-h-[85vh]">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white/70 p-3 rounded border border-[#AED6F1]">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">আইডি নং</label>
                  <input 
                    type="text" 
                    value={purchaseForm.idNo} 
                    onChange={e => setPurchaseForm({...purchaseForm, idNo: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">ভাউচার টাইপ</label>
                  <select 
                    value={purchaseForm.voucherType} 
                    onChange={e => setPurchaseForm({...purchaseForm, voucherType: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs"
                  >
                    <option value="নগদ">নগদ</option>
                    <option value="বাকী">বাকী</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">চালান নং</label>
                  <input 
                    type="text" 
                    value={purchaseForm.challanNo} 
                    onChange={e => setPurchaseForm({...purchaseForm, challanNo: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">তারিখ</label>
                  <input 
                    type="text" 
                    value={purchaseForm.date} 
                    onChange={e => setPurchaseForm({...purchaseForm, date: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">মহাজনের নাম</label>
                  <input 
                    type="text" 
                    value={purchaseForm.vendorName} 
                    onChange={e => setPurchaseForm({...purchaseForm, vendorName: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">মালের নাম</label>
                  <input 
                    type="text" 
                    value={purchaseForm.readyItemName} 
                    onChange={e => setPurchaseForm({...purchaseForm, readyItemName: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">
                    পরিমাণ{purchaseForm.unit ? ` (একক: ${purchaseForm.unit})` : ''}
                  </label>
                  <input 
                    type="text" 
                    value={purchaseForm.qty} 
                    onChange={e => setPurchaseForm({...purchaseForm, qty: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">দর (টাকা)</label>
                  <input 
                    type="text" 
                    value={purchaseForm.rate} 
                    onChange={e => setPurchaseForm({...purchaseForm, rate: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
              </div>

              {/* Items Grid matching Image 11 */}
              <div className="bg-white border border-[#2980B9] rounded overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-[#2980B9] text-white text-[11px]">
                    <tr>
                      <th className="p-1.5 border border-[#1B4F72] text-left">মালের নাম</th>
                      <th className="p-1.5 border border-[#1B4F72]">প্রসেস</th>
                      <th className="p-1.5 border border-[#1B4F72]">রং/ডিজাইন</th>
                      <th className="p-1.5 border border-[#1B4F72] text-right">পরিমাণ</th>
                      <th className="p-1.5 border border-[#1B4F72] text-center">একক</th>
                      <th className="p-1.5 border border-[#1B4F72] text-right">মোট টাকা</th>
                      <th className="p-1.5 border border-[#1B4F72]">মন্তব্য</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-blue-50/50">
                      <td className="p-1.5 border border-slate-300 font-semibold">{purchaseForm.readyItemName}</td>
                      <td className="p-1.5 border border-slate-300 text-center">এক কালার</td>
                      <td className="p-1.5 border border-slate-300 text-center">প্লেন</td>
                      <td className="p-1.5 border border-slate-300 text-right font-mono">{purchaseForm.qty}</td>
                      <td className="p-1.5 border border-slate-300 text-center">{purchaseForm.unit}</td>
                      <td className="p-1.5 border border-slate-300 text-right font-bold font-mono">৳ {purchaseForm.totalPrice}</td>
                      <td className="p-1.5 border border-slate-300">{purchaseForm.remarks}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Total Row */}
              <div className="flex items-center justify-between bg-white p-2.5 rounded border border-slate-300">
                <div className="flex gap-2">
                  <button 
                    onClick={() => showToast('নতুন আইটেম যোগ করার জন্য রেডি করা হয়েছে!')}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold"
                  >
                    Add New
                  </button>
                  <button 
                    onClick={handleSavePurchase}
                    className="px-4 py-1 bg-emerald-700 hover:bg-emerald-600 text-white rounded font-bold"
                  >
                    Save
                  </button>
                  <button 
                    onClick={() => setActiveView('desktop')}
                    className="px-3 py-1 bg-slate-600 hover:bg-slate-500 text-white rounded font-bold"
                  >
                    Close
                  </button>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-700 mr-2">সর্বমোট মূল্য:</span>
                  <span className="text-base font-black text-rose-700 font-mono">৳ {purchaseForm.grandTotal}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: মালামাল বিক্রয় (Goods Sales) - Matching Image 9 */}
      {/* ========================================================= */}
      {activeView === 'salesEntry' && (
        <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-[#D4E6F1] border-2 border-[#2980B9] w-full max-w-4xl rounded shadow-2xl overflow-hidden flex flex-col text-xs">
            <div className="bg-gradient-to-r from-[#1B4F72] to-[#2E86C1] text-white px-3 py-1.5 flex items-center justify-between font-bold">
              <span>মালামাল বিক্রয় - [{bengaliCompanyName}]</span>
              <button onClick={() => setActiveView('desktop')} className="text-white hover:text-red-200">✕</button>
            </div>

            <div className="p-4 space-y-3 bg-[#EAF2F8] overflow-y-auto max-h-[85vh]">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white/70 p-3 rounded border border-[#AED6F1]">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">আইডি নং</label>
                  <input 
                    type="text" 
                    value={salesForm.idNo} 
                    onChange={e => setSalesForm({...salesForm, idNo: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">বিক্রয়ের ধরন</label>
                  <select 
                    value={salesForm.salesType} 
                    onChange={e => setSalesForm({...salesForm, salesType: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs"
                  >
                    <option value="নগদ">নগদ</option>
                    <option value="বাকী">বাকী</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">ক্রেতা/মহাজনের নাম</label>
                  <input 
                    type="text" 
                    value={salesForm.customerName} 
                    onChange={e => setSalesForm({...salesForm, customerName: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">তারিখ</label>
                  <input 
                    type="text" 
                    value={salesForm.date} 
                    onChange={e => setSalesForm({...salesForm, date: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">মালের নাম</label>
                  <input 
                    type="text" 
                    value={salesForm.itemName} 
                    onChange={e => setSalesForm({...salesForm, itemName: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">
                    পরিমাণ{salesForm.unit ? ` (একক: ${salesForm.unit})` : ''}
                  </label>
                  <input 
                    type="text" 
                    value={salesForm.qty} 
                    onChange={e => setSalesForm({...salesForm, qty: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">
                    দর{salesForm.unit ? ` (প্রতি ${salesForm.unit})` : ' (টাকা)'}
                  </label>
                  <input 
                    type="text" 
                    value={salesForm.rate} 
                    onChange={e => setSalesForm({...salesForm, rate: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">নগদ গ্রহণ (টাকা)</label>
                  <input 
                    type="text" 
                    value={salesForm.cashReceived} 
                    onChange={e => setSalesForm({...salesForm, cashReceived: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded text-xs font-bold font-mono text-emerald-700" 
                  />
                </div>
              </div>

              {/* Items Grid matching Image 9 */}
              <div className="bg-white border border-[#2980B9] rounded overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-[#2980B9] text-white text-[11px]">
                    <tr>
                      <th className="p-1.5 border border-[#1B4F72] text-left">মালের নাম</th>
                      <th className="p-1.5 border border-[#1B4F72]">প্রসেস</th>
                      <th className="p-1.5 border border-[#1B4F72]">রং/ডিজাইন</th>
                      <th className="p-1.5 border border-[#1B4F72] text-right">পরিমাণ</th>
                      <th className="p-1.5 border border-[#1B4F72] text-center">একক</th>
                      <th className="p-1.5 border border-[#1B4F72] text-right">দর</th>
                      <th className="p-1.5 border border-[#1B4F72] text-right">মোট টাকা</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-blue-50/50">
                      <td className="p-1.5 border border-slate-300 font-semibold">{salesForm.itemName}</td>
                      <td className="p-1.5 border border-slate-300 text-center">এক কালার</td>
                      <td className="p-1.5 border border-slate-300 text-center">-</td>
                      <td className="p-1.5 border border-slate-300 text-right font-mono">{salesForm.qty}</td>
                      <td className="p-1.5 border border-slate-300 text-center">{salesForm.unit}</td>
                      <td className="p-1.5 border border-slate-300 text-right font-mono">৳ {salesForm.rate}</td>
                      <td className="p-1.5 border border-slate-300 text-right font-bold font-mono text-emerald-800">৳ {salesForm.totalPrice}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between bg-white p-2.5 rounded border border-slate-300">
                <div className="flex gap-2">
                  <button 
                    onClick={() => showToast('নতুন বিক্রয় চালান প্রস্তুত')}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold"
                  >
                    Add New
                  </button>
                  <button 
                    onClick={handleSaveSales}
                    className="px-4 py-1 bg-emerald-700 hover:bg-emerald-600 text-white rounded font-bold"
                  >
                    Save
                  </button>
                  <button 
                    onClick={() => setActiveView('desktop')}
                    className="px-3 py-1 bg-slate-600 hover:bg-slate-500 text-white rounded font-bold"
                  >
                    Close
                  </button>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-700 mr-2">নীট প্রদেয় টাকা:</span>
                  <span className="text-base font-black text-emerald-700 font-mono">৳ {salesForm.netAmount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: বিভিন্ন জমা সমূহ এন্ট্রি - Matching Image 2 */}
      {/* ========================================================= */}
      {activeView === 'depositEntry' && (
        <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-[#D4E6F1] border-2 border-[#1F618D] w-full max-w-3xl rounded shadow-2xl overflow-hidden flex flex-col text-xs">
            <div className="bg-gradient-to-r from-[#1B4F72] to-[#2E86C1] text-white px-3 py-1.5 flex items-center justify-between font-bold">
              <span>বিভিন্ন জমা সমূহ এন্ট্রি - [{bengaliCompanyName}]</span>
              <button onClick={() => setActiveView('desktop')} className="text-white hover:text-red-200">✕</button>
            </div>

            <div className="p-4 space-y-3 bg-[#EAF2F8]">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 bg-white/80 p-3 rounded border border-slate-300">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">ভাউচার নং</label>
                  <input 
                    type="text" 
                    value={depositForm.voucherNo} 
                    onChange={e => setDepositForm({...depositForm, voucherNo: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">তারিখ</label>
                  <input 
                    type="text" 
                    value={depositForm.date} 
                    onChange={e => setDepositForm({...depositForm, date: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">ব্যালান্স</label>
                  <input 
                    type="text" 
                    value={depositForm.balance} 
                    readOnly
                    className="w-full bg-slate-100 border border-slate-400 px-2 py-1 rounded font-bold font-mono text-emerald-700" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">খাতের নাম</label>
                  <input 
                    type="text" 
                    value={depositForm.accountHead} 
                    onChange={e => setDepositForm({...depositForm, accountHead: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">উপখাতের নাম</label>
                  <input 
                    type="text" 
                    value={depositForm.subHead} 
                    onChange={e => setDepositForm({...depositForm, subHead: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">নগদ টাকা</label>
                  <input 
                    type="text" 
                    value={depositForm.cashAmount} 
                    onChange={e => setDepositForm({...depositForm, cashAmount: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded font-bold font-mono text-emerald-800" 
                  />
                </div>
                <div className="col-span-2 md:col-span-3">
                  <label className="block text-[11px] font-bold text-slate-700">বিবরণ</label>
                  <input 
                    type="text" 
                    value={depositForm.description} 
                    onChange={e => setDepositForm({...depositForm, description: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded" 
                  />
                </div>
              </div>

              <div className="flex justify-between items-center bg-white p-2 rounded border border-slate-300">
                <div className="flex gap-2">
                  <button onClick={handleSaveDeposit} className="px-4 py-1 bg-emerald-700 hover:bg-emerald-600 text-white rounded font-bold">Save</button>
                  <button onClick={() => setActiveView('desktop')} className="px-3 py-1 bg-slate-600 text-white rounded font-bold">Close</button>
                </div>
                <span className="font-bold text-slate-700">মোট জমা: ৳ {depositForm.cashAmount}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 4: বিভিন্ন খরচ সমূহ এন্ট্রি - Matching Image 3 */}
      {/* ========================================================= */}
      {activeView === 'expenseEntry' && (
        <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-[#D4E6F1] border-2 border-[#1F618D] w-full max-w-3xl rounded shadow-2xl overflow-hidden flex flex-col text-xs">
            <div className="bg-gradient-to-r from-[#1B4F72] to-[#2E86C1] text-white px-3 py-1.5 flex items-center justify-between font-bold">
              <span>বিভিন্ন খরচ সমূহ এন্ট্রি - [{bengaliCompanyName}]</span>
              <button onClick={() => setActiveView('desktop')} className="text-white hover:text-red-200">✕</button>
            </div>

            <div className="p-4 space-y-3 bg-[#EAF2F8]">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 bg-white/80 p-3 rounded border border-slate-300">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">ভাউচার নং</label>
                  <input 
                    type="text" 
                    value={expenseForm.voucherNo} 
                    onChange={e => setExpenseForm({...expenseForm, voucherNo: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">তারিখ</label>
                  <input 
                    type="text" 
                    value={expenseForm.date} 
                    onChange={e => setExpenseForm({...expenseForm, date: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">ব্যালান্স</label>
                  <input 
                    type="text" 
                    value={expenseForm.balance} 
                    readOnly
                    className="w-full bg-slate-100 border border-slate-400 px-2 py-1 rounded font-bold font-mono text-rose-700" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">খাতের নাম</label>
                  <input 
                    type="text" 
                    value={expenseForm.accountHead} 
                    onChange={e => setExpenseForm({...expenseForm, accountHead: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">উপখাতের নাম</label>
                  <input 
                    type="text" 
                    value={expenseForm.subHead} 
                    onChange={e => setExpenseForm({...expenseForm, subHead: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded" 
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700">নগদ খরচ</label>
                  <input 
                    type="text" 
                    value={expenseForm.cashAmount} 
                    onChange={e => setExpenseForm({...expenseForm, cashAmount: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded font-bold font-mono text-rose-800" 
                  />
                </div>
                <div className="col-span-2 md:col-span-3">
                  <label className="block text-[11px] font-bold text-slate-700">বিবরণ</label>
                  <input 
                    type="text" 
                    value={expenseForm.description} 
                    onChange={e => setExpenseForm({...expenseForm, description: e.target.value})}
                    className="w-full bg-white border border-slate-400 px-2 py-1 rounded" 
                  />
                </div>
              </div>

              <div className="flex justify-between items-center bg-white p-2 rounded border border-slate-300">
                <div className="flex gap-2">
                  <button onClick={handleSaveExpense} className="px-4 py-1 bg-emerald-700 hover:bg-emerald-600 text-white rounded font-bold">Save</button>
                  <button onClick={() => setActiveView('desktop')} className="px-3 py-1 bg-slate-600 text-white rounded font-bold">Close</button>
                </div>
                <span className="font-bold text-slate-700">মোট খরচ: ৳ {expenseForm.cashAmount}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* REPORT 1: ক্যাশ বহি (Cash Book) - Matching Image 1 */}
      {/* ========================================================= */}
      {activeView === 'cashBook' && (
        <div className="absolute inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-2 sm:p-6 overflow-y-auto">
          <div className="bg-white border-2 border-slate-700 w-full max-w-5xl rounded shadow-2xl overflow-hidden flex flex-col my-auto text-slate-900">
            {/* Top Bar */}
            <div className="bg-slate-800 text-white px-4 py-2 flex items-center justify-between font-bold text-xs print:hidden">
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-400" />
                ক্যাশ বহি - [{bengaliCompanyName}]
              </span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => window.print()}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded flex items-center gap-1 font-semibold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>প্রিন্ট</span>
                </button>
                <button 
                  onClick={() => setActiveView('desktop')}
                  className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>

            {/* Document Content matching Image 1 */}
            <div className="p-6 bg-[#FCFDFD] space-y-4">
              <div className="text-center space-y-1">
                <div className="inline-block bg-[#8A9A5B] text-white px-8 py-2 rounded text-2xl font-black shadow-sm tracking-wide">
                  {bengaliCompanyName}
                </div>
                <div className="mt-2">
                  <span className="inline-block bg-[#D5D8DC] text-slate-800 px-6 py-1 rounded-full text-sm font-bold">
                    ক্যাশ বহি
                  </span>
                </div>
                <div className="text-xs text-slate-700 font-semibold pt-1">
                  তারিখ ঃ ৮ পৌষ, ১৪৩২ (সোমবার) • 22 December, 2025 (Monday)
                </div>
              </div>

              {/* Cash Book Table */}
              <div className="border border-slate-700 rounded overflow-hidden">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-[#EBF5FB] border-b border-slate-700 text-slate-900 font-bold text-[11px]">
                    <tr>
                      <th className="p-2 border-r border-slate-700 text-center w-28">তারিখ/ভাউচার নং</th>
                      <th className="p-2 border-r border-slate-700">বিবরণ / উপখাত</th>
                      <th className="p-2 border-r border-slate-700 text-center w-20">রশিদ নং</th>
                      <th className="p-2 border-r border-slate-700 text-right w-28">জমা</th>
                      <th className="p-2 border-r border-slate-700 text-right w-28">খরচ</th>
                      <th className="p-2 text-right w-28">ব্যালান্স</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-400 font-mono text-xs">
                    {cashBookEntries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-amber-50/40">
                        <td className="p-2 border-r border-slate-700 text-center font-sans">
                          {entry.voucherNo !== '-' && <span className="font-bold text-blue-900">{entry.voucherNo}<br /></span>}
                          {entry.date}
                        </td>
                        <td className="p-2 border-r border-slate-700 font-sans font-medium">
                          {entry.description}
                        </td>
                        <td className="p-2 border-r border-slate-700 text-center">
                          {entry.receiptNo}
                        </td>
                        <td className="p-2 border-r border-slate-700 text-right font-bold text-emerald-800">
                          {entry.deposit > 0 ? entry.deposit.toLocaleString('bn-BD') : '-'}
                        </td>
                        <td className="p-2 border-r border-slate-700 text-right font-bold text-rose-800">
                          {entry.expense > 0 ? entry.expense.toLocaleString('bn-BD') : '-'}
                        </td>
                        <td className="p-2 text-right font-bold text-slate-900">
                          {entry.balance.toLocaleString('bn-BD')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t-2 border-slate-800 bg-[#EAEDED] font-bold text-xs">
                    <tr>
                      <td colSpan={3} className="p-2 border-r border-slate-700 text-right font-sans">সর্ব মোট :-</td>
                      <td className="p-2 border-r border-slate-700 text-right text-emerald-900 font-mono">৭৫,৯১০</td>
                      <td className="p-2 border-r border-slate-700 text-right text-rose-900 font-mono">২৫,০০০</td>
                      <td className="p-2 text-right text-blue-950 font-black font-mono">৫০,৯১০</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* REPORT 2: জাবেদা বহি (Journal Book) - Matching Image 6 */}
      {/* ========================================================= */}
      {activeView === 'journalBook' && (
        <div className="absolute inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-2 sm:p-6 overflow-y-auto">
          <div className="bg-white border-2 border-slate-700 w-full max-w-5xl rounded shadow-2xl overflow-hidden flex flex-col my-auto text-slate-900">
            <div className="bg-slate-800 text-white px-4 py-2 flex items-center justify-between font-bold text-xs print:hidden">
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-400" />
                জাবেদা বহি - [{bengaliCompanyName}]
              </span>
              <div className="flex items-center gap-2">
                <button onClick={() => window.print()} className="px-2.5 py-1 bg-emerald-600 text-white rounded font-semibold">প্রিন্ট</button>
                <button onClick={() => setActiveView('desktop')} className="px-2.5 py-1 bg-slate-700 text-white rounded">বন্ধ করুন</button>
              </div>
            </div>

            <div className="p-6 bg-[#FCFDFD] space-y-4">
              <div className="text-center space-y-1">
                <div className="inline-block bg-[#8A9A5B] text-white px-8 py-2 rounded text-2xl font-black">
                  {bengaliCompanyName}
                </div>
                <div>
                  <span className="inline-block border-2 border-slate-800 px-6 py-1 rounded text-sm font-extrabold mt-1">
                    জাবেদা বহি
                  </span>
                </div>
                <div className="text-xs text-slate-700 font-semibold pt-1">
                  ৮ পৌষ, ১৪৩২ (সোমবার) • ইংরেজি : ২২/১২/২০২৫
                </div>
              </div>

              {/* Dual Column Journal: জমা (Left) vs খরচ (Right) */}
              <div className="border border-slate-800 grid grid-cols-2 text-xs">
                {/* জমা (Left Side) */}
                <div className="border-r border-slate-800">
                  <div className="bg-[#D2B4DE] p-1.5 font-bold text-center border-b border-slate-800">জমা</div>
                  <div className="p-3 space-y-2">
                    <div className="flex justify-between font-semibold">
                      <span>শুভ কাপড় বিক্রয়</span>
                      <span></span>
                    </div>
                    <div className="flex justify-between pl-4 text-slate-700">
                      <span>রয়েল পপলিন (৫০০)</span>
                      <span className="font-mono font-bold">২৭,৫০০.০০</span>
                    </div>
                    <div className="border-t border-slate-300 pt-1 flex justify-between font-bold text-emerald-800">
                      <span>মোট আমদানী</span>
                      <span className="font-mono">২৭,৫০০.০০</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>সাবেক তহবিল</span>
                      <span className="font-mono">২,৮২১,০৯৫.০০</span>
                    </div>
                    <div className="border-t-2 border-double border-slate-800 pt-1 flex justify-between font-black text-slate-900">
                      <span>মোট -</span>
                      <span className="font-mono">২,৮৪৮,৫৯৫.০০</span>
                    </div>
                  </div>
                </div>

                {/* খরচ (Right Side) */}
                <div>
                  <div className="bg-[#D2B4DE] p-1.5 font-bold text-center border-b border-slate-800">খরচ</div>
                  <div className="p-3 space-y-2">
                    <div className="flex justify-between font-semibold">
                      <span>খুচরা কাপড় খরিদ</span>
                      <span></span>
                    </div>
                    <div className="flex justify-between pl-4 text-slate-700">
                      <span>রয়েল পপলিন (৫০০)</span>
                      <span className="font-mono font-bold">২৫,০০০.০০</span>
                    </div>
                    <div className="border-t border-slate-300 pt-1 flex justify-between font-bold text-rose-800">
                      <span>মোট খরচ</span>
                      <span className="font-mono">২৫,০০০.০০</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>বর্তমান তহবিল</span>
                      <span className="font-mono">২,৮২৩,৫৯৫.০০</span>
                    </div>
                    <div className="border-t-2 border-double border-slate-800 pt-1 flex justify-between font-black text-slate-900">
                      <span>মোট -</span>
                      <span className="font-mono">২,৮৪৮,৫৯৫.০০</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* জায় মিলানী তহবিল (Trial Balance Block) matching Image 6 */}
              <div className="border border-slate-800 text-xs">
                <div className="bg-[#7FB3D5] text-white p-1 text-center font-bold">জায় মিলানী তহবিল</div>
                <div className="p-3 grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex justify-between"><span>সাবেক আমানত:</span><span className="font-mono">২,৫২৬,৪১৬.২৫</span></div>
                    <div className="flex justify-between"><span>অদ্য আমানত:</span><span className="font-mono">০.০০</span></div>
                    <div className="flex justify-between border-t border-slate-400 font-bold"><span>মোট আমানত:</span><span className="font-mono">২,৫২৬,৪১৬.২৫</span></div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between"><span>সাবেক হাওলাত:</span><span className="font-mono">২,৭৭২,৬৮৫.০০</span></div>
                    <div className="flex justify-between"><span>অদ্য হাওলাত:</span><span className="font-mono">০.০০</span></div>
                    <div className="flex justify-between border-t border-slate-400 font-bold"><span>মোট হাওলাত:</span><span className="font-mono">২,৭৭২,৬৮৫.০০</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* REPORT 3: খতিয়ান বহি (Ledger Book) - Matching Image 5 */}
      {/* ========================================================= */}
      {activeView === 'ledgerBook' && (
        <div className="absolute inset-0 bg-slate-900/85 z-50 flex flex-col p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white border-2 border-slate-700 w-full max-w-6xl mx-auto rounded shadow-2xl overflow-hidden flex flex-col flex-1 text-slate-900">
            <div className="bg-slate-800 text-white px-4 py-2 flex flex-wrap items-center justify-between gap-2 font-bold text-xs shrink-0 print:hidden">
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>
                  খতিয়ান বহি (বাকীখাত ও ইনভয়েস হিসাব) - [
                  {selectedLedgerParty === 'সকল খতিয়ান (সোনালী বস্ত্র বিতান ও ইনভয়েস)'
                    ? 'সোনালী বস্ত্র বিতান, খুলনা'
                    : selectedLedgerParty}
                  ]
                </span>
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedLedgerParty}
                  onChange={(e) => setSelectedLedgerParty(e.target.value)}
                  className="bg-slate-700 border border-slate-500 text-white rounded px-2 py-1 text-[11px] font-semibold focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  {ledgerPartyOptions.map((party) => (
                    <option key={party} value={party}>
                      {party}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                    placeholder="মেমো, ভাউচার বা মাল খুঁজুন..."
                    className="pl-7 pr-2 py-1 bg-slate-700 border border-slate-500 rounded text-[11px] text-white placeholder-slate-300 focus:outline-none focus:border-amber-400 w-44"
                  />
                </div>
                <button
                  onClick={() => window.print()}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>প্রিন্ট</span>
                </button>
                <button
                  onClick={() => setActiveView('desktop')}
                  className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-5 bg-white space-y-3 overflow-auto flex-1 flex flex-col">
              <div className="text-center space-y-1 shrink-0">
                <div className="inline-block bg-[#8A9A5B] text-white px-8 py-1.5 rounded text-2xl font-black shadow-xs">
                  {bengaliCompanyName}
                </div>
                <div className="text-sm font-bold text-slate-800">খতিয়ান বহি • বাকীখাত ও বিক্রয় ইনভয়েস হিসাব</div>
                <div className="text-xs text-slate-600">
                  ১ বৈশাখ, ১৪৩২ হইতে ৮ পৌষ, ১৪৩২ পর্যন্ত (14 April, 2025 to 22 December, 2025)
                </div>
              </div>

              <div className="bg-slate-100 p-2.5 rounded text-xs flex flex-wrap justify-between gap-2 font-semibold border border-slate-300 shrink-0">
                <div>
                  পার্টির নাম ঃ{' '}
                  <span className="font-bold text-blue-900">
                    {selectedLedgerParty === 'সকল খতিয়ান (সোনালী বস্ত্র বিতান ও ইনভয়েস)'
                      ? 'সোনালী বস্ত্র বিতান (ও সংরক্ষিত ইনভয়েসসমূহ)'
                      : selectedLedgerParty}
                  </span>
                </div>
                <div>
                  পার্টির ঠিকানা ঃ{' '}
                  <span className="text-slate-700">
                    {selectedLedgerParty === 'সকল খতিয়ান (সোনালী বস্ত্র বিতান ও ইনভয়েস)' ||
                    selectedLedgerParty === 'সোনালী বস্ত্র বিতান'
                      ? 'খুলনা, খুলনা'
                      : filteredLedgerRows[0]?.partyAddress || 'ঢাকা'}
                  </span>
                </div>
              </div>

              <div className="flex-1 overflow-x-auto">
                <table className="w-full text-xs border border-slate-700 border-collapse">
                  <thead className="bg-[#EBF5FB] font-bold text-[11px] sticky top-0">
                    <tr>
                      <th className="p-1.5 border border-slate-700 text-center">তারিখ</th>
                      <th className="p-1.5 border border-slate-700 text-center">ভাউচার</th>
                      <th className="p-1.5 border border-slate-700 text-center">মেমো</th>
                      <th className="p-1.5 border border-slate-700 text-left">মালের নাম / বিবরণ</th>
                      <th className="p-1.5 border border-slate-700 text-right">পরিমাণ</th>
                      <th className="p-1.5 border border-slate-700 text-right">দর</th>
                      <th className="p-1.5 border border-slate-700 text-right">টাকা</th>
                      <th className="p-1.5 border border-slate-700 text-right">জমা</th>
                      <th className="p-1.5 border border-slate-700 text-right">খরচ</th>
                      <th className="p-1.5 border border-slate-700 text-right">ব্যালান্স</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-400 font-mono text-[11px]">
                    {filteredLedgerRows.map((l) => (
                      <tr key={l.id} className="hover:bg-amber-50/80 transition-colors">
                        <td className="p-1.5 border border-slate-700 text-center font-sans whitespace-nowrap">{l.date}</td>
                        <td className="p-1.5 border border-slate-700 text-center font-sans font-bold whitespace-nowrap">{l.voucherNo}</td>
                        <td className="p-1.5 border border-slate-700 text-center whitespace-nowrap">{l.memoNo}</td>
                        <td className="p-1.5 border border-slate-700 font-sans font-medium">
                          {l.itemName || l.description}
                          {l.partyName && l.partyName !== 'সোনালী বস্ত্র বিতান' && (
                            <span className="ml-1.5 text-[10px] text-blue-700 font-semibold">
                              ({l.partyName})
                            </span>
                          )}
                        </td>
                        <td className="p-1.5 border border-slate-700 text-right">
                          {l.quantity > 0 ? l.quantity.toLocaleString('bn-BD') : ''}
                        </td>
                        <td className="p-1.5 border border-slate-700 text-right">
                          {l.rate > 0 ? l.rate.toLocaleString('bn-BD') : ''}
                        </td>
                        <td className="p-1.5 border border-slate-700 text-right">
                          {l.totalPrice > 0 ? l.totalPrice.toLocaleString('bn-BD') : ''}
                        </td>
                        <td className="p-1.5 border border-slate-700 text-right text-emerald-800 font-bold">
                          {l.deposit > 0 ? l.deposit.toLocaleString('bn-BD') : ''}
                        </td>
                        <td className="p-1.5 border border-slate-700 text-right text-rose-800 font-bold">
                          {l.expense > 0 ? l.expense.toLocaleString('bn-BD') : ''}
                        </td>
                        <td className="p-1.5 border border-slate-700 text-right font-black text-slate-900">
                          {l.balance.toLocaleString('bn-BD')}
                        </td>
                      </tr>
                    ))}
                    {filteredLedgerRows.length === 0 && (
                      <tr>
                        <td colSpan={10} className="p-8 text-center font-sans text-slate-500">
                          অনুসন্ধান অনুযায়ী কোনো খতিয়ান এন্ট্রি পাওয়া যায়নি।
                        </td>
                      </tr>
                    )}
                  </tbody>
                  {filteredLedgerRows.length > 0 && (
                    <tfoot className="bg-[#EAEDED] border-t-2 border-slate-800 font-bold text-xs">
                      <tr>
                        <td colSpan={4} className="p-2 border border-slate-700 text-right font-sans">
                          সর্বমোট হিসাব :-
                        </td>
                        <td className="p-2 border border-slate-700 text-right font-mono">
                          {ledgerTotals.qty > 0 ? ledgerTotals.qty.toLocaleString('bn-BD') : '-'}
                        </td>
                        <td className="p-2 border border-slate-700 text-right font-mono">-</td>
                        <td className="p-2 border border-slate-700 text-right font-mono text-slate-900">
                          {ledgerTotals.totalPrice.toLocaleString('bn-BD')}
                        </td>
                        <td className="p-2 border border-slate-700 text-right font-mono text-emerald-900">
                          {ledgerTotals.deposit.toLocaleString('bn-BD')}
                        </td>
                        <td className="p-2 border border-slate-700 text-right font-mono text-rose-900">
                          {ledgerTotals.expense.toLocaleString('bn-BD')}
                        </td>
                        <td className="p-2 border border-slate-700 text-right font-mono font-black text-blue-950">
                          {ledgerTotals.closingBalance.toLocaleString('bn-BD')}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* REPORT 4: মজুদ মালের স্টক ও মূল্য - Matching Image 10 */}
      {/* ========================================================= */}
      {activeView === 'stockReport' && (
        <div className="absolute inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white border-2 border-slate-700 w-full max-w-6xl rounded shadow-2xl overflow-hidden flex flex-col my-auto text-slate-900 max-h-[92vh]">
            <div className="bg-slate-800 text-white px-4 py-2 flex items-center justify-between font-bold text-xs shrink-0 print:hidden">
              <span className="flex items-center gap-2">
                <Package className="w-4 h-4 text-emerald-400" />
                মজুদ মালের স্টক ও মূল্য - [{bengaliCompanyName}]
              </span>
              <div className="flex items-center gap-2">
                <button onClick={() => window.print()} className="px-2.5 py-1 bg-emerald-600 text-white rounded font-semibold">প্রিন্ট</button>
                <button onClick={() => setActiveView('desktop')} className="px-2.5 py-1 bg-slate-700 text-white rounded">বন্ধ করুন</button>
              </div>
            </div>

            <div className="p-4 bg-white space-y-3 overflow-y-auto flex-1">
              <div className="text-center space-y-1">
                <div className="text-xl font-black text-slate-900">{bengaliCompanyName}</div>
                <div className="text-sm font-extrabold text-blue-900">মজুদ মালের স্টক ও মূল্য</div>
                <div className="text-xs text-slate-600">১৭ অগ্রহায়ণ ১৪৩২ হইতে ৮ পৌষ ১৪৩২ (01 Dec 2025 to 22 Dec 2025)</div>
              </div>

              <div className="border border-slate-700 rounded overflow-hidden">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-[#EBF5FB] border-b border-slate-700 font-bold text-[11px]">
                    <tr>
                      <th className="p-1.5 border border-slate-700">মালের নাম</th>
                      <th className="p-1.5 border border-slate-700 text-right">আমদানী</th>
                      <th className="p-1.5 border border-slate-700 text-right">বিক্রয়</th>
                      <th className="p-1.5 border border-slate-700 text-right">বর্তমান মজুদ</th>
                      <th className="p-1.5 border border-slate-700 text-right">আমদানী মূল্য</th>
                      <th className="p-1.5 border border-slate-700 text-right">বিক্রয় মূল্য</th>
                      <th className="p-1.5 border border-slate-700 text-right bg-amber-50">মজুদ মূল্য</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-400 font-mono text-xs">
                    {stockList.map(item => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="p-1.5 border border-slate-700 font-sans font-medium">{item.name}</td>
                        <td className="p-1.5 border border-slate-700 text-right">{item.inQty.toLocaleString()}</td>
                        <td className="p-1.5 border border-slate-700 text-right">{item.outQty.toLocaleString()}</td>
                        <td className="p-1.5 border border-slate-700 text-right font-bold text-blue-900">{item.currentStock.toLocaleString()}</td>
                        <td className="p-1.5 border border-slate-700 text-right">{item.inValue.toLocaleString()}</td>
                        <td className="p-1.5 border border-slate-700 text-right">{item.outValue.toLocaleString()}</td>
                        <td className="p-1.5 border border-slate-700 text-right font-bold text-emerald-900 bg-amber-50/50">{item.stockValue.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t-2 border-slate-800 bg-[#EAEDED] font-bold text-xs">
                    <tr>
                      <td className="p-2 border border-slate-700 font-sans">সর্বমোট মূল্য ঃ</td>
                      <td colSpan={5} className="border border-slate-700"></td>
                      <td className="p-2 border border-slate-700 text-right font-mono font-black text-rose-800 text-sm">
                        ৳ ২,৮৯৮,২৯৬.১৩
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* REPORT 5: বিক্রয় বিবরণী - Matching Image 7 */}
      {/* ========================================================= */}
      {activeView === 'salesReport' && (
        <div className="absolute inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white border-2 border-slate-700 w-full max-w-6xl rounded shadow-2xl overflow-hidden flex flex-col my-auto text-slate-900 max-h-[92vh]">
            <div className="bg-slate-800 text-white px-4 py-2 flex items-center justify-between font-bold text-xs shrink-0 print:hidden">
              <span>বিক্রয় বিবরণী - [{bengaliCompanyName}]</span>
              <div className="flex items-center gap-2">
                <button onClick={() => window.print()} className="px-2.5 py-1 bg-emerald-600 text-white rounded font-semibold">প্রিন্ট</button>
                <button onClick={() => setActiveView('desktop')} className="px-2.5 py-1 bg-slate-700 text-white rounded">বন্ধ করুন</button>
              </div>
            </div>

            <div className="p-4 bg-white space-y-3 overflow-y-auto flex-1">
              <div className="text-center space-y-1">
                <div className="inline-block bg-[#8A9A5B] text-white px-8 py-1.5 rounded text-2xl font-black">
                  {bengaliCompanyName}
                </div>
                <div className="text-sm font-extrabold text-slate-900">বিক্রয় বিবরণী</div>
                <div className="text-xs text-slate-600">১৭ অগ্রহায়ণ ১৪৩২ হইতে ৮ পৌষ ১৪৩২ (01 Dec 2025 to 22 Dec 2025)</div>
              </div>

              <div className="border border-slate-700 rounded overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse min-w-[800px]">
                  <thead className="bg-[#EBF5FB] border-b border-slate-700 font-bold text-[10px]">
                    <tr>
                      <th className="p-1.5 border border-slate-700">তারিখ</th>
                      <th className="p-1.5 border border-slate-700">চালান নং</th>
                      <th className="p-1.5 border border-slate-700">আই ডি</th>
                      <th className="p-1.5 border border-slate-700">পার্টি/মালের নাম</th>
                      <th className="p-1.5 border border-slate-700 text-right">পরিমাণ</th>
                      <th className="p-1.5 border border-slate-700 text-right">দর</th>
                      <th className="p-1.5 border border-slate-700 text-right">নগদ গ্রহণ</th>
                      <th className="p-1.5 border border-slate-700 text-right">মোট মূল্য</th>
                      <th className="p-1.5 border border-slate-700 text-right">গ্রোস লাভ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-400 font-mono text-xs">
                    {TERIZ_SALES_REGISTER.map(sr => (
                      <tr key={sr.id} className="hover:bg-slate-50">
                        <td className="p-1.5 border border-slate-700 font-sans">{sr.date}</td>
                        <td className="p-1.5 border border-slate-700 text-center font-sans font-semibold">{sr.challanNo}</td>
                        <td className="p-1.5 border border-slate-700 text-center">{sr.itemCode}</td>
                        <td className="p-1.5 border border-slate-700 font-sans font-medium">{sr.partyOrItemName}</td>
                        <td className="p-1.5 border border-slate-700 text-right">{sr.quantity > 0 ? sr.quantity : ''}</td>
                        <td className="p-1.5 border border-slate-700 text-right">{sr.unitPrice > 0 ? sr.unitPrice : ''}</td>
                        <td className="p-1.5 border border-slate-700 text-right font-bold text-emerald-800">{sr.cashReceived > 0 ? sr.cashReceived.toLocaleString('bn-BD') : ''}</td>
                        <td className="p-1.5 border border-slate-700 text-right font-bold">{sr.totalPrice > 0 ? sr.totalPrice.toLocaleString('bn-BD') : ''}</td>
                        <td className="p-1.5 border border-slate-700 text-right text-rose-800 font-bold">{sr.grossProfit > 0 ? sr.grossProfit : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* DIALOG 6: রেজিস্টার বহি ডায়ালগ - Matching Image 8 */}
      {/* ========================================================= */}
      {activeView === 'registerDialog' && (
        <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-3">
          <div className="bg-[#D4E6F1] border-2 border-[#1F618D] w-full max-w-2xl rounded shadow-2xl overflow-hidden text-xs">
            <div className="bg-[#1F618D] text-white px-3 py-1.5 flex items-center justify-between font-bold">
              <span>রেজিস্টার বহি - [তারিখ ও অঞ্চল ফিল্টার]</span>
              <button onClick={() => setActiveView('desktop')} className="text-white hover:text-red-200">✕</button>
            </div>

            <div className="p-4 space-y-3 bg-[#EAF2F8]">
              {/* Date Filters */}
              <div className="bg-white p-2.5 rounded border border-slate-300 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-700">ভাউচার তারিখ:</span>
                  <input 
                    type="text" 
                    value={registerDateFrom} 
                    onChange={e => setRegisterDateFrom(e.target.value)}
                    className="border border-slate-400 px-2 py-0.5 rounded w-24 text-center font-mono" 
                  />
                  <span>To</span>
                  <input 
                    type="text" 
                    value={registerDateTo} 
                    onChange={e => setRegisterDateTo(e.target.value)}
                    className="border border-slate-400 px-2 py-0.5 rounded w-24 text-center font-mono" 
                  />
                </div>
              </div>

              {/* Report Links & Region Checklist matching Image 8 */}
              <div className="grid grid-cols-2 gap-3">
                {/* Left: Report Buttons */}
                <div className="bg-white p-3 rounded border border-slate-300 space-y-1.5 flex flex-col justify-center">
                  <button onClick={() => setActiveView('cashBook')} className="w-full text-left px-3 py-1.5 bg-blue-50 hover:bg-blue-600 hover:text-white rounded border border-blue-200 font-semibold">
                    ক্যাশ বহি (Cash Book)
                  </button>
                  <button onClick={() => setActiveView('journalBook')} className="w-full text-left px-3 py-1.5 bg-blue-50 hover:bg-blue-600 hover:text-white rounded border border-blue-200 font-semibold">
                    জাবেদা বহি (Journal Book)
                  </button>
                  <button onClick={() => setActiveView('ledgerBook')} className="w-full text-left px-3 py-1.5 bg-blue-50 hover:bg-blue-600 hover:text-white rounded border border-blue-200 font-semibold">
                    খতিয়ান বহি (Ledger)
                  </button>
                  <button onClick={() => setActiveView('stockReport')} className="w-full text-left px-3 py-1.5 bg-blue-50 hover:bg-blue-600 hover:text-white rounded border border-blue-200 font-semibold">
                    স্টক ও মজুদ মালের মূল্য
                  </button>
                  <button onClick={() => setActiveView('salesReport')} className="w-full text-left px-3 py-1.5 bg-blue-50 hover:bg-blue-600 hover:text-white rounded border border-blue-200 font-semibold">
                    ক্রয়-বিক্রয় রেজিস্টার
                  </button>
                </div>

                {/* Right: Regions Checklist */}
                <div className="bg-white p-2.5 rounded border border-slate-300 flex flex-col">
                  <div className="font-bold text-slate-800 border-b border-slate-200 pb-1 mb-1 text-[11px] flex justify-between items-center">
                    <span>কাস্টমার অঞ্চল এর নাম</span>
                    <span className="text-[10px] text-blue-600 cursor-pointer" onClick={() => setSelectedRegions(TERIZ_REGIONS)}>Select All</span>
                  </div>
                  <div className="overflow-y-auto max-h-48 space-y-1 pr-1 custom-scrollbar">
                    {TERIZ_REGIONS.map(reg => {
                      const isChecked = selectedRegions.includes(reg);
                      return (
                        <div 
                          key={reg} 
                          onClick={() => toggleRegion(reg)}
                          className="flex items-center gap-1.5 px-1.5 py-0.5 hover:bg-blue-50 rounded cursor-pointer text-[11px]"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          ) : (
                            <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                          <span className={isChecked ? 'font-semibold text-slate-900' : 'text-slate-600'}>{reg}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button 
                  onClick={() => setActiveView('desktop')}
                  className="px-4 py-1 bg-slate-600 text-white rounded font-bold hover:bg-slate-500"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
