import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  ArrowLeft,
  Printer,
  Download,
  Plus,
  Search,
  Calendar,
  DollarSign,
  FileText,
  User,
  Phone,
  MapPin,
  TrendingUp,
  Receipt,
  BookOpen,
  Filter,
  CheckCircle2,
  ChevronDown,
  Layers,
  Sparkles,
  RefreshCw,
  Building2,
} from "lucide-react";
import { CustomerItem } from "./apps/HRApp";
import { CompanyProfile } from "../types";
import { getMasterInvoiceList } from "../lib/invoiceStore";

export type LedgerViewMode = "prismParty" | "memoGoods" | "glassLedger";

export interface LedgerTransaction {
  id: string;
  date: string;
  voucherNo: string;
  particular: string;
  account: string;
  otherAccount: string;
  description: string;
  goods: string;
  weightMT?: number;
  grossSales?: number;
  offerAmount?: number;
  debit: number; // Bill / Sales
  returnAmount?: number;
  credit: number; // Deposit / Collection / Incentive
  otherCredit?: number;
  balance: number; // Running balance
  remark?: string;
  commissionInfo?: string;
  paymentMethod?: string;
  source: "sale" | "payment" | "return" | "historical" | "opening";
}

interface CustomerLedgerViewProps {
  customer: CustomerItem;
  customers: CustomerItem[];
  companyProfile?: CompanyProfile;
  onSelectCustomer: (cust: CustomerItem) => void;
  onBack: () => void;
  onRecordPayment?: (cust: CustomerItem) => void;
  onNewInvoice?: (cust: CustomerItem) => void;
}

export const CustomerLedgerView: React.FC<CustomerLedgerViewProps> = ({
  customer,
  customers,
  companyProfile,
  onSelectCustomer,
  onBack,
  onRecordPayment,
  onNewInvoice,
}) => {
  const [viewMode, setViewMode] = useState<LedgerViewMode>("prismParty");
  const [fromDate, setFromDate] = useState<string>("2025-01-01");
  const [toDate, setToDate] = useState<string>("2026-12-31");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState<boolean>(false);
  const [storageRevision, setStorageRevision] = useState<number>(0);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onSync = () => setStorageRevision((r) => r + 1);
    window.addEventListener("storage", onSync);
    return () => window.removeEventListener("storage", onSync);
  }, []);

  // Default company metadata
  const compName = companyProfile?.name || "HR Technology";
  const compBengali = companyProfile?.bengaliName || "HR Technology";
  const compAddress = companyProfile?.address || "Vodra More, Station Road, Rajshahi";
  const compPhone = companyProfile?.phone || "01716-334058";

  // Customer Code derived deterministically from customer id
  const customerCode = useMemo(() => {
    if (customer.id === "cust-1") return "0567";
    if (customer.id === "cust-2") return "0412";
    if (customer.id === "cust-3") return "0891";
    const num = customer.id.replace(/\D/g, "");
    return num ? num.slice(-4).padStart(4, "0") : "0001";
  }, [customer.id]);

  // Collate strictly REAL transactions for this specific customer (Sales + Receipts + Returns + True Opening Balance)
  const allTransactions = useMemo<LedgerTransaction[]>(() => {
    const list: Omit<LedgerTransaction, "balance">[] = [];

    const normalizeStr = (v?: string) => (v || "").trim().toLowerCase();
    const normalizePhone = (v?: string) => (v || "").replace(/[^0-9]/g, "");
    const custNameNorm = normalizeStr(customer.name);
    const custBnNorm = normalizeStr(customer.bengaliName);
    const custPhoneNorm = normalizePhone(customer.phone);
    const hasValidCustPhone =
      custPhoneNorm.length >= 6 &&
      custPhoneNorm !== "01700000000" &&
      custPhoneNorm !== "00000000";

    const matchesCustomer = (name?: string, phone?: string, id?: string): boolean => {
      if (id && id === customer.id) return true;
      const n = normalizeStr(name);
      if (n && ((custNameNorm && n === custNameNorm) || (custBnNorm && n === custBnNorm))) {
        return true;
      }
      const p = normalizePhone(phone);
      if (hasValidCustPhone && p && p === custPhoneNorm) {
        return true;
      }
      return false;
    };

    let sumTrackedDebit = 0;
    let sumTrackedCredit = 0;

    // 1. Load ALL customer sales/invoices from Master Invoice Store (merges astgd_master_invoices, astgd_sales & sales_history)
    try {
      const masterSales = getMasterInvoiceList();
      masterSales.forEach((s, idx) => {
        if (!matchesCustomer(s.customerName, s.customerPhone)) return;

        const memoStr = s.invoiceNo || `M-${1000 + idx}`;
        const total = Number(s.totalAmount || 0);
        const paidAtInvoice = Number(
          s.paidAmount !== undefined
            ? s.paidAmount
            : s.status === "Paid"
              ? total
              : 0
        );
        const grossBeforeDiscount =
          total + Number(s.discountAmount || 0) + Number(s.lessAmount || 0) + Number(s.discount || 0);
        const offerAmt = Number(s.discountAmount || 0) + Number(s.lessAmount || 0) || Number(s.discount || 0);

        const itemSummary =
          s.items && s.items.length > 0
            ? s.items
                .map((it) => {
                  const qtyLabel = `${it.quantity || 1} pcs`;
                  const modelTag = it.modelNo ? ` [M:${it.modelNo}]` : "";
                  const snTag = it.serialNo ? ` [SN:${it.serialNo}]` : "";
                  return `${it.description || "Item"}${modelTag}${snTag} (${qtyLabel} × ৳${Number(it.unitPrice || 0).toLocaleString()})`;
                })
                .join(", ")
            : "Sales Invoice";

        const firstGoods =
          s.items && s.items.length > 0
            ? `${s.items[0].description}${s.items.length > 1 ? ` (+${s.items.length - 1})` : ""}`
            : "Sales Goods";

        const discountParts: string[] = [];
        if (s.discountPercent && s.discountPercent > 0) {
          discountParts.push(`Discount ${s.discountPercent}% (-৳${Number(s.discountAmount || 0).toLocaleString()})`);
        }
        if (s.lessAmount && s.lessAmount > 0) {
          discountParts.push(`Less -৳${Number(s.lessAmount).toLocaleString()}`);
        }
        const remarkStr =
          discountParts.length > 0
            ? discountParts.join(", ")
            : s.rackTableNo
              ? `Rack: ${s.rackTableNo}`
              : s.status;

        sumTrackedDebit += total;
        list.push({
          id: `sale-${s.id || idx}`,
          date: s.date || new Date().toISOString().split("T")[0],
          voucherNo: memoStr,
          particular: "Sales Goods",
          account: "Account Receivable",
          otherAccount: "Income",
          description: itemSummary,
          goods: firstGoods,
          grossSales: grossBeforeDiscount > total ? grossBeforeDiscount : total,
          offerAmount: offerAmt > 0 ? offerAmt : 0,
          debit: total,
          credit: 0,
          remark: remarkStr || "Sales",
          commissionInfo: s.notes || (s.rackTableNo ? `Rack/Table: ${s.rackTableNo}` : "—"),
          source: "sale",
        });

        // If any amount was paid on this invoice (Cash / Deposit / Ledger)
        if (paidAtInvoice > 0) {
          sumTrackedCredit += paidAtInvoice;
          list.push({
            id: `sale-pay-${s.id || idx}`,
            date: s.date || new Date().toISOString().split("T")[0],
            voucherNo: `RCT-${memoStr}`,
            particular: "Invoice Collection",
            account: "Cash / Bank",
            otherAccount: "Account Receivable",
            description: `Cash / Deposit Collection — Memo #${memoStr}`,
            goods: "Cash Collection",
            debit: 0,
            credit: paidAtInvoice,
            remark: "Paid on Memo",
            commissionInfo: "Invoice Receipt",
            paymentMethod: "Cash",
            source: "payment",
          });
        }
      });
    } catch (e) {
      console.warn("Could not load invoices for customer ledger:", e);
    }

    // 2. Load customer due collections / payments from localStorage ("customer_payments")
    try {
      const rawPays = localStorage.getItem("customer_payments");
      if (rawPays) {
        const payments = JSON.parse(rawPays);
        if (Array.isArray(payments)) {
          payments.forEach((p: any, idx: number) => {
            if (!matchesCustomer(p.customerName, p.customerPhone, p.customerId)) return;
            const amt = Number(p.amount || 0);
            if (amt <= 0) return;

            const isBank =
              String(p.method || "").toLowerCase().includes("bank") ||
              String(p.method || "").toLowerCase().includes("bkash") ||
              String(p.method || "").toLowerCase().includes("nagad") ||
              String(p.method || "").toLowerCase().includes("online") ||
              String(p.method || "").includes("\u09AC\u09CD\u09AF\u09BE\u0982\u0995") ||
              String(p.method || "").includes("\u09AC\u09BF\u0995\u09BE\u09B6") ||
              String(p.method || "").includes("\u0985\u09A8\u09B2\u09BE\u0987\u09A8");

            sumTrackedCredit += amt;
            list.push({
              id: `cpay-${p.id || idx}`,
              date: p.date || new Date().toISOString().split("T")[0],
              voucherNo: p.voucherNo || `MR-${101 + idx}`,
              particular: "Payment Received",
              account: isBank ? (p.method || "Bank Collection") : "Cash in Hand",
              otherAccount: "Account Receivable",
              description: `${p.note || "Due payment received"}${p.method ? ` (${p.method})` : ""}`,
              goods: p.method || "Cash Collection",
              debit: 0,
              credit: amt,
              remark: "Collection",
              commissionInfo: p.method || "Money Receipt",
              paymentMethod: isBank ? "Bank" : "Cash",
              source: "payment",
            });
          });
        }
      }
    } catch (e) {
      console.warn("Could not load customer payments for ledger:", e);
    }

    // 3. Load customer product returns from localStorage ("astgd_product_returns")
    try {
      const rawReturns = localStorage.getItem("astgd_product_returns");
      if (rawReturns) {
        const returns = JSON.parse(rawReturns);
        if (Array.isArray(returns)) {
          returns.forEach((r: any, idx: number) => {
            if (!matchesCustomer(r.customerName, r.customerPhone)) return;
            const retAmt = Number(r.refundOrCreditAmount || r.amount || 0);
            if (retAmt <= 0) return;

            sumTrackedCredit += retAmt;
            const itemName = r.itemDescription || r.productName || "Returned Item";
            const reasonTxt = r.returnReason || r.reason || "Customer Return";

            list.push({
              id: `return-${r.id || idx}`,
              date: r.returnDate || r.date || new Date().toISOString().split("T")[0],
              voucherNo: r.returnNo || `RET-${idx + 101}`,
              particular: "Product Return",
              account: "Sales Return",
              otherAccount: "Account Receivable",
              description: `Product Return: ${itemName}${r.quantityReturned ? ` (${r.quantityReturned})` : ""} — ${reasonTxt}`,
              goods: itemName,
              debit: 0,
              returnAmount: retAmt,
              credit: retAmt,
              remark: r.actionType || "Return Credit",
              commissionInfo: r.invoiceNo ? `Ref Memo: ${r.invoiceNo}` : "Return",
              source: "return",
            });
          });
        }
      }
    } catch (e) {
      console.warn("Could not load local returns for ledger:", e);
    }

    // 4. Compute exact Opening Balance strictly from customer's untracked historical balance (if any), else 0
    const untrackedBilled = Math.max(0, Number(customer.totalBilled || 0) - sumTrackedDebit);
    const untrackedPaid = Math.max(0, Number(customer.totalPaid || 0) - sumTrackedCredit);
    let openingBalance = Math.max(0, untrackedBilled - untrackedPaid);
    if (openingBalance === 0 && sumTrackedDebit === 0 && sumTrackedCredit === 0 && Number(customer.dueAmount || 0) > 0) {
      openingBalance = Number(customer.dueAmount);
    }

    // Sort all real transactions chronologically (Debit bills before same-day receipts)
    list.sort((a, b) => {
      const tA = new Date(a.date).getTime() || 0;
      const tB = new Date(b.date).getTime() || 0;
      if (tA !== tB) return tA - tB;
      const orderWeight = (src: LedgerTransaction["source"]) =>
        src === "sale" ? 1 : src === "return" ? 2 : 3;
      return orderWeight(a.source) - orderWeight(b.source);
    });

    // Calculate accurate running balance starting from Opening Balance
    let currentBalance = openingBalance;
    const finalTransactions: LedgerTransaction[] = [
      {
        id: "ledger-opening-balance",
        date: fromDate || "2025-01-01",
        voucherNo: "OPENING",
        particular: "Opening Balance",
        account: "Account Receivable",
        otherAccount: "Previous Balance",
        description: `Brought Forward Opening Balance for ${customer.name}`,
        goods: "Opening Ledger",
        debit: 0,
        credit: 0,
        balance: currentBalance,
        remark: "Opening",
        source: "opening",
      },
    ];

    list.forEach((tx) => {
      const debitVal = Number(tx.debit || 0);
      const creditVal = Number(tx.credit || 0);
      currentBalance = currentBalance + debitVal - creditVal;

      finalTransactions.push({
        ...tx,
        balance: currentBalance,
      });
    });

    return finalTransactions;
  }, [customer, fromDate, storageRevision]);

  // Filter transactions by date range and search query
  const filteredTransactions = useMemo(() => {
    return allTransactions.filter((tx) => {
      // Date filter
      if (tx.source !== "opening") {
        if (fromDate && tx.date < fromDate) return false;
        if (toDate && tx.date > toDate) return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          tx.voucherNo.toLowerCase().includes(q) ||
          tx.particular.toLowerCase().includes(q) ||
          tx.description.toLowerCase().includes(q) ||
          tx.goods.toLowerCase().includes(q) ||
          (tx.remark && tx.remark.toLowerCase().includes(q)) ||
          (tx.commissionInfo && tx.commissionInfo.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });
  }, [allTransactions, fromDate, toDate, searchQuery]);

  // Summary Metrics computed strictly from real transactions
  const summary = useMemo(() => {
    let opening = 0;
    let totalDebit = 0;
    let totalCredit = 0;
    let totalReturn = 0;
    let totalWeightMT = 0;
    let totalGrossSales = 0;
    let totalOfferAmount = 0;
    let totalBankCredit = 0;
    let totalOtherCredit = 0;

    const opRow = allTransactions.find((t) => t.source === "opening");
    if (opRow) opening = opRow.balance;

    filteredTransactions.forEach((tx) => {
      if (tx.source !== "opening") {
        totalDebit += tx.debit || 0;
        totalCredit += tx.credit || 0;
        totalReturn += tx.returnAmount || 0;
        totalWeightMT += tx.weightMT || 0;
        totalGrossSales += tx.grossSales || tx.debit || 0;
        totalOfferAmount += tx.offerAmount || 0;
        if (tx.paymentMethod?.includes("Bank") || tx.account.includes("Bank")) {
          totalBankCredit += tx.credit || 0;
        } else {
          totalOtherCredit += tx.credit || 0;
        }
      }
    });

    const closingBalance =
      filteredTransactions.length > 0
        ? filteredTransactions[filteredTransactions.length - 1].balance
        : opening;

    return {
      opening,
      totalDebit,
      totalCredit,
      totalReturn,
      totalWeightMT,
      totalGrossSales,
      totalOfferAmount,
      totalBankCredit,
      totalOtherCredit,
      closingBalance,
      totalEntries: filteredTransactions.length,
    };
  }, [allTransactions, filteredTransactions]);

  // Format currency with standard parentheses for negative
  const formatBalance = (val: number) => {
    if (val < 0) {
      return `(${Math.abs(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`;
    }
    return val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const headers = ["Date", "Voucher", "Particular", "Goods", "Debit", "Credit", "Balance", "Remark"];
    const rows = filteredTransactions.map((tx) => [
      tx.date,
      `"${tx.voucherNo}"`,
      `"${tx.particular}"`,
      `"${tx.goods}"`,
      tx.debit || 0,
      tx.credit || 0,
      tx.balance || 0,
      `"${tx.remark || ""}"`,
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Customer_Ledger_${customer.name.replace(/\s+/g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Top Navigation & Action Toolbar (Screen Only) */}
      <div className="print:hidden bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        {/* Left: Back & Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold flex items-center gap-2 border border-slate-700 transition-all cursor-pointer shadow-sm active:scale-95"
            title="Back to customer list"
          >
            <ArrowLeft size={16} className="text-amber-400" />
            <span>Back to Customers</span>
          </button>

          <div className="hidden sm:block h-6 w-px bg-slate-800" />

          {/* Customer Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setCustomerDropdownOpen(!customerDropdownOpen)}
              className="flex items-center gap-2 px-3.5 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-xl text-xs font-bold text-amber-300 transition-all cursor-pointer"
            >
              <User size={15} className="text-amber-400" />
              <span className="max-w-[200px] truncate">{customer.name}</span>
              <ChevronDown size={14} className="text-amber-400" />
            </button>

            {customerDropdownOpen && (
              <div className="absolute left-0 mt-2 w-72 bg-slate-950 border border-slate-700 rounded-xl shadow-2xl z-50 py-2 max-h-72 overflow-y-auto">
                <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Select Customer ({customers.length})
                </div>
                {customers.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      onSelectCustomer(c);
                      setCustomerDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-slate-800 transition-colors ${
                      c.id === customer.id ? "bg-amber-500/20 text-amber-300 font-bold" : "text-slate-300"
                    }`}
                  >
                    <div>
                      <div className="truncate">{c.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{c.phone}</div>
                    </div>
                    {c.dueAmount > 0 && (
                      <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                        ৳{c.dueAmount.toLocaleString()}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* View Mode Selector Tabs (Matching the 3 uploaded images) */}
        <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setViewMode("prismParty")}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === "prismParty"
                ? "bg-amber-500 text-slate-950 shadow-md font-black"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Image 1: PrismERP Party Ledger (Date | Account | Voucher | Debit | Credit | Balance)"
          >
            <BookOpen size={13} />
            <span>Party Ledger (PrismERP)</span>
          </button>

          <button
            onClick={() => setViewMode("memoGoods")}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === "memoGoods"
                ? "bg-amber-500 text-slate-950 shadow-md font-black"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Image 3: Sadman Thai Aluminium Ledger (Date | Particular | Memo | Goods | Bill | Deposit | Balance)"
          >
            <Layers size={13} />
            <span>Item &amp; Memo Ledger</span>
          </button>

          <button
            onClick={() => setViewMode("glassLedger")}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === "glassLedger"
                ? "bg-amber-500 text-slate-950 shadow-md font-black"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Image 2: Glass Ledger (Date | Voucher | Weight MT | Sales | Collections | Closing Balance)"
          >
            <Receipt size={13} />
            <span>Material Ledger</span>
          </button>
        </div>

        {/* Right Actions: Print & Quick Entry */}
        <div className="flex items-center gap-2">
          {onRecordPayment && (
            <button
              onClick={() => onRecordPayment(customer)}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              title="Record new payment collection"
            >
              <Plus size={14} />
              <span>Receive Payment</span>
            </button>
          )}

          {onNewInvoice && (
            <button
              onClick={() => onNewInvoice(customer)}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              title="Create new sales invoice"
            >
              <Plus size={14} />
              <span>New Invoice</span>
            </button>
          )}

          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
            title="Export CSV"
          >
            <Download size={14} />
            <span className="hidden sm:inline">CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
            title="Print ledger on A4 or save as PDF"
          >
            <Printer size={15} />
            <span>Print Ledger</span>
          </button>
        </div>
      </div>

      {/* Filter and Date Range Controls (Screen Only) */}
      <div className="print:hidden bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Calendar size={14} className="text-amber-400" />
            <span className="font-bold">Date Range:</span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
            />
            <span className="text-slate-500 text-xs">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Quick Filter Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                setFromDate("2025-01-01");
                setToDate("2026-12-31");
              }}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
            >
              All Records
            </button>
            <button
              onClick={() => {
                setFromDate("2026-01-01");
                setToDate("2026-12-31");
              }}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
            >
              This Year (2026)
            </button>
            <button
              onClick={() => {
                setFromDate("2026-08-01");
                setToDate("2026-10-31");
              }}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Quarterly
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search voucher, memo, or item..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400 w-64"
          />
        </div>
      </div>

      {/* KPI Summary Cards (Screen Only) */}
      <div className="print:hidden grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] text-slate-400 block uppercase font-bold">Opening Balance</span>
          <strong className="text-sm sm:text-base font-mono text-slate-200">
            ৳{summary.opening.toLocaleString()}
          </strong>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] text-sky-400 block uppercase font-bold">Total Sales (Dr)</span>
          <strong className="text-sm sm:text-base font-mono text-sky-300">
            ৳{summary.totalDebit.toLocaleString()}
          </strong>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] text-emerald-400 block uppercase font-bold">Total Paid (Cr)</span>
          <strong className="text-sm sm:text-base font-mono text-emerald-300">
            ৳{summary.totalCredit.toLocaleString()}
          </strong>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] text-amber-400 block uppercase font-bold">Returns &amp; Discounts</span>
          <strong className="text-sm sm:text-base font-mono text-amber-300">
            ৳{summary.totalReturn.toLocaleString()}
          </strong>
        </div>

        <div className="col-span-2 sm:col-span-1 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 shadow-sm">
          <span className="text-[10px] text-amber-300 block uppercase font-bold">Closing Balance</span>
          <strong className="text-sm sm:text-base font-mono text-amber-400 font-bold">
            ৳{formatBalance(summary.closingBalance)}
          </strong>
        </div>
      </div>

      {/* ============================================================ */}
      {/* PRINT-READY & DISPLAY CONTAINER (MATCHING THE 3 USER IMAGES) */}
      {/* ============================================================ */}
      <div
        ref={printRef}
        className="bg-white text-slate-900 rounded-2xl p-6 sm:p-8 shadow-2xl border border-slate-200 print:border-none print:shadow-none print:p-0 print:m-0 print:rounded-none min-h-[600px]"
      >
        {/* ============================================================ */}
        {/* VIEW MODE 1: PRISMERP PARTY LEDGER (IMAGE 1)                 */}
        {/* ============================================================ */}
        {viewMode === "prismParty" && (
          <div className="font-sans">
            {/* Header matching Image 1: PrismERP */}
            <div className="text-center pb-4 border-b border-slate-200">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">Party Ledger</h1>
              <div className="text-xs sm:text-sm font-semibold text-slate-800 mt-1">
                {compName} - {customerCode}
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                House: {compAddress}, Thana: , P.O. -, Bangladesh.
              </div>
              <div className="text-[11px] text-slate-700 mt-0.5 font-medium">
                Period: From {fromDate} to {toDate}
              </div>
              <div className="text-[11px] text-slate-800 mt-0.5 font-bold font-mono">
                Previous Balance : {summary.opening.toFixed(6)}
              </div>
              <div className="text-xs font-mono font-bold text-slate-900 mt-1 tracking-wider">
                {customer.phone || compPhone}
              </div>
            </div>

            {/* Customer Sub-info Bar */}
            <div className="flex flex-wrap items-center justify-between py-2 text-[11px] text-slate-700 bg-slate-50 px-3 rounded mt-2 border border-slate-200">
              <div>
                <strong>Party Name:</strong> {customer.name}{" "}
                {customer.bengaliName && <span className="text-slate-500 font-normal">({customer.bengaliName})</span>}
              </div>
              <div>
                <strong>Customer ID:</strong> {customerCode}
              </div>
              <div>
                <strong>Address:</strong> {customer.address || "Vodra, Rajshahi"}
              </div>
            </div>

            {/* PrismERP Table */}
            <div className="overflow-x-auto mt-3">
              <table className="w-full text-left text-xs border border-slate-900 border-collapse">
                <thead>
                  <tr className="border-b border-slate-900 bg-slate-100 text-slate-900 font-bold">
                    <th className="p-2 border-r border-slate-900 w-24">Date</th>
                    <th className="p-2 border-r border-slate-900 w-32">Account</th>
                    <th className="p-2 border-r border-slate-900 w-32">Other Accounts</th>
                    <th className="p-2 border-r border-slate-900 w-28">Voucher</th>
                    <th className="p-2 border-r border-slate-900">Description</th>
                    <th className="p-2 border-r border-slate-900 text-right w-24">Debit</th>
                    <th className="p-2 border-r border-slate-900 text-right w-24">Credit</th>
                    <th className="p-2 text-right w-28">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                  {/* Previous Balance Row */}
                  <tr className="bg-slate-50 font-bold text-slate-900 border-b border-slate-400">
                    <td colSpan={5} className="p-2 border-r border-slate-900">
                      Previous Balance :
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono">—</td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono">—</td>
                    <td className="p-2 text-right font-mono">{formatBalance(summary.opening)}</td>
                  </tr>

                  {filteredTransactions.filter((t) => t.source !== "opening").length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-6 text-center text-slate-500 text-xs">
                        No sales, purchase, or payment transactions found for this customer yet.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions
                      .filter((t) => t.source !== "opening")
                      .map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-2 border-r border-slate-900 font-mono text-[11px] whitespace-nowrap">
                            {tx.date}
                          </td>
                          <td className="p-2 border-r border-slate-900 text-[11px]">{tx.account}</td>
                          <td className="p-2 border-r border-slate-900 text-[11px] font-medium">{tx.otherAccount}</td>
                          <td className="p-2 border-r border-slate-900 font-mono text-[11px] font-bold text-slate-800">
                            {tx.voucherNo}
                          </td>
                          <td className="p-2 border-r border-slate-900 text-[11px] text-slate-700 leading-snug">
                            {tx.description}
                          </td>
                          <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px]">
                            {tx.debit > 0
                              ? tx.debit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                              : ""}
                          </td>
                          <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px]">
                            {tx.credit > 0
                              ? tx.credit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                              : ""}
                          </td>
                          <td className="p-2 text-right font-mono text-[11px] font-bold text-slate-900">
                            {formatBalance(tx.balance)}
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-900 bg-slate-100 font-bold text-slate-900">
                    <td colSpan={5} className="p-2 border-r border-slate-900 text-right uppercase">
                      Total Transactions:
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono">
                      {summary.totalDebit.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono">
                      {summary.totalCredit.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="p-2 text-right font-mono font-bold text-slate-950">
                      {formatBalance(summary.closingBalance)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Footer matching Image 1 */}
            <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-500 mt-6 pt-3 border-t border-slate-200">
              <div>{new Date().toLocaleString("en-GB")}</div>
              <div>Generated By HR Technology System</div>
              <div>Page 1 of 1</div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* VIEW MODE 2: ITEM & MEMO LEDGER (IMAGE 3: SADMAN THAI STYLE) */}
        {/* ============================================================ */}
        {viewMode === "memoGoods" && (
          <div className="font-sans">
            {/* Header matching Image 3: Sadman Thai Aluminium */}
            <div className="text-center pb-4">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {compName}
              </h1>
              <div className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5">
                Customer: {customer.name}
                {customer.bengaliName ? ` (${customer.bengaliName})` : ""}
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                Address: {customer.address || "—"} • Phone: {customer.phone || "—"}
              </div>
            </div>

            {/* Sadman Thai Aluminium Table */}
            <div className="overflow-x-auto mt-2">
              <table className="w-full text-left text-xs border border-slate-900 border-collapse">
                <thead>
                  <tr className="border-b border-slate-900 bg-slate-50 text-slate-900 font-bold text-center">
                    <th className="p-2 border-r border-slate-900 w-20">Date</th>
                    <th className="p-2 border-r border-slate-900 w-36 text-left">Particular</th>
                    <th className="p-2 border-r border-slate-900 w-24">Memo</th>
                    <th className="p-2 border-r border-slate-900 w-32 text-left">Goods</th>
                    <th className="p-2 border-r border-slate-900 text-right w-24">Bill</th>
                    <th className="p-2 border-r border-slate-900 text-right w-20">Return</th>
                    <th className="p-2 border-r border-slate-900 text-right w-24">Deposit</th>
                    <th className="p-2 border-r border-slate-900 text-right w-28">Balance</th>
                    <th className="p-2 border-r border-slate-900 w-24">Remark</th>
                    <th className="p-2 text-left w-48">Details / Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                  {/* Opening Balance Row */}
                  <tr className="border-b border-slate-900 font-semibold bg-slate-50/50">
                    <td className="p-2 border-r border-slate-900 font-mono text-[11px] text-center">
                      {fromDate.replace(/-/g, ".")}
                    </td>
                    <td className="p-2 border-r border-slate-900 text-[11px] font-bold">Opening Balance</td>
                    <td className="p-2 border-r border-slate-900"></td>
                    <td className="p-2 border-r border-slate-900"></td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono"></td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono"></td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono"></td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono font-bold">
                      {summary.opening.toLocaleString()}
                    </td>
                    <td className="p-2 border-r border-slate-900"></td>
                    <td className="p-2"></td>
                  </tr>

                  {filteredTransactions
                    .filter((t) => t.source !== "opening")
                    .map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-2 border-r border-slate-900 font-mono text-[11px] text-center whitespace-nowrap">
                          {tx.date.replace(/-/g, ".")}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-[11px] font-medium text-slate-800">
                          {tx.particular}
                        </td>
                        <td className="p-2 border-r border-slate-900 font-mono text-[11px] font-bold text-slate-900 text-center">
                          {tx.voucherNo}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-[11px] text-slate-700">{tx.goods}</td>
                        <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px]">
                          {tx.debit > 0 ? tx.debit.toLocaleString() : ""}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px] text-rose-700">
                          {tx.returnAmount ? tx.returnAmount.toLocaleString() : ""}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px] text-emerald-700 font-semibold">
                          {tx.credit > 0 && !tx.returnAmount ? tx.credit.toLocaleString() : ""}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px] font-bold text-slate-900">
                          {tx.balance.toLocaleString()}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-[11px] text-center text-slate-600">
                          {tx.remark || "—"}
                        </td>
                        <td className="p-2 text-[11px] text-slate-700 font-mono">
                          {tx.commissionInfo || "—"}
                        </td>
                      </tr>
                    ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-900 bg-slate-100 font-bold text-slate-900">
                    <td colSpan={4} className="p-2 border-r border-slate-900 text-right uppercase">
                      Total Closing Balance:
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono">
                      {summary.totalDebit.toLocaleString()}
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono text-rose-700">
                      {summary.totalReturn.toLocaleString()}
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono text-emerald-700">
                      {summary.totalCredit.toLocaleString()}
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono font-bold text-slate-950">
                      {summary.closingBalance.toLocaleString()}
                    </td>
                    <td colSpan={2} className="p-2 text-xs text-slate-500">
                      Running Customer Ledger
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-6 pt-3 border-t border-slate-200">
              <div>Print Date: {new Date().toLocaleDateString("en-GB")}</div>
              <div>Accountant Signature: ______________________</div>
              <div>Customer Signature: ______________________</div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* VIEW MODE 3: GLASS & MATERIAL LEDGER (IMAGE 2)               */}
        {/* ============================================================ */}
        {viewMode === "glassLedger" && (
          <div className="font-sans">
            {/* Header matching Image 2: Customer Ledger (Glass) */}
            <div className="text-center pb-3">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 uppercase">
                CUSTOMER LEDGER (Glass)
              </h1>
              <div className="text-xs font-semibold text-slate-700 mt-0.5">
                Preiod: {fromDate} to {toDate}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs text-slate-800 pb-2 border-b border-slate-900 font-semibold">
              <div>
                Customer: {customerCode} - {customer.name}
              </div>
              <div>
                Address: {customer.address || "Vodra More, Station Road, Rajshahi"}
              </div>
            </div>

            {/* Glass Ledger Table */}
            <div className="overflow-x-auto mt-2">
              <table className="w-full text-left text-xs border border-slate-900 border-collapse">
                <thead>
                  <tr className="border-b border-slate-900 bg-slate-50 text-slate-900 font-bold text-center">
                    <th className="p-2 border-r border-slate-900 w-20">Date</th>
                    <th className="p-2 border-r border-slate-900 w-28">Voucher No</th>
                    <th className="p-2 border-r border-slate-900 text-left w-48">Description</th>
                    <th className="p-2 border-r border-slate-900 text-right w-20">Weight (MT)</th>
                    <th className="p-2 border-r border-slate-900 text-right w-24">Sales Amount (Ex. 1%)</th>
                    <th className="p-2 border-r border-slate-900 text-right w-20">Offer Amount</th>
                    <th className="p-2 border-r border-slate-900 text-right w-24">Net Sales Amount (Dr)</th>
                    <th className="p-2 border-r border-slate-900 text-right w-24">Bank Collection (Cr)</th>
                    <th className="p-2 border-r border-slate-900 text-right w-20">Other Amount (Cr)</th>
                    <th className="p-2 border-r border-slate-900 text-right w-24">Total Amount (Cr)</th>
                    <th className="p-2 text-right w-28">Closing Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                  {/* Opening row */}
                  <tr className="border-b border-slate-900 font-semibold bg-slate-50/50">
                    <td className="p-2 border-r border-slate-900 font-mono text-[11px] text-center">{fromDate}</td>
                    <td className="p-2 border-r border-slate-900 text-center font-bold">Opening</td>
                    <td className="p-2 border-r border-slate-900"></td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono"></td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono"></td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono"></td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono"></td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono"></td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono"></td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono"></td>
                    <td className="p-2 text-right font-mono font-bold text-slate-900">
                      {formatBalance(summary.opening)}
                    </td>
                  </tr>

                  {filteredTransactions
                    .filter((t) => t.source !== "opening")
                    .map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-2 border-r border-slate-900 font-mono text-[11px] text-center whitespace-nowrap">
                          {tx.date}
                        </td>
                        <td className="p-2 border-r border-slate-900 font-mono text-[11px] font-bold text-slate-800 text-center">
                          {tx.voucherNo}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-[11px] text-slate-800">{tx.description}</td>
                        <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px]">
                          {tx.weightMT ? tx.weightMT.toFixed(2) : ""}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px]">
                          {tx.grossSales
                            ? tx.grossSales.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })
                            : ""}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px]">
                          {tx.offerAmount
                            ? tx.offerAmount.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })
                            : ""}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px] font-semibold">
                          {tx.debit > 0
                            ? tx.debit.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })
                            : ""}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px] text-emerald-800 font-semibold">
                          {tx.paymentMethod?.includes("Bank") || tx.account.includes("Bank")
                            ? tx.credit.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })
                            : ""}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px]">
                          {tx.otherAccount?.includes("Commission") || tx.otherAccount?.includes("Incentive")
                            ? tx.credit.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })
                            : ""}
                        </td>
                        <td className="p-2 border-r border-slate-900 text-right font-mono text-[11px] text-emerald-900 font-bold">
                          {tx.credit > 0
                            ? tx.credit.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })
                            : ""}
                        </td>
                        <td className="p-2 text-right font-mono text-[11px] font-bold text-slate-900">
                          {formatBalance(tx.balance)}
                        </td>
                      </tr>
                    ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-900 bg-slate-100 font-bold text-slate-900">
                    <td colSpan={3} className="p-2 border-r border-slate-900 font-bold">
                      Total:
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono">
                      {summary.totalWeightMT > 0 ? summary.totalWeightMT.toFixed(2) : "—"}
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono">
                      {summary.totalGrossSales.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono">
                      {summary.totalOfferAmount.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono">
                      {summary.totalDebit.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono">
                      {summary.totalBankCredit.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono">
                      {summary.totalOtherCredit.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="p-2 border-r border-slate-900 text-right font-mono">
                      {summary.totalCredit.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="p-2 text-right font-mono font-bold text-slate-950">
                      {formatBalance(summary.closingBalance)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-6 pt-3 border-t border-slate-200">
              <div>Print Date: {new Date().toLocaleDateString("en-GB")}</div>
              <div>Prepared By: ______________________</div>
              <div>Authorized Signatory: ______________________</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
