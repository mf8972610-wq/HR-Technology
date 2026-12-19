import React, { useState, useEffect, useMemo } from 'react';
import { Sale } from '../types';
import {
  FileSpreadsheet,
  Plus,
  Trash2,
  Search,
  CheckCircle2,
  Clock,
  Eye,
  Printer,
  X,
  Package,
  MapPin,
  Phone,
  User,
  Calendar,
  ShieldCheck,
  Server,
  Cloud,
  Info,
} from 'lucide-react';
import { SalesInvoiceModal } from './SalesInvoiceModal';
import {
  EnrichedSale,
  archiveInvoiceToServerAndMaster,
  deleteFromNewInvoiceOnly,
  getMasterInvoiceList,
  getWorkingNewInvoices,
  syncMasterInvoicesWithServer,
} from '../lib/invoiceStore';

interface SalesModuleProps {
  activeDatabaseName: string;
  bengaliCompanyName?: string;
  companyAddress?: string;
  companyPhone?: string;
  onCreateInvoiceClick?: () => void;
  onOpenServerControl?: () => void;
  refreshKey?: number;
  mode?: 'newInvoice' | 'invoiceList';
}

export const SalesModule: React.FC<SalesModuleProps> = ({
  activeDatabaseName,
  bengaliCompanyName = 'HR Technology',
  companyAddress = '',
  companyPhone = '',
  onCreateInvoiceClick,
  onOpenServerControl,
  refreshKey = 0,
  mode = 'invoiceList',
}) => {
  const [sales, setSales] = useState<EnrichedSale[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Paid' | 'Unpaid'>('ALL');
  const [selectedInvoiceForView, setSelectedInvoiceForView] = useState<EnrichedSale | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [serverConnected, setServerConnected] = useState<boolean | null>(null);

  const loadSalesFromStorage = () => {
    try {
      const list = mode === 'newInvoice' ? getWorkingNewInvoices() : getMasterInvoiceList();
      setSales(list);
    } catch (e) {
      console.error('Error loading sales', e);
      setSales([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSalesFromStorage();
    if (mode === 'invoiceList') {
      syncMasterInvoicesWithServer()
        .then((res) => {
          setServerConnected(res.connected);
          setSales(res.invoices);
        })
        .catch(() => {
          setServerConnected(false);
        });
    }
  }, [activeDatabaseName, refreshKey, mode]);

  useEffect(() => {
    const handleTriggerNewSale = () => {
      if (onCreateInvoiceClick) {
        onCreateInvoiceClick();
      } else {
        setIsModalOpen(true);
      }
    };
    const handleStorageSync = () => {
      loadSalesFromStorage();
    };
    window.addEventListener('trigger-new-sale', handleTriggerNewSale);
    window.addEventListener('storage', handleStorageSync);
    return () => {
      window.removeEventListener('trigger-new-sale', handleTriggerNewSale);
      window.removeEventListener('storage', handleStorageSync);
    };
  }, [activeDatabaseName, onCreateInvoiceClick, mode]);

  const handleSaveSale = (newSale: Sale) => {
    try {
      const saved = localStorage.getItem('astgd_sales');
      const allSales: Sale[] = saved ? JSON.parse(saved) : [];
      localStorage.setItem('astgd_sales', JSON.stringify([newSale, ...allSales]));
      void archiveInvoiceToServerAndMaster(newSale);
      loadSalesFromStorage();
    } catch (e) {
      console.error('Failed saving sale', e);
    }
    setIsModalOpen(false);
  };

  const handleDeleteFromNewInvoice = (saleToDelete: EnrichedSale) => {
    if (mode !== 'newInvoice') return;
    deleteFromNewInvoiceOnly(saleToDelete);
    if (selectedInvoiceForView?.id === saleToDelete.id) {
      setSelectedInvoiceForView(null);
    }
    loadSalesFromStorage();
    setNoticeMsg(
      `মেমো #${saleToDelete.invoiceNo} শুধুমাত্র New Invoice তালিকা থেকে সরানো হয়েছে। Invoice List ও মূল সার্ভারে এটি স্থায়ীভাবে সংরক্ষিত আছে।`
    );
    setTimeout(() => setNoticeMsg(null), 5000);
  };

  const handleOpenNewInvoice = () => {
    if (onCreateInvoiceClick) {
      onCreateInvoiceClick();
    } else {
      setIsModalOpen(true);
    }
  };

  const filteredSales = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sales.filter((s) => {
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (!q) return true;
      const itemMatch = s.items?.some(
        (it) =>
          (it.description && it.description.toLowerCase().includes(q)) ||
          (it.modelNo && it.modelNo.toLowerCase().includes(q)) ||
          (it.serialNo && it.serialNo.toLowerCase().includes(q)) ||
          (it.rackNo && it.rackNo.toLowerCase().includes(q))
      );
      return (
        s.invoiceNo.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        (s.customerPhone && s.customerPhone.toLowerCase().includes(q)) ||
        (s.customerAddress && s.customerAddress.toLowerCase().includes(q)) ||
        (s.rackTableNo && s.rackTableNo.toLowerCase().includes(q)) ||
        Boolean(itemMatch)
      );
    });
  }, [sales, searchQuery, statusFilter]);

  const totalSalesAmount = useMemo(
    () => filteredSales.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0),
    [filteredSales]
  );

  const totalPaidAmount = useMemo(
    () => filteredSales.reduce((sum, item) => sum + Number(item.paidAmount || 0), 0),
    [filteredSales]
  );

  const totalDueAmount = useMemo(
    () => filteredSales.reduce((sum, item) => sum + Number(item.dueAmount || 0), 0),
    [filteredSales]
  );

  if (loading) {
    return (
      <div className="min-h-[740px] flex items-center justify-center bg-slate-50 rounded-xl border border-slate-200 p-12 text-center text-slate-500">
        Loading sales data...
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-[760px] lg:min-h-[82vh] rounded-xl overflow-hidden border border-slate-200">
      {/* Header */}
      <div className="bg-white border-b border-slate-300 px-6 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <FileSpreadsheet className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold text-slate-800 leading-tight">
                {mode === 'newInvoice'
                  ? 'New Invoice & Working Bills (নতুন ইনভয়েস)'
                  : 'All Created Invoices — Server Archive (স্থায়ী ইনভয়েস তালিকা)'}
              </h2>
              {mode === 'invoiceList' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>সুরক্ষিত স্থায়ী রেকর্ড</span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 flex-wrap">
              <span>
                {mode === 'newInvoice'
                  ? 'এখান থেকে কোনো ইনভয়েস ডিলিট করলেও Invoice List বা সার্ভার থেকে ডিলিট হবে না'
                  : 'সকল তৈরিকৃত ইনভয়েস · এখান থেকে ডিলিট করার অপশন নেই (শুধুমাত্র সার্ভার / মূল অংশ থেকে ডিলিট করা যাবে)'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-bold text-emerald-700">
                মোট {sales.length} টি ইনভয়েস
              </span>
              {mode === 'invoiceList' && serverConnected !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      serverConnected ? 'text-emerald-700' : 'text-amber-600'
                    }`}
                  >
                    <Cloud className="w-3.5 h-3.5" />
                    <span>{serverConnected ? 'সার্ভার সিঙ্কড' : 'লোকাল আর্কাইভ সক্রিয়'}</span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filter */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-semibold">
            {(['ALL', 'Paid', 'Unpaid'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                  statusFilter === st
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st === 'ALL' ? 'সকল' : st === 'Paid' ? 'পরিশোধিত' : 'বাকি (Due)'}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="মেমো নং, গ্রাহক, মডেল, SN বা র‍্যাক খুঁজুন..."
              className="pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 w-56 sm:w-64"
            />
          </div>

          {mode === 'invoiceList' && onOpenServerControl && (
            <button
              type="button"
              onClick={onOpenServerControl}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-900 text-amber-300 rounded-lg text-xs font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="সার্ভার বা মূল অংশ (Setup > ডাটাবেজ কন্ট্রোল) থেকে স্থায়ী ডিলিট করুন"
            >
              <Server className="w-3.5 h-3.5" />
              <span>সার্ভার / মূল অংশ</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenNewInvoice}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন ইনভয়েস (New Invoice)</span>
          </button>
        </div>
      </div>

      {/* Info Notice Banner after deleting from New Invoice */}
      {noticeMsg && (
        <div className="mx-6 mt-4 px-4 py-2.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-xs font-medium flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{noticeMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setNoticeMsg(null)}
            className="text-amber-700 hover:text-amber-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Summary Bar */}
      {sales.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-6 pt-4 shrink-0">
          <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5 shadow-2xs">
            <span className="text-[11px] font-semibold text-slate-500 block">মোট ইনভয়েস সংখ্যা</span>
            <strong className="text-lg font-mono font-bold text-slate-900">
              {filteredSales.length} টি
            </strong>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5 shadow-2xs">
            <span className="text-[11px] font-semibold text-slate-500 block">মোট বিক্রয় বিল</span>
            <strong className="text-lg font-mono font-bold text-slate-900">
              ৳ {totalSalesAmount.toLocaleString()}
            </strong>
          </div>
          <div className="bg-white border border-emerald-200 rounded-lg px-4 py-2.5 shadow-2xs">
            <span className="text-[11px] font-semibold text-emerald-700 block">মোট জমা / নগদ আদায়</span>
            <strong className="text-lg font-mono font-bold text-emerald-700">
              ৳ {totalPaidAmount.toLocaleString()}
            </strong>
          </div>
          <div className="bg-white border border-rose-200 rounded-lg px-4 py-2.5 shadow-2xs">
            <span className="text-[11px] font-semibold text-rose-700 block">মোট অবশিষ্ট বকেয়া</span>
            <strong className="text-lg font-mono font-bold text-rose-700">
              ৳ {totalDueAmount.toLocaleString()}
            </strong>
          </div>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 flex flex-col overflow-auto p-6 pt-4">
        {sales.length === 0 ? (
          <div className="flex-1 min-h-[560px] flex flex-col items-center justify-center text-center p-12 bg-white rounded-lg border border-slate-200">
            <FileSpreadsheet className="w-12 h-12 text-slate-300 mb-4" />
            <p className="text-base font-medium text-slate-600">
              {mode === 'newInvoice'
                ? 'New Invoice তালিকায় কোনো ইনভয়েস নেই।'
                : 'এখনো কোনো বিক্রয় ইনভয়েস তৈরি করা হয়নি। (No invoices found)'}
            </p>
            <p className="text-sm text-slate-400 mt-1.5 max-w-md">
              নতুন বিক্রয় মেমো বা কাস্টমার ইনভয়েস তৈরি করলে সেটি স্বয়ংক্রিয়ভাবে Invoice List ও সার্ভারে স্থায়ীভাবে সংরক্ষিত হবে।
            </p>
            <button
              type="button"
              onClick={handleOpenNewInvoice}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন ইনভয়েস তৈরি করুন (New Invoice)</span>
            </button>
          </div>
        ) : (
          <div className="flex-1 min-h-[560px] bg-white rounded-lg border border-slate-200 flex flex-col justify-between overflow-hidden shadow-2xs">
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-xs sm:text-sm text-left border-collapse">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 text-xs">
                  <tr>
                    <th className="py-3 px-4 font-bold whitespace-nowrap"># মেমো / ইনভয়েস নং</th>
                    <th className="py-3 px-4 font-bold whitespace-nowrap">তারিখ</th>
                    <th className="py-3 px-4 font-bold">কাস্টমারের তথ্য</th>
                    <th className="py-3 px-4 font-bold">পণ্য / মডেল / সিরিয়াল / র‍্যাক</th>
                    <th className="py-3 px-4 font-bold text-right whitespace-nowrap">মোট বিল</th>
                    <th className="py-3 px-4 font-bold text-right whitespace-nowrap">জমা / বাকি</th>
                    <th className="py-3 px-4 font-bold whitespace-nowrap">স্ট্যাটাস</th>
                    <th className="py-3 px-4 font-bold text-center whitespace-nowrap">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSales.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => setSelectedInvoiceForView(s)}
                      className="hover:bg-emerald-50/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono tabular-nums font-bold text-emerald-700 whitespace-nowrap">
                        <div>{s.invoiceNo}</div>
                        {s.rackTableNo && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-semibold">
                            র‍্যাক/টেবিল: {s.rackTableNo}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap text-xs">
                        {s.date}
                      </td>
                      <td className="py-3 px-4 text-slate-800">
                        <div className="font-semibold text-slate-900">{s.customerName}</div>
                        {(s.customerPhone || s.customerAddress) && (
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {s.customerPhone}
                            {s.customerPhone && s.customerAddress ? ' · ' : ''}
                            {s.customerAddress}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 max-w-xs">
                        <div className="font-medium text-slate-800 truncate">
                          {s.items && s.items.length > 0
                            ? `${s.items[0].description}${s.items.length > 1 ? ` (+${s.items.length - 1} টি আরও)` : ''}`
                            : 'বিক্রয় চালান'}
                        </div>
                        {s.items && s.items.length > 0 && (s.items[0].modelNo || s.items[0].serialNo) && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {s.items[0].modelNo && (
                              <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-mono">
                                M: {s.items[0].modelNo}
                              </span>
                            )}
                            {s.items[0].serialNo && (
                              <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded text-[10px] font-mono">
                                SN: {s.items[0].serialNo}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                        ৳ {Number(s.totalAmount || 0).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap text-xs">
                        <div className="text-emerald-700 font-semibold">
                          জমা: ৳{Number(s.paidAmount || 0).toLocaleString()}
                        </div>
                        {Number(s.dueAmount || 0) > 0 && (
                          <div className="text-rose-600 font-bold">
                            বাকি: ৳{Number(s.dueAmount || 0).toLocaleString()}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {s.status === 'Paid' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                            <span>Paid</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock className="w-3 h-3 shrink-0" />
                            <span>{s.status}</span>
                          </span>
                        )}
                      </td>
                      <td
                        className="py-3 px-4 text-center whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedInvoiceForView(s)}
                            className="px-2 py-1 text-sky-700 bg-sky-50 hover:bg-sky-600 hover:text-white rounded border border-sky-200 text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1"
                            title="বিস্তারিত দেখুন ও প্রিন্ট করুন"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>দেখুন</span>
                          </button>

                          {/* Delete is ONLY allowed in New Invoice view (and NEVER deletes from Invoice List / Server) */}
                          {mode === 'newInvoice' && (
                            <button
                              type="button"
                              onClick={() => handleDeleteFromNewInvoice(s)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors cursor-pointer"
                              title="শুধুমাত্র New Invoice তালিকা থেকে সরান (Invoice List ও সার্ভারে সুরক্ষিত থাকবে)"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredSales.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-16 text-center text-slate-500">
                        অনুসন্ধান অনুযায়ী কোনো ইনভয়েস পাওয়া যায়নি।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-600">
              <div className="flex items-center gap-2 font-mono tabular-nums text-xs">
                <span>মোট প্রদর্শিত ইনভয়েস: {filteredSales.length} টি</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-slate-600 font-medium">সর্বমোট বিল (Total):</span>
                <strong className="font-mono tabular-nums text-base font-bold text-slate-900">
                  ৳ {totalSalesAmount.toLocaleString()}
                </strong>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Invoice Detail & Print Preview Modal */}
      {selectedInvoiceForView && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-3 sm:p-6">
          <div className="bg-white text-slate-900 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-300">
            <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between print:hidden">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-bold">
                    ইনভয়েস বিস্তারিত — মেমো #{selectedInvoiceForView.invoiceNo}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    তারিখ: {selectedInvoiceForView.date} • {selectedInvoiceForView.customerName}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>প্রিন্ট করুন</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedInvoiceForView(null)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
              {/* Printable Invoice Header */}
              <div className="text-center border-b border-slate-300 pb-4">
                <h2 className="text-xl font-black text-slate-900">{bengaliCompanyName}</h2>
                <div className="text-xs font-semibold text-slate-600 mt-0.5">{activeDatabaseName}</div>
                {(companyAddress || companyPhone) && (
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {companyAddress} {companyPhone ? `• ফোন: ${companyPhone}` : ''}
                  </div>
                )}
                <div className="inline-block mt-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold">
                  বিক্রয় মেমো / ইনভয়েস #{selectedInvoiceForView.invoiceNo}
                </div>
              </div>

              {/* Meta grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-800 font-bold">
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    <span>গ্রাহক: {selectedInvoiceForView.customerName}</span>
                  </div>
                  {selectedInvoiceForView.customerPhone && (
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{selectedInvoiceForView.customerPhone}</span>
                    </div>
                  )}
                  {selectedInvoiceForView.customerAddress && (
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{selectedInvoiceForView.customerAddress}</span>
                    </div>
                  )}
                </div>
                <div className="space-y-1 sm:text-right">
                  <div className="flex sm:justify-end items-center gap-1.5 font-mono text-slate-800 font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>তারিখ: {selectedInvoiceForView.date}</span>
                  </div>
                  {selectedInvoiceForView.rackTableNo && (
                    <div className="flex sm:justify-end items-center gap-1.5 text-amber-800 font-semibold">
                      <Package className="w-3.5 h-3.5 text-amber-600" />
                      <span>র‍্যাক / টেবিল নং: {selectedInvoiceForView.rackTableNo}</span>
                    </div>
                  )}
                  <div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        selectedInvoiceForView.status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      স্ট্যাটাস: {selectedInvoiceForView.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="overflow-x-auto border border-slate-300 rounded-lg">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-100 text-slate-800 border-b border-slate-300">
                    <tr>
                      <th className="p-2.5 border-r border-slate-200">#</th>
                      <th className="p-2.5 border-r border-slate-200">পণ্যের বিবরণ</th>
                      <th className="p-2.5 border-r border-slate-200">মডেল নং</th>
                      <th className="p-2.5 border-r border-slate-200">সিরিয়াল নং (SN)</th>
                      <th className="p-2.5 border-r border-slate-200">র‍্যাক/টেবিল</th>
                      <th className="p-2.5 border-r border-slate-200 text-right">পরিমাণ</th>
                      <th className="p-2.5 border-r border-slate-200 text-right">দর</th>
                      <th className="p-2.5 text-right">মোট টাকা</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(selectedInvoiceForView.items || []).map((item, idx) => (
                      <tr key={idx}>
                        <td className="p-2.5 border-r border-slate-200 font-mono text-slate-500">{idx + 1}</td>
                        <td className="p-2.5 border-r border-slate-200 font-semibold text-slate-900">
                          {item.description}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 font-mono text-slate-700">
                          {item.modelNo || '—'}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 font-mono text-slate-700">
                          {item.serialNo || '—'}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 text-slate-700">
                          {item.rackNo || selectedInvoiceForView.rackTableNo || '—'}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 text-right font-mono">
                          {item.quantity}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 text-right font-mono">
                          ৳{Number(item.unitPrice || 0).toLocaleString()}
                        </td>
                        <td className="p-2.5 text-right font-mono font-bold text-slate-900">
                          ৳{(Number(item.quantity || 1) * Number(item.unitPrice || 0)).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Breakdown */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pt-2">
                <div className="text-xs text-slate-500 max-w-sm">
                  {selectedInvoiceForView.notes && (
                    <div>
                      <strong className="text-slate-700">নোট:</strong> {selectedInvoiceForView.notes}
                    </div>
                  )}
                </div>
                <div className="w-full sm:w-64 bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                  {Number(selectedInvoiceForView.discountPercent || 0) > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>ডিসকাউন্ট ({Number(selectedInvoiceForView.discountPercent)}%):</span>
                      <span className="font-mono">
                        - ৳{Number(selectedInvoiceForView.discountAmount || 0).toLocaleString()}
                      </span>
                    </div>
                  )}
                  {Number(selectedInvoiceForView.lessAmount || 0) > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>লেস (Less ৳):</span>
                      <span className="font-mono">
                        - ৳{Number(selectedInvoiceForView.lessAmount).toLocaleString()}
                      </span>
                    </div>
                  )}
                  {Number(selectedInvoiceForView.discount || 0) > 0 &&
                    !selectedInvoiceForView.discountPercent &&
                    !selectedInvoiceForView.lessAmount && (
                      <div className="flex justify-between text-slate-600">
                        <span>ডিসকাউন্ট (Discount):</span>
                        <span className="font-mono">
                          - ৳{Number(selectedInvoiceForView.discount).toLocaleString()}
                        </span>
                      </div>
                    )}
                  <div className="flex justify-between font-bold text-slate-900 text-sm border-b border-slate-200 pb-1.5">
                    <span>সর্বমোট বিল:</span>
                    <span className="font-mono">৳{Number(selectedInvoiceForView.totalAmount || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>নগদ জমা / আদায়:</span>
                    <span className="font-mono">৳{Number(selectedInvoiceForView.paidAmount || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-rose-700 font-bold">
                    <span>অবশিষ্ট বকেয়া:</span>
                    <span className="font-mono">৳{Number(selectedInvoiceForView.dueAmount || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <SalesInvoiceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveSale}
        activeDatabaseName={activeDatabaseName}
      />
    </div>
  );
};
