import React, { useState, useEffect, useMemo } from 'react';
import { 
  RotateCcw, 
  Plus, 
  Search, 
  Printer, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  DollarSign, 
  FileText, 
  Building2, 
  User, 
  Layers, 
  ShieldAlert,
  ArrowDownLeft,
  ArrowUpRight,
  Filter,
  Eye,
  X,
  CreditCard
} from 'lucide-react';
import { ReturnRecord, CompanyProfile } from '../types';
import { formatTaka } from '../utils/numberToWordsBangla';

interface ReturnModuleProps {
  companyProfile: CompanyProfile;
}

const INITIAL_RETURNS: ReturnRecord[] = [];

export const ReturnModule: React.FC<ReturnModuleProps> = ({ companyProfile }) => {
  const [returns, setReturns] = useState<ReturnRecord[]>(() => {
    try {
      const saved = localStorage.getItem('it_returns_records');
      return saved ? JSON.parse(saved) : INITIAL_RETURNS;
    } catch {
      return INITIAL_RETURNS;
    }
  });

  const [filterType, setFilterType] = useState<'All' | 'Sales Return' | 'Purchase Return'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activePrintRecord, setActivePrintRecord] = useState<ReturnRecord | null>(null);

  // New Return Form State
  const [formType, setFormType] = useState<'Sales Return' | 'Purchase Return'>('Sales Return');
  const [formPartyName, setFormPartyName] = useState('');
  const [formPartyPhone, setFormPartyPhone] = useState('');
  const [formPartyAddress, setFormPartyAddress] = useState('');
  const [formRefInvoice, setFormRefInvoice] = useState('');
  const [formReason, setFormReason] = useState('পরিমাপে ভুল (Wrong Dimension)');
  const [formCondition, setFormCondition] = useState<'Resellable' | 'Damaged/Scrapped'>('Resellable');
  const [formPaymentMode, setFormPaymentMode] = useState<'Cash Refund' | 'Adjusted to Due' | 'Credit Note'>('Cash Refund');
  const [formDeduction, setFormDeduction] = useState<number>(0);
  const [formRemarks, setFormRemarks] = useState('');
  const [formItems, setFormItems] = useState<Array<{ description: string; quantity: number; unit: string; unitPrice: number; amount: number; reason?: string }>>([
    { description: 'থাই অ্যালুমিনিয়াম স্লাইডিং উইন্ডো ফ্রেম', quantity: 1, unit: 'Pcs', unitPrice: 4500, amount: 4500, reason: 'পরিমাপ ভুল' }
  ]);

  // Save returns to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('it_returns_records', JSON.stringify(returns));
    } catch (e) {
      console.error('Failed to save returns', e);
    }
  }, [returns]);

  // Filtered List
  const filteredReturns = useMemo(() => {
    return returns.filter((r) => {
      const matchesType = filterType === 'All' || r.type === filterType;
      const matchesSearch = 
        r.returnNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.partyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.referenceInvoiceNo && r.referenceInvoiceNo.toLowerCase().includes(searchTerm.toLowerCase())) ||
        r.reason.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesType && matchesSearch;
    });
  }, [returns, filterType, searchTerm]);

  // Metrics
  const metrics = useMemo(() => {
    const totalCount = returns.length;
    const salesReturns = returns.filter((r) => r.type === 'Sales Return');
    const purchaseReturns = returns.filter((r) => r.type === 'Purchase Return');

    const totalSalesReturnValue = salesReturns.reduce((sum, r) => sum + r.netRefundAmount, 0);
    const totalPurchaseReturnValue = purchaseReturns.reduce((sum, r) => sum + r.netRefundAmount, 0);
    const totalDeductions = returns.reduce((sum, r) => sum + r.deductionAmount, 0);

    return {
      totalCount,
      salesReturnCount: salesReturns.length,
      purchaseReturnCount: purchaseReturns.length,
      totalSalesReturnValue,
      totalPurchaseReturnValue,
      totalDeductions
    };
  }, [returns]);

  // Form total calculation
  const formSubtotal = formItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const formNetRefund = Math.max(0, formSubtotal - formDeduction);

  const handleAddItemRow = () => {
    setFormItems((prev) => [
      ...prev,
      { description: '', quantity: 1, unit: 'Pcs', unitPrice: 0, amount: 0, reason: '' }
    ]);
  };

  const handleRemoveItemRow = (idx: number) => {
    if (formItems.length === 1) return;
    setFormItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleItemChange = (idx: number, field: string, value: any) => {
    setFormItems((prev) => {
      const updated = [...prev];
      const item = { ...updated[idx], [field]: value };
      if (field === 'quantity' || field === 'unitPrice') {
        item.amount = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
      }
      updated[idx] = item;
      return updated;
    });
  };

  const handleSaveReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPartyName.trim()) return;

    const newReturn: ReturnRecord = {
      id: `ret-${Date.now()}`,
      returnNo: `RET-${new Date().getFullYear()}-${String(returns.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().slice(0, 10),
      type: formType,
      partyName: formPartyName,
      partyPhone: formPartyPhone,
      partyAddress: formPartyAddress,
      referenceInvoiceNo: formRefInvoice,
      totalAmount: formSubtotal,
      deductionAmount: formDeduction,
      netRefundAmount: formNetRefund,
      paymentMode: formPaymentMode,
      status: 'Completed',
      reason: formReason,
      condition: formCondition,
      remarks: formRemarks,
      items: formItems
    };

    setReturns([newReturn, ...returns]);
    setIsModalOpen(false);

    // Reset Form
    setFormPartyName('');
    setFormPartyPhone('');
    setFormPartyAddress('');
    setFormRefInvoice('');
    setFormRemarks('');
    setFormDeduction(0);
    setFormItems([
      { description: 'থাই অ্যালুমিনিয়াম স্লাইডিং উইন্ডো ফ্রেম', quantity: 1, unit: 'Pcs', unitPrice: 4500, amount: 4500, reason: 'পরিমাপ ভুল' }
    ]);
  };

  const handleDeleteReturn = (id: string) => {
    setReturns(returns.filter((r) => r.id !== id));
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 overflow-y-auto">
      {/* Top Banner */}
      <div className="p-4 bg-slate-800/95 border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-md shadow-rose-500/20 shrink-0">
            <RotateCcw className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>{companyProfile.bengaliName}</span>
              <span className="bg-rose-500/20 text-rose-300 text-[10px] px-2 py-0.5 rounded font-mono border border-rose-500/30">
                RETURN &amp; REFUND HUB
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              মালামাল বিক্রয় ফেরত (Sales Return), ক্রয় ফেরত (Purchase Return) ও ক্রেডিট নোট রেজিস্টার
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ নতুন ফেরত এন্ট্রি (New Return)</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4">
        {/* Total Returns */}
        <div className="bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            মোট রিটার্ন সংখ্যা (Total Returns)
          </span>
          <div className="text-xl font-black font-mono text-white mt-1">
            {metrics.totalCount} টি
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            বিক্রয়: {metrics.salesReturnCount} | ক্রয়: {metrics.purchaseReturnCount}
          </span>
        </div>

        {/* Sales Return Value */}
        <div className="bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block">
            বিক্রয় ফেরত মূল্য (Sales Return Value)
          </span>
          <div className="text-xl font-black font-mono text-rose-400 mt-1">
            ৳ {formatTaka(metrics.totalSalesReturnValue)}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            গ্রাহক থেকে ফেরত মালের মূল্য
          </span>
        </div>

        {/* Purchase Return Value */}
        <div className="bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
            ক্রয় ফেরত মূল্য (Purchase Return Value)
          </span>
          <div className="text-xl font-black font-mono text-amber-400 mt-1">
            ৳ {formatTaka(metrics.totalPurchaseReturnValue)}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            সাপ্লায়ারকে ফেরত দেওয়া মালের দাবি
          </span>
        </div>

        {/* Damage / Restocking Deduction */}
        <div className="bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
            কর্তন ও সার্ভিস ফি (Deduction Fee)
          </span>
          <div className="text-xl font-black font-mono text-emerald-400 mt-1">
            ৳ {formatTaka(metrics.totalDeductions)}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            ক্ষতিপূরণ ও রিস্টকিং কর্তন
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="px-4 pb-2 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search by Return No, Party Name, Invoice No or Reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-rose-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-800 rounded-lg border border-slate-700 p-0.5">
          {(['All', 'Sales Return', 'Purchase Return'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                filterType === t 
                  ? 'bg-rose-600 text-white font-bold shadow-xs' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t === 'All' ? 'সকল রিটার্ন' : t === 'Sales Return' ? 'বিক্রয় ফেরত (Sales)' : 'ক্রয় ফেরত (Purchase)'}
            </button>
          ))}
        </div>
      </div>

      {/* Returns Table */}
      <div className="flex-1 px-4 pb-4 overflow-x-auto">
        <div className="border border-slate-700 rounded-lg bg-slate-800/60 overflow-hidden shadow-xs">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-800 text-slate-300 border-b border-slate-700 uppercase font-semibold text-[10px] tracking-wider">
              <tr>
                <th className="px-3 py-2.5 text-center">Return No</th>
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">Party / Customer / Vendor</th>
                <th className="px-3 py-2.5">Ref Invoice</th>
                <th className="px-3 py-2.5 text-right">Items Value</th>
                <th className="px-3 py-2.5 text-right text-rose-400">Deduction</th>
                <th className="px-3 py-2.5 text-right text-emerald-400 font-bold">Net Refund</th>
                <th className="px-3 py-2.5 text-center">Settlement</th>
                <th className="px-3 py-2.5 text-center">Condition</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60">
              {filteredReturns.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-8 text-center text-slate-500 italic">
                    কোনো রিটার্ন বা ফেরত রেকর্ড পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                filteredReturns.map((ret) => (
                  <tr key={ret.id} className="hover:bg-slate-700/40 transition-colors">
                    {/* Return No */}
                    <td className="px-3 py-2 text-center font-mono font-bold text-rose-400">
                      {ret.returnNo}
                    </td>

                    {/* Date */}
                    <td className="px-3 py-2 text-slate-300 font-mono text-[11px]">
                      {ret.date}
                    </td>

                    {/* Type Badge */}
                    <td className="px-3 py-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-1 ${
                        ret.type === 'Sales Return'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}>
                        {ret.type === 'Sales Return' ? (
                          <>
                            <ArrowDownLeft className="w-3 h-3 text-rose-400" />
                            <span>বিক্রয় ফেরত</span>
                          </>
                        ) : (
                          <>
                            <ArrowUpRight className="w-3 h-3 text-amber-400" />
                            <span>ক্রয় ফেরত</span>
                          </>
                        )}
                      </span>
                    </td>

                    {/* Party Name */}
                    <td className="px-3 py-2">
                      <div className="font-semibold text-white">{ret.partyName}</div>
                      {ret.partyPhone && (
                        <div className="text-[10px] text-slate-400 font-mono">
                          {ret.partyPhone}
                        </div>
                      )}
                    </td>

                    {/* Ref Invoice */}
                    <td className="px-3 py-2 font-mono text-slate-300 text-[11px]">
                      {ret.referenceInvoiceNo || '-'}
                    </td>

                    {/* Total Amount */}
                    <td className="px-3 py-2 text-right font-mono text-slate-200">
                      ৳ {formatTaka(ret.totalAmount)}
                    </td>

                    {/* Deduction */}
                    <td className="px-3 py-2 text-right font-mono text-rose-400">
                      {ret.deductionAmount > 0 ? `-৳${formatTaka(ret.deductionAmount)}` : '-'}
                    </td>

                    {/* Net Refund */}
                    <td className="px-3 py-2 text-right font-mono font-bold text-emerald-400">
                      ৳ {formatTaka(ret.netRefundAmount)}
                    </td>

                    {/* Settlement */}
                    <td className="px-3 py-2 text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                        {ret.paymentMode}
                      </span>
                    </td>

                    {/* Condition */}
                    <td className="px-3 py-2 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        ret.condition === 'Resellable'
                          ? 'bg-emerald-950/70 text-emerald-300'
                          : 'bg-rose-950/70 text-rose-300'
                      }`}>
                        {ret.condition === 'Resellable' ? 'পুনর্বিক্রয়যোগ্য' : 'স্ক্র্যাপ / ড্যামেজ'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-3 py-2 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setActivePrintRecord(ret)}
                          className="p-1.5 bg-slate-700 hover:bg-slate-600 text-amber-300 rounded transition-colors cursor-pointer"
                          title="Print Return Voucher / Credit Note"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteReturn(ret.id)}
                          className="p-1.5 bg-rose-950/60 hover:bg-rose-900 text-rose-300 rounded transition-colors cursor-pointer"
                          title="Delete Return Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* NEW RETURN MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-600/20 text-rose-400 flex items-center justify-center">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-white">নতুন রিটার্ন ও ক্রেডিট এন্ট্রি (New Return Voucher)</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveReturn} className="space-y-4 text-xs">
              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormType('Sales Return')}
                  className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                    formType === 'Sales Return'
                      ? 'bg-rose-600 border-rose-500 text-white shadow-md'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <ArrowDownLeft className="w-4 h-4" />
                  <span>বিক্রয় ফেরত (Sales Return - Customer)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormType('Purchase Return')}
                  className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                    formType === 'Purchase Return'
                      ? 'bg-amber-600 border-amber-500 text-white shadow-md'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>ক্রয় ফেরত (Purchase Return - Supplier)</span>
                </button>
              </div>

              {/* Party Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold block">
                    {formType === 'Sales Return' ? 'কাস্টমারের নাম (Customer Name):' : 'সাপ্লায়ারের নাম (Vendor Name):'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formPartyName}
                    onChange={(e) => setFormPartyName(e.target.value)}
                    placeholder="যেমন: করিম কনস্ট্রাকশন"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-white focus:border-rose-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold block">মোবাইল নম্বর (Phone):</label>
                  <input
                    type="text"
                    value={formPartyPhone}
                    onChange={(e) => setFormPartyPhone(e.target.value)}
                    placeholder="017xxxxxxxx"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono focus:border-rose-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold block">আসল ইনভয়েস/বিল নং (Ref No):</label>
                  <input
                    type="text"
                    value={formRefInvoice}
                    onChange={(e) => setFormRefInvoice(e.target.value)}
                    placeholder="INV-2026-..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono focus:border-rose-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Items Breakdown */}
              <div className="space-y-2 border border-slate-700/80 rounded-xl p-3 bg-slate-800/40">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-300 uppercase tracking-wide text-[11px]">
                    ফেরত মালের বিবরণ (Returned Items)
                  </span>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded font-semibold text-[10px] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>+ আইটেম যোগ করুন</span>
                  </button>
                </div>

                {formItems.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      required
                      placeholder="মালের নাম ও স্পেসিফিকেশন..."
                      value={item.description}
                      onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                      className="col-span-5 bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-white text-xs focus:border-rose-500 focus:outline-hidden"
                    />
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="পরিমাণ"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))}
                      className="col-span-2 bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-white text-xs font-mono text-center focus:border-rose-500 focus:outline-hidden"
                    />
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="দর (৳)"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(idx, 'unitPrice', Number(e.target.value))}
                      className="col-span-2 bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-white text-xs font-mono text-right focus:border-rose-500 focus:outline-hidden"
                    />
                    <div className="col-span-2 text-right font-mono font-bold text-amber-300">
                      ৳{formatTaka(item.amount)}
                    </div>
                    <div className="col-span-1 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveItemRow(idx)}
                        disabled={formItems.length === 1}
                        className="text-slate-500 hover:text-rose-400 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Settlement and Conditions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold block">ফেরত নেওয়ার কারণ (Reason):</label>
                  <select
                    value={formReason}
                    onChange={(e) => setFormReason(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white focus:border-rose-500 focus:outline-hidden"
                  >
                    <option value="পরিমাপে ভুল (Wrong Dimension)">পরিমাপে ভুল (Wrong Dimension)</option>
                    <option value="ফাটল ও স্ক্র্যাচ (Scratch/Breakage)">ফাটল ও স্ক্র্যাচ (Scratch/Breakage)</option>
                    <option value="রঙের অমিল (Color Mismatch)">রঙের অমিল (Color Mismatch)</option>
                    <option value="অতিরিক্ত সরবরাহ (Excess Order)">অতিরিক্ত সরবরাহ (Excess Order)</option>
                    <option value="গ্রাহক অর্ডার বাতিল (Cancellation)">গ্রাহক অর্ডার বাতিল (Cancellation)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold block">মালের বর্তমান অবস্থা (Condition):</label>
                  <select
                    value={formCondition}
                    onChange={(e) => setFormCondition(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white focus:border-rose-500 focus:outline-hidden"
                  >
                    <option value="Resellable">পুনর্বিক্রয়যোগ্য (Good / Stock Back)</option>
                    <option value="Damaged/Scrapped">নষ্ট / স্ক্র্যাপ (Scrapped/Loss)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold block">টাকা সমন্বয় পদ্ধতি (Settlement):</label>
                  <select
                    value={formPaymentMode}
                    onChange={(e) => setFormPaymentMode(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white focus:border-rose-500 focus:outline-hidden"
                  >
                    <option value="Cash Refund">নগদ ফেরত (Cash Refund)</option>
                    <option value="Adjusted to Due">বাকি হিসাবে সমন্বয় (Adjusted to Due)</option>
                    <option value="Credit Note">ক্রেডিট নোট ভাউচার (Credit Voucher)</option>
                  </select>
                </div>
              </div>

              {/* Calculations Box */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between items-center text-slate-300">
                  <span>মোট মালের মূল্য (Subtotal):</span>
                  <span className="font-mono font-bold">৳ {formatTaka(formSubtotal)}</span>
                </div>
                <div className="flex justify-between items-center text-rose-400">
                  <span>কর্তন / রিস্টকিং ফি (Deduction Fee):</span>
                  <input
                    type="number"
                    min="0"
                    value={formDeduction}
                    onChange={(e) => setFormDeduction(Number(e.target.value))}
                    className="w-28 bg-slate-800 border border-slate-700 rounded px-2 py-0.5 text-right font-mono text-white text-xs focus:border-rose-500 focus:outline-hidden"
                  />
                </div>
                <div className="flex justify-between items-center text-emerald-400 font-bold border-t border-slate-800 pt-1 text-sm">
                  <span>নিট ফেরতযোগ্য টাকা (Net Refund Amount):</span>
                  <span className="font-mono text-base">৳ {formatTaka(formNetRefund)}</span>
                </div>
              </div>

              {/* Remarks */}
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">মন্তব্য (Remarks / Notes):</label>
                <textarea
                  rows={2}
                  value={formRemarks}
                  onChange={(e) => setFormRemarks(e.target.value)}
                  placeholder="রিটার্ন সংক্রান্ত কোনো বিশেষ নোট..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:border-rose-500 focus:outline-hidden"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex justify-end gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors cursor-pointer"
                >
                  বাতিল (Cancel)
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg shadow-md transition-colors cursor-pointer"
                >
                  সংরক্ষণ করুন (Save Return)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINT RETURN VOUCHER MODAL */}
      {activePrintRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-white text-slate-900 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-2">
              <span className="text-xs font-bold text-rose-800 uppercase tracking-wider">
                Official Credit Note / Return Voucher
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  onClick={() => setActivePrintRecord(null)}
                  className="text-slate-500 hover:text-slate-800 p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Voucher Body */}
            <div className="border border-slate-300 p-4 rounded-lg text-xs space-y-3">
              <div className="text-center border-b pb-2">
                <h2 className="text-base font-black uppercase text-slate-950 font-serif">
                  {companyProfile.name}
                </h2>
                <h3 className="text-xs font-bold text-slate-700">{companyProfile.bengaliName}</h3>
                <p className="text-[10px] text-slate-500">{companyProfile.address} | Phone: {companyProfile.phone}</p>
                <div className="mt-2 inline-block bg-rose-800 text-white px-3 py-0.5 rounded text-[10px] font-bold">
                  {activePrintRecord.type === 'Sales Return' ? 'বিক্রয় ফেরত ও ক্রেডিট নোট (SALES RETURN)' : 'ক্রয় ফেরত ভাউচার (PURCHASE RETURN)'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500 block">Voucher No:</span>
                  <strong className="font-mono text-rose-800">{activePrintRecord.returnNo}</strong>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block">Date:</span>
                  <strong className="font-mono">{activePrintRecord.date}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Party Name:</span>
                  <strong className="text-slate-900">{activePrintRecord.partyName}</strong>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block">Ref Invoice:</span>
                  <strong className="font-mono">{activePrintRecord.referenceInvoiceNo || '-'}</strong>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-[10px] border-collapse border border-slate-300 mt-2">
                <thead>
                  <tr className="bg-slate-100 font-bold border-b border-slate-300">
                    <th className="p-1 border border-slate-300 text-left">Item Description</th>
                    <th className="p-1 border border-slate-300 text-center w-12">Qty</th>
                    <th className="p-1 border border-slate-300 text-right w-16">Rate (৳)</th>
                    <th className="p-1 border border-slate-300 text-right w-20">Amount (৳)</th>
                  </tr>
                </thead>
                <tbody>
                  {activePrintRecord.items.map((it, idx) => (
                    <tr key={idx} className="border-b border-slate-200">
                      <td className="p-1 border border-slate-200">{it.description}</td>
                      <td className="p-1 border border-slate-200 text-center font-mono">{it.quantity} {it.unit}</td>
                      <td className="p-1 border border-slate-200 text-right font-mono">{formatTaka(it.unitPrice)}</td>
                      <td className="p-1 border border-slate-200 text-right font-mono font-bold">{formatTaka(it.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals */}
              <div className="pt-2 border-t border-slate-300 space-y-1 text-right text-[11px]">
                <div>
                  <span className="text-slate-500">Gross Item Value: </span>
                  <strong className="font-mono">৳ {formatTaka(activePrintRecord.totalAmount)}</strong>
                </div>
                {activePrintRecord.deductionAmount > 0 && (
                  <div className="text-rose-700">
                    <span>Deduction Fee: </span>
                    <strong className="font-mono">-৳ {formatTaka(activePrintRecord.deductionAmount)}</strong>
                  </div>
                )}
                <div className="text-sm font-bold text-slate-950 border-t pt-1">
                  <span>Net Refund / Credit Amount: </span>
                  <strong className="font-mono text-emerald-700">৳ {formatTaka(activePrintRecord.netRefundAmount)}</strong>
                </div>
                <div className="text-[10px] text-slate-600">
                  <span>Settlement: <strong>{activePrintRecord.paymentMode}</strong> ({activePrintRecord.reason})</span>
                </div>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-8 pt-8 text-center text-[9px] text-slate-600">
                <div>
                  <div className="border-b border-slate-400 mb-1" />
                  <span>Customer / Receiver Signature</span>
                </div>
                <div>
                  <div className="border-b border-slate-400 mb-1" />
                  <span>Authorized Signature (HR Technology)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
