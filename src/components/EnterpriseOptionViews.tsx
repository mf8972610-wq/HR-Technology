import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  FileText,
  FileSpreadsheet,
  Users,
  Calendar,
  CreditCard,
  CheckSquare,
  FolderPlus,
  RotateCcw,
  History,
  ShoppingCart,
  Factory,
  Briefcase,
  Coins,
  ArrowUpRight,
  ArrowLeftRight,
  BookOpen,
  Archive,
  ArrowDownLeft,
  MessageSquare,
  TrendingUp,
  Plus,
  PieChart,
  Layers,
  Truck,
  Box,
  Grid,
  Award,
  Building2,
  UserPlus,
  GitBranch,
  Boxes,
  Warehouse,
  RefreshCw,
  Database,
  Search,
  Printer,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  DollarSign,
  Tag,
  Share2,
  Send,
  Building,
  Check,
  X,
  Trash2,
  Edit2
} from "lucide-react";
import { cn } from "../lib/utils";
import { CompanyProfile, Sale, Purchase } from "../types";
import { CustomerItem, SupplierItem } from "./apps/HRApp";
import { syncMasterInvoicesWithServer } from "../lib/invoiceStore";
import { ServerInvoiceControlPanel } from "./ServerInvoiceControlPanel";
import { UNIT_OPTIONS, getDefaultUnit } from "../lib/unitConfig";

// -------------------------------------------------------------
// Sample Initial Data for Bookings, Memos, Transfers, SMS, Promos, Products
// -------------------------------------------------------------

export interface BookingRecord {
  id: string;
  bookingNo: string;
  customerName: string;
  phone: string;
  siteAddress: string;
  itemDescription: string;
  sqftTotal: number;
  unit?: string;
  ratePerSqft: number;
  totalEstimated: number;
  advancePaid: number;
  dueAmount: number;
  bookingDate: string;
  deliveryDate: string;
  status: "Confirmed" | "Fabricating" | "Ready" | "Delivered";
}

export const INITIAL_BOOKINGS: BookingRecord[] = [];

export interface PurchaseMemoRecord {
  id: string;
  memoNo: string;
  dealerName: string;
  date: string;
  materialCategory: string;
  totalQuantity: string;
  grandTotal: number;
  paidAmount: number;
  dueBalance: number;
  paymentStatus: "Paid" | "Partial" | "Unpaid";
}

export const INITIAL_PURCHASE_MEMOS: PurchaseMemoRecord[] = [];

export interface ProductItem {
  id: string;
  code: string;
  name: string;
  bengaliName: string;
  modelNo: string;      // Model Number
  serialNo: string;     // Serial Number
  rackNo?: string;      // Rack / Table Number or Location (e.g. "Rack A-01 (Room-1)")
  category: string;
  brand: string;
  unit: string;
  stockQty: number;
  purchaseRate: number;
  sellingRate: number;
}

export function ensureProductModelAndSerial(
  prod: Partial<ProductItem> & { code?: string; name?: string; bengaliName?: string },
  index: number = 1
): ProductItem {
  const codeVal = prod.code || `P-${index}`;
  const cleanCode = codeVal.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  const modelNo =
    prod.modelNo && prod.modelNo.trim() !== ""
      ? prod.modelNo
      : `MDL-${cleanCode}`;
  const serialNo =
    prod.serialNo && prod.serialNo.trim() !== ""
      ? prod.serialNo
      : `SN-2026-${String(1000 + (index * 13) % 8999).padStart(4, "0")}`;

  const defaultRacks = [
    "Rack A-01 (Room-1 Glass Warehouse)",
    "Rack A-02 (Tempered Glass Stand)",
    "Rack B-01 (Aluminium Section Rack)",
    "Rack B-02 (Sliding Profile)",
    "Table #1 (Cutting Table)",
    "Table #2 (Fabrication & Fitting Table)",
    "Shelf C-01 (Hardware & Silicone Corner)",
    "Room-2 (Main Warehouse)",
  ];
  const rackNo =
    prod.rackNo && prod.rackNo.trim() !== ""
      ? prod.rackNo
      : defaultRacks[(index - 1) % defaultRacks.length];

  return {
    id: prod.id || `p-${Date.now()}-${index}`,
    code: codeVal,
    name: prod.name || "Product",
    bengaliName: prod.bengaliName || prod.name || "Product",
    modelNo,
    serialNo,
    rackNo,
    category: prod.category || "General",
    brand: prod.brand || "Standard",
    unit: prod.unit || "Pcs",
    stockQty: typeof prod.stockQty === "number" ? prod.stockQty : 0,
    purchaseRate: typeof prod.purchaseRate === "number" ? prod.purchaseRate : 0,
    sellingRate: typeof prod.sellingRate === "number" ? prod.sellingRate : 0,
  };
}

export const INITIAL_PRODUCTS: ProductItem[] = [];

// -------------------------------------------------------------
// SALES SUB-VIEWS
// -------------------------------------------------------------

export function SalesBookingListView({ companyProfile }: { companyProfile: CompanyProfile }) {
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    const saved = localStorage.getItem("astgd_bookings");
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [activeReceipt, setActiveReceipt] = useState<MoneyReceiptItem | null>(null);

  useEffect(() => {
    const syncBookings = () => {
      try {
        const saved = localStorage.getItem("astgd_bookings");
        if (saved) setBookings(JSON.parse(saved));
      } catch {}
    };
    window.addEventListener("storage", syncBookings);
    return () => window.removeEventListener("storage", syncBookings);
  }, []);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const matchSearch =
        b.bookingNo.toLowerCase().includes(search.toLowerCase()) ||
        b.customerName.toLowerCase().includes(search.toLowerCase()) ||
        b.phone.includes(search) ||
        b.siteAddress.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "All" || b.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [bookings, search, statusFilter]);

  const handleUpdateStatus = (id: string, newStatus: BookingRecord["status"]) => {
    const updated = bookings.map((b) => (b.id === id ? { ...b, status: newStatus } : b));
    setBookings(updated);
    localStorage.setItem("astgd_bookings", JSON.stringify(updated));
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <CheckSquare size={18} className="text-teal-400" />
            <span>Advance Bookings & Order Delivery Register</span>
          </h3>
          <p className="text-xs text-slate-400">
            Updated details of all ongoing fabrication and glass site orders for {companyProfile.name || companyProfile.bengaliName}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search booking no, customer, or site..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-400 w-64"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-teal-400"
          >
            <option value="All">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Fabricating">Fabricating</option>
            <option value="Ready">Ready for Delivery</option>
            <option value="Delivered">Delivered</option>
          </select>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Booking Volume</span>
          <strong className="text-base font-mono text-white">
            {bookings.reduce((sum, b) => sum + b.sqftTotal, 0).toLocaleString()}{getDefaultUnit() ? ` ${getDefaultUnit()}` : ""}
          </strong>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Estimated Value</span>
          <strong className="text-base font-mono text-amber-300">
            ৳{bookings.reduce((sum, b) => sum + b.totalEstimated, 0).toLocaleString()}
          </strong>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-emerald-400 block uppercase font-bold">Advance Received</span>
          <strong className="text-base font-mono text-emerald-400">
            ৳{bookings.reduce((sum, b) => sum + b.advancePaid, 0).toLocaleString()}
          </strong>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-rose-400 block uppercase font-bold">Balance Due on Delivery</span>
          <strong className="text-base font-mono text-rose-400">
            ৳{bookings.reduce((sum, b) => sum + b.dueAmount, 0).toLocaleString()}
          </strong>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
            <tr>
              <th className="p-3">Booking No</th>
              <th className="p-3">Customer & Phone</th>
              <th className="p-3">Site Address & Materials</th>
              <th className="p-3 text-right">Qty{getDefaultUnit() ? ` (${getDefaultUnit()})` : ""}</th>
              <th className="p-3 text-right">Estimated Total</th>
              <th className="p-3 text-right">Advance Paid</th>
              <th className="p-3 text-right">Due</th>
              <th className="p-3">Delivery Date</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Receipt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {filtered.map((b) => (
              <tr key={b.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-3 font-mono font-bold text-teal-400">{b.bookingNo}</td>
                <td className="p-3">
                  <strong className="text-white block">{b.customerName}</strong>
                  <span className="text-[11px] font-mono text-amber-300">{b.phone}</span>
                </td>
                <td className="p-3 max-w-xs">
                  <div className="text-slate-300 truncate">{b.itemDescription}</div>
                  <div className="text-[10px] text-slate-400 truncate">{b.siteAddress}</div>
                </td>
                <td className="p-3 text-right font-mono font-bold">
                  {b.sqftTotal}{(b.unit || getDefaultUnit()) ? ` ${b.unit || getDefaultUnit()}` : ""}
                </td>
                <td className="p-3 text-right font-mono font-bold">৳{b.totalEstimated.toLocaleString()}</td>
                <td className="p-3 text-right font-mono text-emerald-400 font-bold">
                  ৳{b.advancePaid.toLocaleString()}
                </td>
                <td className="p-3 text-right font-mono text-rose-400">
                  {b.dueAmount > 0 ? `৳${b.dueAmount.toLocaleString()}` : "Paid"}
                </td>
                <td className="p-3 font-mono text-[11px] text-slate-300">{b.deliveryDate}</td>
                <td className="p-3 text-center">
                  <select
                    value={b.status}
                    onChange={(e) => handleUpdateStatus(b.id, e.target.value as any)}
                    className={cn(
                      "px-2 py-1 rounded-lg text-[10px] font-bold border focus:outline-none cursor-pointer",
                      b.status === "Confirmed" && "bg-blue-500/20 text-blue-300 border-blue-500/30",
                      b.status === "Fabricating" && "bg-amber-500/20 text-amber-300 border-amber-500/30",
                      b.status === "Ready" && "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
                      b.status === "Delivered" && "bg-slate-800 text-slate-400 border-slate-700"
                    )}
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Fabricating">Fabricating</option>
                    <option value="Ready">Ready</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </td>
                <td className="p-3 text-center">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveReceipt({
                        id: `bk-rc-${b.id}`,
                        receiptNo: `BR-${b.bookingNo.replace(/^BK-/i, "")}`,
                        bookingNo: b.bookingNo,
                        customer: b.customerName,
                        customerPhone: b.phone,
                        siteAddress: b.siteAddress,
                        itemDescription: b.itemDescription,
                        qtyLabel: `${b.sqftTotal}${(b.unit || getDefaultUnit()) ? ` ${b.unit || getDefaultUnit()}` : ""}`,
                        deliveryDate: b.deliveryDate,
                        date: b.bookingDate || new Date().toISOString().split("T")[0],
                        totalEstimated: b.totalEstimated,
                        previousDue: b.totalEstimated,
                        amount: b.advancePaid,
                        remainingDue: b.dueAmount,
                        mode: "Advance Booking",
                        purpose: `Advance booking receipt (${b.bookingNo})`,
                        receiptType: "Advance Booking",
                      })
                    }
                    className="px-2.5 py-1 bg-slate-800 hover:bg-teal-600 text-slate-200 hover:text-white rounded-lg text-[10px] font-bold border border-slate-700 inline-flex items-center gap-1 cursor-pointer transition-colors"
                    title="Print booking receipt"
                  >
                    <Printer size={12} />
                    <span>Print</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {activeReceipt && (
        <MoneyReceiptPrintModal
          receipt={activeReceipt}
          companyProfile={companyProfile}
          onClose={() => setActiveReceipt(null)}
        />
      )}
    </div>
  );
}

export function NewBookingFormView({
  companyProfile,
  onBookingCreated
}: {
  companyProfile: CompanyProfile;
  onBookingCreated: () => void;
}) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [siteAddress, setSiteAddress] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [sqftTotal, setSqftTotal] = useState<number>(200);
  const [bookingUnit, setBookingUnit] = useState<string>(() => getDefaultUnit());
  const [ratePerSqft, setRatePerSqft] = useState<number>(450);
  const [advancePaid, setAdvancePaid] = useState<number>(30000);
  const [deliveryDate, setDeliveryDate] = useState("2026-06-30");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [isSuccess, setIsSuccess] = useState(false);
  const [printedReceipt, setPrintedReceipt] = useState<MoneyReceiptItem | null>(null);

  const totalEstimated = sqftTotal * ratePerSqft;
  const dueAmount = Math.max(0, totalEstimated - advancePaid);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !phone) return;

    const todayIso = new Date().toISOString().split("T")[0];
    const bookingNo = "BK-" + new Date().getFullYear() + "-" + Math.floor(100 + Math.random() * 900);

    const newBooking: BookingRecord = {
      id: "bk-" + Date.now(),
      bookingNo,
      customerName,
      phone,
      siteAddress: siteAddress || "Dhaka",
      itemDescription: itemDescription || "10mm Clear Tempered Glass & Window Frame",
      sqftTotal,
      unit: bookingUnit,
      ratePerSqft,
      totalEstimated,
      advancePaid,
      dueAmount,
      bookingDate: todayIso,
      deliveryDate,
      status: "Confirmed"
    };

    const saved = localStorage.getItem("astgd_bookings");
    const existing: BookingRecord[] = saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
    const updated = [newBooking, ...existing];
    localStorage.setItem("astgd_bookings", JSON.stringify(updated));

    const receipt: MoneyReceiptItem = {
      id: `bk-rc-${newBooking.id}`,
      receiptNo: `BR-${bookingNo.replace(/^BK-/i, "")}`,
      bookingNo,
      customer: newBooking.customerName,
      customerPhone: newBooking.phone,
      siteAddress: newBooking.siteAddress,
      itemDescription: newBooking.itemDescription,
      qtyLabel: `${newBooking.sqftTotal}${newBooking.unit ? ` ${newBooking.unit}` : ""}`,
      deliveryDate: newBooking.deliveryDate,
      date: todayIso,
      totalEstimated: newBooking.totalEstimated,
      previousDue: newBooking.totalEstimated,
      amount: newBooking.advancePaid,
      remainingDue: newBooking.dueAmount,
      mode: paymentMethod,
      purpose: `Advance booking receipt (${bookingNo})`,
      receiptType: "Advance Booking",
    };

    saveMoneyReceipt(receipt);
    setPrintedReceipt(receipt);
    setIsSuccess(true);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto shadow-xl">
      <div className="border-b border-slate-800 pb-4 mb-5">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Calendar size={18} className="text-teal-400" />
          <span>New Advance Booking & Memo Entry</span>
        </h3>
        <p className="text-xs text-slate-400">
          {companyProfile.name || companyProfile.bengaliName} • Project site glass size, rate & advance booking token
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Customer / Engineer Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Engr. Rafiqul Islam"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Mobile Number *
            </label>
            <input
              type="text"
              required
              placeholder="017xxxxxxxx"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            Site Address
          </label>
          <input
            type="text"
            placeholder="House No, Road No, Area (e.g., Uttara Sector 4)"
            value={siteAddress}
            onChange={(e) => setSiteAddress(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            Work Description & Specification
          </label>
          <textarea
            rows={2}
            placeholder="e.g., 10mm tempered clear glass railing, handrail brackets & silver sliding window"
            value={itemDescription}
            onChange={(e) => setItemDescription(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">
              Total Quantity{bookingUnit ? ` (${bookingUnit})` : ""}
            </label>
            <input
              type="number"
              value={sqftTotal}
              onChange={(e) => setSqftTotal(Number(e.target.value))}
              className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono font-bold text-white"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">
              Unit
            </label>
            <select
              value={bookingUnit}
              onChange={(e) => setBookingUnit(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-semibold text-white"
            >
              <option value="">— Select —</option>
              {UNIT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">
              Rate{bookingUnit ? ` / per ${bookingUnit}` : ""} (৳)
            </label>
            <input
              type="number"
              value={ratePerSqft}
              onChange={(e) => setRatePerSqft(Number(e.target.value))}
              className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono font-bold text-amber-300"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-emerald-400 block mb-1">
              Advance Paid (৳)
            </label>
            <input
              type="number"
              value={advancePaid}
              onChange={(e) => setAdvancePaid(Number(e.target.value))}
              className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono font-bold text-emerald-400"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">
              Expected Delivery Date
            </label>
            <input
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-semibold text-slate-300 block mb-1">
              Payment Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-teal-400"
            >
              <option value="Cash">Cash (Counter)</option>
              <option value="Bank Cheque / Deposit">Bank Cheque / Direct Deposit</option>
              <option value="bKash / Nagad (Merchant)">bKash / Nagad (Merchant)</option>
              <option value="Online Fund Transfer">Online Fund Transfer</option>
            </select>
          </div>
          <div className="flex items-end">
            <div className="w-full grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-teal-950/40 border border-teal-800/40 text-[11px]">
              <div>
                <span className="text-slate-400 block text-[10px]">Total Bill</span>
                <strong className="text-white font-mono">৳{totalEstimated.toLocaleString()}</strong>
              </div>
              <div>
                <span className="text-emerald-400 block text-[10px]">Advance</span>
                <strong className="text-emerald-400 font-mono">৳{advancePaid.toLocaleString()}</strong>
              </div>
              <div>
                <span className="text-rose-400 block text-[10px]">Due (বাকি)</span>
                <strong className="text-rose-400 font-mono">৳{dueAmount.toLocaleString()}</strong>
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-teal-600/30"
        >
          {isSuccess ? (
            <>
              <CheckCircle2 size={16} className="text-emerald-300" />
              <span>Booking saved! Receipt ready to print</span>
            </>
          ) : (
            <>
              <Printer size={16} />
              <span>Confirm Booking & Print Receipt</span>
            </>
          )}
        </button>
      </form>

      {printedReceipt && (
        <MoneyReceiptPrintModal
          receipt={printedReceipt}
          companyProfile={companyProfile}
          onClose={() => {
            setPrintedReceipt(null);
            setIsSuccess(false);
            onBookingCreated();
          }}
        />
      )}
    </div>
  );
}

// -------------------------------------------------------------
// PURCHASE SUB-VIEWS (Memo List, Dealer Return, etc.)
// -------------------------------------------------------------

const PURCHASE_MEMOS_STORAGE_KEY = "hr_purchase_memos";

function loadAllPurchaseMemos(): PurchaseMemoRecord[] {
  const byMemoNo = new Map<string, PurchaseMemoRecord>();

  try {
    const rawMemos = localStorage.getItem(PURCHASE_MEMOS_STORAGE_KEY);
    if (rawMemos) {
      const parsed: PurchaseMemoRecord[] = JSON.parse(rawMemos);
      if (Array.isArray(parsed)) {
        parsed.forEach((m) => {
          if (m && m.memoNo) byMemoNo.set(m.memoNo, m);
        });
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const rawPurchases = localStorage.getItem("astgd_purchases");
    if (rawPurchases) {
      const parsed: any[] = JSON.parse(rawPurchases);
      if (Array.isArray(parsed)) {
        parsed.forEach((p, idx) => {
          const memoNo = String(p?.poNumber || `PO-${idx + 1}`);
          if (byMemoNo.has(memoNo)) return;
          const total = Number(p?.totalAmount) || 0;
          const paid = Number(p?.depositAmount ?? (p?.status === "Completed" ? total : 0)) || 0;
          const due = Number(p?.dueAmount ?? Math.max(0, total - paid)) || 0;
          const firstItem = Array.isArray(p?.items) && p.items.length > 0 ? p.items[0] : null;
          const totalQtyNum = Array.isArray(p?.items)
            ? p.items.reduce((sum: number, it: any) => sum + (Number(it?.quantity) || 0), 0)
            : 0;
          const paymentStatus: "Paid" | "Partial" | "Unpaid" =
            due <= 0 && total > 0 ? "Paid" : paid > 0 ? "Partial" : "Unpaid";
          byMemoNo.set(memoNo, {
            id: String(p?.id || `po-${idx}`),
            memoNo,
            dealerName: p?.vendorName || "Supplier",
            date: p?.date || "",
            materialCategory:
              firstItem?.description ||
              (Array.isArray(p?.items) && p.items.length > 0
                ? `${p.items.length} items`
                : "Purchase"),
            totalQuantity: totalQtyNum > 0 ? String(totalQtyNum) : "—",
            grandTotal: total,
            paidAmount: paid,
            dueBalance: due,
            paymentStatus,
          });
        });
      }
    }
  } catch {
    // ignore storage errors
  }

  return Array.from(byMemoNo.values());
}

export function PurchaseMemoListView({ companyProfile }: { companyProfile: CompanyProfile }) {
  const [memos, setMemos] = useState<PurchaseMemoRecord[]>(() => loadAllPurchaseMemos());
  const [search, setSearch] = useState("");

  useEffect(() => {
    const syncMemos = () => setMemos(loadAllPurchaseMemos());
    syncMemos();
    window.addEventListener("storage", syncMemos);
    return () => window.removeEventListener("storage", syncMemos);
  }, [companyProfile.name]);

  const handleDeleteMemo = (memo: PurchaseMemoRecord) => {
    try {
      const rawMemos = localStorage.getItem(PURCHASE_MEMOS_STORAGE_KEY);
      if (rawMemos) {
        const list: PurchaseMemoRecord[] = JSON.parse(rawMemos);
        localStorage.setItem(
          PURCHASE_MEMOS_STORAGE_KEY,
          JSON.stringify(list.filter((m) => m.id !== memo.id && m.memoNo !== memo.memoNo))
        );
      }
      const rawPurchases = localStorage.getItem("astgd_purchases");
      if (rawPurchases) {
        const list: any[] = JSON.parse(rawPurchases);
        localStorage.setItem(
          "astgd_purchases",
          JSON.stringify(list.filter((p) => p.id !== memo.id && p.poNumber !== memo.memoNo))
        );
      }
      window.dispatchEvent(new Event("storage"));
    } catch {
      // ignore storage errors
    }
    setMemos(loadAllPurchaseMemos());
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return memos;
    return memos.filter(
      (m) =>
        m.memoNo.toLowerCase().includes(q) ||
        m.dealerName.toLowerCase().includes(q) ||
        m.materialCategory.toLowerCase().includes(q)
    );
  }, [memos, search]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <FileText size={18} className="text-emerald-400" />
            <span>Purchase Memo & Invoice Register</span>
          </h3>
          <p className="text-xs text-slate-400">
            Purchase challans and invoice records received from mills and suppliers
          </p>
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search memo no or dealer name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400 w-64"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
            <tr>
              <th className="p-3">Memo No</th>
              <th className="p-3">Dealer / Mill Name</th>
              <th className="p-3">Date</th>
              <th className="p-3">Material Category & Qty</th>
              <th className="p-3 text-right">Total Bill</th>
              <th className="p-3 text-right">Paid</th>
              <th className="p-3 text-right">Due Balance</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-10 text-center text-slate-400">
                  No purchase memos recorded yet. Create a new purchase memo or purchase entry to see it here.
                </td>
              </tr>
            ) : (
              filtered.map((m) => (
                <tr key={m.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3 font-mono font-bold text-emerald-400">{m.memoNo}</td>
                  <td className="p-3 font-bold text-white">{m.dealerName}</td>
                  <td className="p-3 font-mono text-slate-400">{m.date}</td>
                  <td className="p-3">
                    <div className="text-slate-300">{m.materialCategory}</div>
                    <div className="text-[10px] text-emerald-300 font-mono">{m.totalQuantity}</div>
                  </td>
                  <td className="p-3 text-right font-mono font-bold">৳{m.grandTotal.toLocaleString()}</td>
                  <td className="p-3 text-right font-mono text-emerald-400 font-bold">
                    ৳{m.paidAmount.toLocaleString()}
                  </td>
                  <td className="p-3 text-right font-mono text-rose-400">
                    {m.dueBalance > 0 ? `৳${m.dueBalance.toLocaleString()}` : "Paid"}
                  </td>
                  <td className="p-3 text-center">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold",
                        m.paymentStatus === "Paid" && "bg-emerald-500/20 text-emerald-300",
                        m.paymentStatus === "Partial" && "bg-amber-500/20 text-amber-300",
                        m.paymentStatus === "Unpaid" && "bg-rose-500/20 text-rose-300"
                      )}
                    >
                      {m.paymentStatus}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteMemo(m)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 cursor-pointer"
                      title="Delete memo"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// MISCELLANEOUS SUB-VIEWS (SMS, Promos, Store Transfer, Ledger)
// -------------------------------------------------------------

interface SmsGatewayConfig {
  senderId: string;
  provider: string;
  balance: number;
}

const SMS_CONFIG_STORAGE_KEY = "hr_sms_gateway";

function loadSmsConfig(): SmsGatewayConfig {
  try {
    const raw = localStorage.getItem(SMS_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        senderId: typeof parsed?.senderId === "string" ? parsed.senderId : "",
        provider: typeof parsed?.provider === "string" ? parsed.provider : "",
        balance: Number(parsed?.balance) || 0,
      };
    }
  } catch {}
  return { senderId: "", provider: "", balance: 0 };
}

export function CheckSmsBalanceView() {
  const [config, setConfig] = useState<SmsGatewayConfig>(() => loadSmsConfig());
  const [showConfigForm, setShowConfigForm] = useState(false);
  const [draftConfig, setDraftConfig] = useState<SmsGatewayConfig>(() => loadSmsConfig());
  const [testNumber, setTestNumber] = useState("");
  const [testMessage, setTestMessage] = useState("");
  const [sentAlert, setSentAlert] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const persistConfig = (next: SmsGatewayConfig) => {
    setConfig(next);
    try {
      localStorage.setItem(SMS_CONFIG_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    persistConfig({
      senderId: draftConfig.senderId.trim(),
      provider: draftConfig.provider.trim(),
      balance: Math.max(0, Number(draftConfig.balance) || 0),
    });
    setShowConfigForm(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleSendTestSms = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testNumber.trim() || !testMessage.trim()) return;
    if (config.balance > 0) {
      persistConfig({ ...config, balance: Math.max(0, config.balance - 1) });
    }
    setSentAlert(true);
    setTimeout(() => {
      setSentAlert(false);
      setTestNumber("");
      setTestMessage("");
    }, 1800);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <MessageSquare size={18} className="text-amber-400" />
            <span>Bulk SMS Gateway &amp; Customer Notifications</span>
          </h3>
          <p className="text-xs text-slate-400">
            Configure your SMS gateway later for invoices, bookings, and payment receipts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="p-2.5 px-3.5 rounded-xl bg-amber-500/20 border border-amber-500/30 text-right">
            <span className="text-[10px] text-amber-300 block font-bold uppercase">Remaining SMS</span>
            <strong className="text-lg font-mono text-white">{config.balance.toLocaleString()}</strong>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-300">
          {savedNotice ? (
            <span className="text-emerald-400">SMS gateway settings saved!</span>
          ) : (
            "Gateway Details"
          )}
        </span>
        <button
          type="button"
          onClick={() => {
            setDraftConfig(config);
            setShowConfigForm((v) => !v);
          }}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Edit2 size={12} />
          <span>{showConfigForm ? "Cancel" : "Configure Gateway"}</span>
        </button>
      </div>

      {showConfigForm && (
        <form onSubmit={handleSaveConfig} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-slate-400 block mb-1">Sender ID</label>
              <input
                type="text"
                value={draftConfig.senderId}
                onChange={(e) => setDraftConfig({ ...draftConfig, senderId: e.target.value })}
                placeholder="e.g. MYSHOP"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Gateway Provider</label>
              <input
                type="text"
                value={draftConfig.provider}
                onChange={(e) => setDraftConfig({ ...draftConfig, provider: e.target.value })}
                placeholder="Provider name"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">SMS Balance</label>
              <input
                type="number"
                min="0"
                value={draftConfig.balance}
                onChange={(e) => setDraftConfig({ ...draftConfig, balance: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-amber-300 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl cursor-pointer transition-colors"
          >
            Save Gateway Settings
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-bold">Sender ID (Masking)</span>
          <strong className="text-sm font-mono text-emerald-400">
            {config.senderId || "Not set"}
          </strong>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-bold">Gateway Provider</span>
          <strong className="text-sm text-slate-200">
            {config.provider || "Not configured"}
          </strong>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-bold">Status</span>
          <strong className={cn("text-sm font-mono", config.provider ? "text-emerald-400" : "text-slate-400")}>
            {config.provider ? "Configured" : "Pending Setup"}
          </strong>
        </div>
      </div>

      <form onSubmit={handleSendTestSms} className="space-y-4 bg-slate-950/40 p-4 rounded-xl border border-slate-800">
        <h4 className="text-xs font-bold text-slate-200">Send Test SMS</h4>
        <div>
          <label className="text-[11px] text-slate-400 block mb-1">Recipient Mobile Number</label>
          <input
            type="text"
            placeholder="017xxxxxxxx"
            value={testNumber}
            onChange={(e) => setTestNumber(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 font-mono"
          />
        </div>
        <div>
          <label className="text-[11px] text-slate-400 block mb-1">SMS Message</label>
          <textarea
            rows={2}
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            placeholder="Type your message here..."
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md"
        >
          {sentAlert ? (
            <>
              <Check size={15} />
              <span>Test message queued!</span>
            </>
          ) : (
            <>
              <Send size={15} />
              <span>Send Test Message</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

interface PromotionItem {
  id: string;
  title: string;
  discount: string;
  material: string;
  validTill: string;
  code: string;
}

const PROMOTIONS_STORAGE_KEY = "hr_promotions";

export function CurrentPromotionsView() {
  const [promos, setPromos] = useState<PromotionItem[]>(() => {
    try {
      const raw = localStorage.getItem(PROMOTIONS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    discount: "",
    material: "",
    validTill: "",
    code: "",
  });

  const persistPromos = (next: PromotionItem[]) => {
    setPromos(next);
    try {
      localStorage.setItem(PROMOTIONS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleAddPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const item: PromotionItem = {
      id: `promo-${Date.now()}`,
      title: form.title.trim(),
      discount: form.discount.trim() || "OFFER",
      material: form.material.trim() || "—",
      validTill: form.validTill.trim() || "—",
      code: form.code.trim().toUpperCase() || "PROMO",
    };
    persistPromos([item, ...promos]);
    setForm({ title: "", discount: "", material: "", validTill: "", code: "" });
    setShowAddForm(false);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-4xl mx-auto space-y-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <TrendingUp size={18} className="text-amber-400" />
            <span>Active Promotions &amp; Discount Campaigns</span>
          </h3>
          <p className="text-xs text-slate-400">
            Create and manage seasonal discounts, offers, and promo codes
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-md"
        >
          <Plus size={14} />
          <span>{showAddForm ? "Close Form" : "Add Promotion"}</span>
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddPromo} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Offer Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Seasonal Discount"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Discount Badge</label>
              <input
                type="text"
                value={form.discount}
                onChange={(e) => setForm({ ...form, discount: e.target.value })}
                placeholder="e.g. 10% OFF or ৳500 OFF"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Applies To / Description</label>
              <input
                type="text"
                value={form.material}
                onChange={(e) => setForm({ ...form, material: e.target.value })}
                placeholder="Product or order details"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Promo Code</label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="SAVE10"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-amber-300 font-mono uppercase focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Valid Till</label>
                <input
                  type="date"
                  value={form.validTill}
                  onChange={(e) => setForm({ ...form, validTill: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl cursor-pointer transition-colors"
          >
            Save Promotion
          </button>
        </form>
      )}

      {promos.length === 0 ? (
        <div className="p-10 text-center rounded-xl border border-dashed border-slate-700 bg-slate-950/40 text-slate-400 text-xs">
          No promotions added yet. Click <strong className="text-amber-300">Add Promotion</strong> when you are ready to create an offer.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {promos.map((p) => (
            <div
              key={p.id}
              className="p-5 rounded-2xl bg-gradient-to-b from-slate-800 to-slate-950 border border-amber-500/30 flex flex-col justify-between space-y-4 shadow-lg hover:border-amber-400 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 inline-block">
                    {p.discount}
                  </span>
                  <button
                    type="button"
                    onClick={() => persistPromos(promos.filter((item) => item.id !== p.id))}
                    className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                    title="Delete promotion"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <h4 className="text-sm font-bold text-white">{p.title}</h4>
                <p className="text-xs text-slate-300">{p.material}</p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] gap-2">
                <span className="font-mono bg-slate-900 px-2 py-1 rounded border border-slate-700 text-amber-300 font-bold">
                  {p.code}
                </span>
                <span className="text-slate-400 font-mono">Valid till: {p.validTill}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// SETUP SUB-VIEWS (Products, Categories, Brands, Warehouses, Sync)
// -------------------------------------------------------------

export function SetupProductsListView() {
  const [products, setProducts] = useState<ProductItem[]>(() => {
    try {
      const saved = localStorage.getItem("astgd_products");
      const list: any[] = saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
      return list.map((p, idx) => ensureProductModelAndSerial(p, idx + 1));
    } catch {
      return INITIAL_PRODUCTS.map((p, idx) => ensureProductModelAndSerial(p, idx + 1));
    }
  });

  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [successToast, setSuccessToast] = useState("");

  // New product form fields
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newBengaliName, setNewBengaliName] = useState("");
  const [newModelNo, setNewModelNo] = useState("");
  const [newSerialNo, setNewSerialNo] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newUnit, setNewUnit] = useState(() => getDefaultUnit());
  const [newStockQty, setNewStockQty] = useState<number>(100);
  const [newPurchaseRate, setNewPurchaseRate] = useState<number>(250);
  const [newSellingRate, setNewSellingRate] = useState<number>(340);

  const [savedCategories, setSavedCategories] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem("product_categories");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((c) => typeof c === "string" && c.trim()) : [];
    } catch {
      return [];
    }
  });

  const [savedBrands, setSavedBrands] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem("product_brands");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((b) => typeof b === "string" && b.trim()) : [];
    } catch {
      return [];
    }
  });

  const categorySuggestions = useMemo(() => {
    const merged = new Set<string>();
    savedCategories.forEach((c) => {
      if (c.trim()) merged.add(c.trim());
    });
    products.forEach((p) => {
      if (p.category && p.category.trim()) merged.add(p.category.trim());
    });
    return Array.from(merged);
  }, [savedCategories, products]);

  const brandSuggestions = useMemo(() => {
    const merged = new Set<string>();
    savedBrands.forEach((b) => {
      if (b.trim()) merged.add(b.trim());
    });
    products.forEach((p) => {
      if (p.brand && p.brand.trim()) merged.add(p.brand.trim());
    });
    return Array.from(merged);
  }, [savedBrands, products]);

  // Auto-generator for Model and Serial numbers
  const handleAutoGenerateSerial = () => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const catPrefix = newCategory.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase();
    const prefix = catPrefix ? `SN-${catPrefix}` : "SN-PR";
    setNewSerialNo(`${prefix}-2026-${randomSuffix}`);
  };

  const handleAutoGenerateModel = () => {
    const clean = (newCode || newName || "MOD").replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase();
    setNewModelNo(`MDL-${clean || "PROD"}-${Math.floor(10 + Math.random() * 90)}`);
  };

  const handleOpenAddModal = () => {
    const nextIdx = products.length + 1;
    const defaultCode = `GL-${String(nextIdx).padStart(3, "0")}`;
    setNewCode(defaultCode);
    setNewName("");
    setNewBengaliName("");
    setNewModelNo(`MDL-GL-${Math.floor(100 + Math.random() * 900)}`);
    setNewSerialNo(`SN-2026-${Math.floor(1000 + Math.random() * 9000)}`);
    setNewCategory("");
    setNewBrand("");
    setNewUnit(getDefaultUnit());
    setNewStockQty(250);
    setNewPurchaseRate(280);
    setNewSellingRate(380);
    try {
      const raw = localStorage.getItem("product_categories");
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        setSavedCategories(parsed.filter((c) => typeof c === "string" && c.trim()));
      }
    } catch {
      // ignore storage errors
    }
    try {
      const rawBrands = localStorage.getItem("product_brands");
      const parsedBrands = rawBrands ? JSON.parse(rawBrands) : [];
      if (Array.isArray(parsedBrands)) {
        setSavedBrands(parsedBrands.filter((b) => typeof b === "string" && b.trim()));
      }
    } catch {
      // ignore storage errors
    }
    setShowAddModal(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() && !newBengaliName.trim()) return;

    const itemCode = newCode.trim() || `P-${Date.now().toString().slice(-4)}`;
    const finalModelNo = newModelNo.trim() || `MDL-${itemCode.replace(/[^A-Za-z0-9]/g, "").toUpperCase()}`;
    const finalSerialNo = newSerialNo.trim() || `SN-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const trimmedCategory = newCategory.trim();
    if (!trimmedCategory) return;

    const trimmedBrand = newBrand.trim();

    const newProd: ProductItem = {
      id: `prod-${Date.now()}`,
      code: itemCode,
      name: newName.trim() || newBengaliName.trim(),
      bengaliName: newBengaliName.trim() || newName.trim(),
      modelNo: finalModelNo,
      serialNo: finalSerialNo,
      category: trimmedCategory,
      brand: trimmedBrand,
      unit: newUnit,
      stockQty: Number(newStockQty) || 0,
      purchaseRate: Number(newPurchaseRate) || 0,
      sellingRate: Number(newSellingRate) || 0,
    };

    if (!categorySuggestions.some((c) => c.toLowerCase() === trimmedCategory.toLowerCase())) {
      const nextCats = [...savedCategories, trimmedCategory];
      setSavedCategories(nextCats);
      try {
        localStorage.setItem("product_categories", JSON.stringify(nextCats));
      } catch {
        // ignore storage errors
      }
    }

    if (trimmedBrand && !brandSuggestions.some((b) => b.toLowerCase() === trimmedBrand.toLowerCase())) {
      const nextBrands = [...savedBrands, trimmedBrand];
      setSavedBrands(nextBrands);
      try {
        localStorage.setItem("product_brands", JSON.stringify(nextBrands));
      } catch {
        // ignore storage errors
      }
    }

    const updated = [newProd, ...products];
    setProducts(updated);
    localStorage.setItem("astgd_products", JSON.stringify(updated));
    window.dispatchEvent(new Event("storage"));
    setShowAddModal(false);
    setSuccessToast(`New product "${newProd.name}" (Model: ${newProd.modelNo}, Serial: ${newProd.serialNo}) added successfully!`);
    setTimeout(() => setSuccessToast(""), 4000);
  };

  const handleDeleteProduct = (id: string, name: string) => {
    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    localStorage.setItem("astgd_products", JSON.stringify(updated));
    setSuccessToast(`"${name}" removed from product list.`);
    setTimeout(() => setSuccessToast(""), 3000);
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.bengaliName.includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.modelNo && p.modelNo.toLowerCase().includes(q)) ||
        (p.serialNo && p.serialNo.toLowerCase().includes(q))
    );
  }, [products, search]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
      {/* Toast Alert */}
      {successToast && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs flex items-center justify-between gap-3 animate-fade-in shadow-md">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            <span className="font-medium">{successToast}</span>
          </div>
          <button
            onClick={() => setSuccessToast("")}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Model & Serial Tracking
            </span>
            <span className="text-[11px] text-slate-400 font-mono">Product Master Catalog</span>
          </div>
          <h3 className="text-base font-bold text-white mt-1 flex items-center gap-2">
            <Box size={18} className="text-amber-400" />
            <span>Products List & Inventory Catalog</span>
          </h3>
          <p className="text-xs text-slate-400">
            Track specific Model No and Serial No for every product in your catalog
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search code, model, serial, or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400 w-64"
            />
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-all"
          >
            <Plus size={14} />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Products</span>
          <strong className="text-sm font-bold text-white font-mono">{products.length}</strong>
        </div>
        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
          <span className="text-[10px] text-sky-400 uppercase font-mono block">Model No Assigned</span>
          <strong className="text-sm font-bold text-sky-300 font-mono">100% Active</strong>
        </div>
        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
          <span className="text-[10px] text-emerald-400 uppercase font-mono block">Serial No Tracked</span>
          <strong className="text-sm font-bold text-emerald-300 font-mono">100% Active</strong>
        </div>
        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
          <span className="text-[10px] text-amber-400 uppercase font-mono block">Total Stock Qty</span>
          <strong className="text-sm font-bold text-amber-300 font-mono">
            {products.reduce((acc, p) => acc + (p.stockQty || 0), 0).toLocaleString()} units
          </strong>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
            <tr>
              <th className="p-3">Item Code</th>
              <th className="p-3">Product Name & Description</th>
              <th className="p-3">Model No</th>
              <th className="p-3">Serial No</th>
              <th className="p-3">Category & Brand</th>
              <th className="p-3 text-right">Stock</th>
              <th className="p-3 text-right">Purchase Rate</th>
              <th className="p-3 text-right">Selling Rate</th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-6 text-center text-slate-400">
                  No products found
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3 font-mono font-bold text-amber-400 whitespace-nowrap">{p.code}</td>
                  <td className="p-3">
                    <strong className="text-white block font-medium">{p.name}</strong>
                    <span className="text-[11px] text-slate-400">{p.bengaliName}</span>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                      {p.modelNo}
                    </span>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {p.serialNo}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="text-slate-300">{p.category}</div>
                    <div className="text-[10.5px] text-blue-300">{p.brand}</div>
                  </td>
                  <td className="p-3 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                    {p.stockQty.toLocaleString()} {p.unit}
                  </td>
                  <td className="p-3 text-right font-mono text-slate-400 whitespace-nowrap">৳{p.purchaseRate}</td>
                  <td className="p-3 text-right font-mono font-bold text-amber-300 whitespace-nowrap">৳{p.sellingRate}</td>
                  <td className="p-3 text-center whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id, p.name)}
                      title="Delete product"
                      className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add New Product Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 bg-slate-950/75 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/30">
                  <Box size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Add New Product</h4>
                  <p className="text-[11px] text-slate-400">Save product details including Model No and Serial No</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveProduct} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Product Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="GL-10MM-CLR"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    list="product-category-suggestions"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Type or select category"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  <datalist id="product-category-suggestions">
                    {categorySuggestions.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Brand / Manufacturer
                  </label>
                  <input
                    type="text"
                    list="product-brand-suggestions"
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    placeholder="Type or select brand"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  <datalist id="product-brand-suggestions">
                    {brandSuggestions.map((br) => (
                      <option key={br} value={br} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="10mm Clear Toughened Glass"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Alternate Name / Description
                  </label>
                  <input
                    type="text"
                    value={newBengaliName}
                    onChange={(e) => setNewBengaliName(e.target.value)}
                    placeholder="Optional short label or spec"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* MODEL NUMBER & SERIAL NUMBER (Highlighted) */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-sky-900/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-sky-300 uppercase tracking-wide flex items-center gap-1.5">
                    <Tag size={13} className="text-sky-400" />
                    <span>Model & Serial Number Specification</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Required Fields</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-200">
                        Model No *
                      </label>
                      <button
                        type="button"
                        onClick={handleAutoGenerateModel}
                        className="text-[10px] text-sky-400 hover:text-sky-300 underline cursor-pointer"
                      >
                        Auto Model
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={newModelNo}
                      onChange={(e) => setNewModelNo(e.target.value)}
                      placeholder="GL-10MM-CLR-T"
                      className="w-full px-3 py-2 bg-slate-800 border border-sky-600/40 rounded-xl font-mono text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-200">
                        Serial No *
                      </label>
                      <button
                        type="button"
                        onClick={handleAutoGenerateSerial}
                        className="text-[10px] text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
                      >
                        Auto Serial
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={newSerialNo}
                      onChange={(e) => setNewSerialNo(e.target.value)}
                      placeholder="SN-2026-GL001"
                      className="w-full px-3 py-2 bg-slate-800 border border-emerald-600/40 rounded-xl font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing & Stock */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Unit
                  </label>
                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="">— Select —</option>
                    {UNIT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Opening Stock
                  </label>
                  <input
                    type="number"
                    value={newStockQty}
                    onChange={(e) => setNewStockQty(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl font-mono text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Purchase Rate (৳)
                  </label>
                  <input
                    type="number"
                    value={newPurchaseRate}
                    onChange={(e) => setNewPurchaseRate(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl font-mono text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-amber-300 block mb-1">
                    Selling Rate (৳)
                  </label>
                  <input
                    type="number"
                    value={newSellingRate}
                    onChange={(e) => setNewSellingRate(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  <Check size={15} />
                  <span>Save Product</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

interface WarehouseEntry {
  id: string;
  name: string;
  location: string;
  capacity: string;
  manager: string;
  phone: string;
}

export function SetupWarehousesView() {
  const [warehouses, setWarehouses] = useState<WarehouseEntry[]>(() => {
    try {
      const raw = localStorage.getItem("company_warehouses");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("");
  const [manager, setManager] = useState("");
  const [phone, setPhone] = useState("");

  const persistWarehouses = (next: WarehouseEntry[]) => {
    setWarehouses(next);
    try {
      localStorage.setItem("company_warehouses", JSON.stringify(next));
      window.dispatchEvent(new Event("storage"));
    } catch {
      // ignore storage errors
    }
  };

  const handleAddWarehouse = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;
    const entry: WarehouseEntry = {
      id: `wh-${Date.now()}`,
      name: cleanName,
      location: location.trim(),
      capacity: capacity.trim(),
      manager: manager.trim(),
      phone: phone.trim(),
    };
    persistWarehouses([...warehouses, entry]);
    setName("");
    setLocation("");
    setCapacity("");
    setManager("");
    setPhone("");
  };

  const handleRemoveWarehouse = (id: string) => {
    persistWarehouses(warehouses.filter((w) => w.id !== id));
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-4xl mx-auto space-y-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Warehouse size={18} className="text-amber-400" />
            <span>Warehouses & Depot Management</span>
          </h3>
          <p className="text-xs text-slate-400">
            Factory, showroom, and on-site stock storage locations
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          {warehouses.length} {warehouses.length === 1 ? "Warehouse" : "Warehouses"}
        </span>
      </div>

      <form onSubmit={handleAddWarehouse} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Warehouse / Depot Name *"
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
        />
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Address / Location"
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
        />
        <input
          type="text"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          placeholder="Capacity / Description"
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
        />
        <input
          type="text"
          value={manager}
          onChange={(e) => setManager(e.target.value)}
          placeholder="Manager / In-charge"
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
        />
        <input
          type="text"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone Number"
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} />
          <span>Add Warehouse</span>
        </button>
      </form>

      {warehouses.length === 0 ? (
        <div className="p-8 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center space-y-1">
          <p className="text-sm font-semibold text-slate-300">No warehouses added yet</p>
          <p className="text-xs text-slate-500">
            Whenever needed, you can add your warehouse or depot details from above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {warehouses.map((w) => (
            <div
              key={w.id}
              className="p-5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-3 hover:border-amber-500/50 transition-all shadow-md"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Active Warehouse
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveWarehouse(w.id)}
                    title="Delete warehouse"
                    className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
                <h4 className="text-sm font-bold text-white">{w.name}</h4>
                {w.location && (
                  <div className="text-xs text-slate-300 pt-1">
                    📍 {w.location}
                  </div>
                )}
              </div>

              {(w.capacity || w.manager || w.phone) && (
                <div className="pt-3 border-t border-slate-800 text-xs space-y-1">
                  {w.capacity && (
                    <div className="text-emerald-400 font-mono text-[11px]">
                      Capacity: {w.capacity}
                    </div>
                  )}
                  {(w.manager || w.phone) && (
                    <div className="text-slate-400 text-[11px]">
                      In-charge: {w.manager}{w.phone ? ` (${w.phone})` : ""}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SetupCloudSyncView() {
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState("Server ready");

  const handleRunSync = async () => {
    setSyncing(true);
    try {
      const res = await syncMasterInvoicesWithServer();
      const now = new Date().toLocaleTimeString("en-US");
      setLastSync(
        res.connected
          ? `Today at ${now} (${res.invoices.length} invoices synced to server)`
          : `Today at ${now} (${res.invoices.length} saved in local master archive)`
      );
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <RefreshCw size={18} className="text-amber-400" />
              <span>Offline Invoice & Memo Server Sync</span>
            </h3>
            <p className="text-xs text-slate-400">
              Keep all generated invoices updated in the secure server database and master archive
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            Server Connected
          </span>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-white font-bold block">Last Synced:</span>
              <span className="text-slate-400">{lastSync}</span>
            </div>
            <span className="text-emerald-400 font-mono text-xs font-bold">All records up to date</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-white font-bold block">Sync Status:</span>
              <span className="text-slate-400">Invoices, purchase memos & customer ledgers synced</span>
            </div>
            <button
              onClick={() => void handleRunSync()}
              disabled={syncing}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md disabled:opacity-50"
            >
              <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
              <span>{syncing ? "Syncing..." : "Sync Now"}</span>
            </button>
          </div>
        </div>
      </div>

      <ServerInvoiceControlPanel />
    </div>
  );
}

// -------------------------------------------------------------
// ADDITIONAL MODULE VIEWS (Customer Payments, Returns, Transfers, Expenses, Setup)
// -------------------------------------------------------------

export function CustomerPaymentEntryView({
  customers,
  companyProfile,
  onRecordPayment
}: {
  customers: CustomerItem[];
  companyProfile?: CompanyProfile;
  onRecordPayment: (customerId: string, amount: number, method: string, note: string) => void;
}) {
  const defaultCust = customers.find((c) => c.dueAmount > 0) || customers[0];
  const [entryMode, setEntryMode] = useState<"existing" | "new">(customers.length > 0 ? "existing" : "new");
  const [selectedCustId, setSelectedCustId] = useState(defaultCust?.id || "");
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [newCustomerPrevDue, setNewCustomerPrevDue] = useState<string>("");
  const [amountInput, setAmountInput] = useState<string>(defaultCust && defaultCust.dueAmount > 0 ? String(defaultCust.dueAmount) : "");
  const [method, setMethod] = useState("Cash");
  const [note, setNote] = useState("Payment received");
  const [success, setSuccess] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<MoneyReceiptItem | null>(null);

  const selectedCust = customers.find((c) => c.id === selectedCustId);
  const numericAmount = Math.max(0, Number(amountInput) || 0);
  const previousDue =
    entryMode === "existing"
      ? selectedCust?.dueAmount || 0
      : Math.max(0, Number(newCustomerPrevDue) || 0);
  const remainingDue = Math.max(0, previousDue - numericAmount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericAmount <= 0) return;

    const todayIso = new Date().toISOString().split("T")[0];
    const receiptNo = `MR-${todayIso.slice(2).replace(/-/g, "")}-${Math.floor(100 + Math.random() * 900)}`;

    if (entryMode === "existing") {
      if (!selectedCust) return;
      onRecordPayment(selectedCust.id, numericAmount, method, note);
      const receipt: MoneyReceiptItem = {
        id: `rc-${Date.now()}`,
        receiptNo,
        customer: selectedCust.name,
        customerPhone: selectedCust.phone,
        date: todayIso,
        previousDue,
        amount: numericAmount,
        remainingDue,
        mode: method,
        purpose: note.trim() || "Due payment received",
        receiptType: previousDue > 0 ? "Due Payment" : "New Payment",
      };
      saveMoneyReceipt(receipt);
      setActiveReceipt(receipt);
    } else {
      if (!newCustomerName.trim()) return;
      const receipt: MoneyReceiptItem = {
        id: `rc-${Date.now()}`,
        receiptNo,
        customer: newCustomerName.trim(),
        customerPhone: newCustomerPhone.trim(),
        date: todayIso,
        previousDue,
        amount: numericAmount,
        remainingDue,
        mode: method,
        purpose: note.trim() || "New payment received",
        receiptType: previousDue > 0 ? "Due Payment" : "New Payment",
      };
      saveMoneyReceipt(receipt);
      setActiveReceipt(receipt);
      setNewCustomerName("");
      setNewCustomerPhone("");
      setNewCustomerPrevDue("");
    }

    setAmountInput("");
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2500);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-5 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <CreditCard size={18} className="text-teal-400" />
            <span>Customer Payments & Money Receipt</span>
          </h3>
          <p className="text-xs text-slate-400">
            পূর্বের বাকি ও নতুন জমা গ্রহণ করে সরাসরি Money Receipt প্রিন্ট করুন
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30 font-mono">
          MR-REC
        </span>
      </div>

      {/* Mode toggle: Existing Due vs New Customer Payment */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800 text-xs font-bold">
        <button
          type="button"
          onClick={() => setEntryMode("existing")}
          className={cn(
            "py-2 rounded-lg transition-all cursor-pointer",
            entryMode === "existing"
              ? "bg-teal-600 text-white shadow"
              : "text-slate-400 hover:text-white"
          )}
        >
          Existing Customer (পূর্বের বাকি)
        </button>
        <button
          type="button"
          onClick={() => setEntryMode("new")}
          className={cn(
            "py-2 rounded-lg transition-all cursor-pointer",
            entryMode === "new"
              ? "bg-amber-500 text-slate-950 shadow"
              : "text-slate-400 hover:text-white"
          )}
        >
          New / Direct Payment (নতুন জমা)
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {entryMode === "existing" ? (
          <>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Select Customer *
              </label>
              <select
                value={selectedCustId}
                onChange={(e) => {
                  setSelectedCustId(e.target.value);
                  const c = customers.find((cust) => cust.id === e.target.value);
                  setAmountInput(c && c.dueAmount > 0 ? String(c.dueAmount) : "");
                }}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-teal-400"
              >
                {customers.length === 0 && <option value="">No customers found</option>}
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.bengaliName ? `(${c.bengaliName})` : ""} — পূর্বের বাকি: ৳{c.dueAmount.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            {selectedCust && (
              <div className="grid grid-cols-3 gap-3 p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold">Total Sales Billed</span>
                  <strong className="text-white font-mono">৳{selectedCust.totalBilled.toLocaleString()}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-emerald-400 block font-bold">Total Paid</span>
                  <strong className="text-emerald-400 font-mono">৳{selectedCust.totalPaid.toLocaleString()}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-rose-400 block font-bold">Previous Due (পূর্বের বাকি)</span>
                  <strong className="text-rose-400 font-mono text-sm">৳{selectedCust.dueAmount.toLocaleString()}</strong>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                required
                placeholder="Customer / party name"
                value={newCustomerName}
                onChange={(e) => setNewCustomerName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Mobile Number
              </label>
              <input
                type="text"
                placeholder="017xxxxxxxx"
                value={newCustomerPhone}
                onChange={(e) => setNewCustomerPhone(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-rose-300 block mb-1">
                Previous Due (যদি থাকে)
              </label>
              <input
                type="number"
                min={0}
                step="any"
                placeholder="0"
                value={newCustomerPrevDue}
                onChange={(e) => setNewCustomerPrevDue(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-rose-300 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Payment / Deposit Amount (আজকের জমা ৳) *
            </label>
            <input
              type="number"
              required
              min={1}
              step="any"
              placeholder="0"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-mono font-bold text-emerald-400 focus:outline-none focus:border-teal-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Payment Method *
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-teal-400"
            >
              <option value="Cash">Cash (Counter)</option>
              <option value="Bank Cheque / Deposit">Bank Cheque / Direct Deposit</option>
              <option value="bKash / Nagad (Merchant)">bKash / Nagad (Merchant Account)</option>
              <option value="Online Fund Transfer">Online Fund Transfer (NPSB/BEFTN)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            Note / Receipt Remarks
          </label>
          <input
            type="text"
            placeholder="e.g., Cheque #78423 or Invoice #094"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-teal-400"
          />
        </div>

        {/* Live Balance Summary Box */}
        <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-950 border border-teal-500/30 text-xs">
          <div>
            <span className="text-[10px] text-slate-400 block font-bold">পূর্বের বাকি (Prev Due)</span>
            <strong className="text-amber-300 font-mono text-sm">৳{previousDue.toLocaleString()}</strong>
          </div>
          <div>
            <span className="text-[10px] text-emerald-400 block font-bold">আজকের জমা (Paid)</span>
            <strong className="text-emerald-400 font-mono text-sm">৳{numericAmount.toLocaleString()}</strong>
          </div>
          <div>
            <span className="text-[10px] text-rose-400 block font-bold">অবশিষ্ট বাকি (Balance)</span>
            <strong className={cn("font-mono text-sm", remainingDue > 0 ? "text-rose-400" : "text-emerald-400")}>
              {remainingDue > 0 ? `৳${remainingDue.toLocaleString()}` : "৳0 (Paid)"}
            </strong>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-teal-600/30"
        >
          {success ? (
            <>
              <CheckCircle2 size={16} className="text-emerald-300" />
              <span>Payment saved & Money Receipt ready!</span>
            </>
          ) : (
            <>
              <Printer size={16} />
              <span>Confirm Payment & Print Money Receipt</span>
            </>
          )}
        </button>
      </form>

      {activeReceipt && (
        <MoneyReceiptPrintModal
          receipt={activeReceipt}
          companyProfile={companyProfile}
          onClose={() => setActiveReceipt(null)}
        />
      )}
    </div>
  );
}

// -------------------------------------------------------------
// RETURN SUB-VIEWS (New Product Return & Product Return List)
// -------------------------------------------------------------
// -------------------------------------------------------------
// RETURN SUB-VIEWS (New Product Return, Product Return List, Customer Return, Company Return)
// -------------------------------------------------------------

export interface ProductReturnItem {
  id: string;
  returnNo: string;
  returnType?: "Customer Return" | "Company Return";
  customerName: string; // Party name (Customer name or Supplier/Company name)
  supplierName?: string;
  partyPhone?: string;
  invoiceNo: string; // Invoice or Purchase Memo reference
  itemDescription: string;
  modelNo?: string;
  serialNo?: string;
  quantityReturned: string;
  refundOrCreditAmount: number;
  returnReason: string;
  returnDate: string;
  status: "Credit Approved" | "Replaced" | "Pending Inspection" | "Deducted from Due" | "Refunded";
  actionType?: "Credit Note" | "Deduct from Due" | "Cash Refund" | "Replacement Claim";
  notes?: string;
}

export const INITIAL_PRODUCT_RETURNS: ProductReturnItem[] = [];

export function NewProductReturnFormView({
  companyProfile,
  onReturnCreated
}: {
  companyProfile: CompanyProfile;
  onReturnCreated: () => void;
}) {
  const [returnType, setReturnType] = useState<"Customer Return" | "Company Return">("Customer Return");
  const [partyName, setPartyName] = useState("");
  const [partyPhone, setPartyPhone] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("INV-2026-");
  const [itemDescription, setItemDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [creditAmount, setCreditAmount] = useState<number>(8500);
  const [reason, setReason] = useState("Size mismatch / Site change");
  const [actionType, setActionType] = useState<"Credit Note" | "Deduct from Due" | "Cash Refund" | "Replacement Claim">("Credit Note");
  const [notes, setNotes] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partyName || !itemDescription) return;

    const newReturn: ProductReturnItem = {
      id: "ret-" + Date.now(),
      returnNo: "RET-" + new Date().getFullYear() + "-" + Math.floor(100 + Math.random() * 900),
      returnType,
      customerName: partyName,
      supplierName: returnType === "Company Return" ? partyName : undefined,
      partyPhone,
      invoiceNo,
      itemDescription,
      quantityReturned: quantity,
      refundOrCreditAmount: creditAmount,
      returnReason: reason,
      returnDate: new Date().toISOString().split("T")[0],
      status: actionType === "Deduct from Due" ? "Deducted from Due" : "Credit Approved",
      actionType,
      notes
    };

    const saved = localStorage.getItem("astgd_product_returns");
    const existing: ProductReturnItem[] = saved ? JSON.parse(saved) : INITIAL_PRODUCT_RETURNS;
    localStorage.setItem("astgd_product_returns", JSON.stringify([newReturn, ...existing]));

    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onReturnCreated();
    }, 1200);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto shadow-xl space-y-5">
      <div className="border-b border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <FolderPlus size={18} className="text-rose-400" />
            <span>New Product Return Voucher</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {companyProfile.name || companyProfile.bengaliName} • Record customer sales returns or supplier company returns
          </p>
        </div>

        {/* Type Selector Toggle */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setReturnType("Customer Return");
              setActionType("Credit Note");
              setInvoiceNo("INV-2026-");
            }}
            className={cn(
              "px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5",
              returnType === "Customer Return"
                ? "bg-rose-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            )}
          >
            <Users size={12} />
            <span>Customer Return</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setReturnType("Company Return");
              setActionType("Deduct from Due");
              setInvoiceNo("MEMO-2026-");
            }}
            className={cn(
              "px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5",
              returnType === "Company Return"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            )}
          >
            <Building2 size={12} />
            <span>Company Return</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {returnType === "Customer Return" ? "Customer Name *" : "Company / Mill Name *"}
            </label>
            <input
              type="text"
              required
              placeholder={returnType === "Customer Return" ? "Customer or company name" : "e.g., Nasir Glass, PHP, KAI"}
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {returnType === "Customer Return" ? "Original Sales Invoice No" : "Purchase Memo / Challan No"}
            </label>
            <input
              type="text"
              placeholder={returnType === "Customer Return" ? "INV-2026-xxx" : "MEMO-2026-xxx"}
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            Returned Product Description *
          </label>
          <input
            type="text"
            required
            placeholder="e.g., 10mm tempered glass (40 x 48 in) or 3-inch Thai section"
            value={itemDescription}
            onChange={(e) => setItemDescription(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Return Quantity
            </label>
            <input
              type="text"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Return / Credit Value (৳)
            </label>
            <input
              type="number"
              value={creditAmount}
              onChange={(e) => setCreditAmount(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono font-bold text-rose-300 focus:outline-none focus:border-rose-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Settlement Method
            </label>
            <select
              value={actionType}
              onChange={(e) => setActionType(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400"
            >
              <option value="Credit Note">Issue Credit Note</option>
              <option value="Deduct from Due">Deduct from Due</option>
              <option value="Replacement Claim">Replacement Claim</option>
              <option value="Cash Refund">Cash Refund</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Reason for Return
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400"
            >
              <option value="Size mismatch / Site change">Size mismatch / Site change</option>
              <option value="Damaged / Cracked or chipped edge">Damaged / Cracked or chipped edge</option>
              <option value="Mill defect / Bubbles or wave">Mill defect / Bubbles or wave</option>
              <option value="Wrong model or color delivered">Wrong model or color delivered</option>
              <option value="Excess material surplus">Excess material surplus</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Notes / Site Reference
            </label>
            <input
              type="text"
              placeholder="Additional note or voucher remarks..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-rose-600/30"
        >
          {success ? (
            <>
              <CheckCircle2 size={16} className="text-emerald-300" />
              <span>Return voucher saved successfully!</span>
            </>
          ) : (
            <>
              <FolderPlus size={16} />
              <span>Save Return Voucher & Issue Credit Note</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

// -------------------------------------------------------------
// CUSTOMER RETURN VIEW (Dedicated Customer Sales Return Hub)
// -------------------------------------------------------------

export function CustomerReturnView({
  companyProfile,
  customers,
  onReturnSaved
}: {
  companyProfile: CompanyProfile;
  customers: CustomerItem[];
  onReturnSaved?: () => void;
}) {
  const [tab, setTab] = useState<"form" | "list">("form");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [customerName, setCustomerName] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("INV-2026-");
  const [modelNo, setModelNo] = useState("GL-10MM-CLR-T");
  const [serialNo, setSerialNo] = useState("SN-2026-GL001");
  const [itemDescription, setItemDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [creditAmount, setCreditAmount] = useState<number>(12500);
  const [reason, setReason] = useState("Size mismatch / Site change");
  const [actionType, setActionType] = useState<"Credit Note" | "Deduct from Due" | "Cash Refund">("Deduct from Due");
  const [notes, setNotes] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewVoucher, setViewVoucher] = useState<ProductReturnItem | null>(null);

  const [returnsList, setReturnsList] = useState<ProductReturnItem[]>(() => {
    const saved = localStorage.getItem("astgd_product_returns");
    const parsed: ProductReturnItem[] = saved ? JSON.parse(saved) : INITIAL_PRODUCT_RETURNS;
    return parsed.filter((r) => r.returnType === "Customer Return" || !r.returnType);
  });

  const selectedCustomerObj = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId),
    [customers, selectedCustomerId]
  );

  const handleCustomerSelect = (id: string) => {
    setSelectedCustomerId(id);
    const found = customers.find((c) => c.id === id);
    if (found) {
      setCustomerName(found.name);
    }
  };

  const handleSaveCustomerReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !itemDescription || creditAmount <= 0) return;

    const newReturn: ProductReturnItem = {
      id: "ret-cust-" + Date.now(),
      returnNo: "RET-CUST-" + Math.floor(1000 + Math.random() * 9000),
      returnType: "Customer Return",
      customerName,
      partyPhone: selectedCustomerObj?.phone || "",
      invoiceNo,
      modelNo,
      serialNo,
      itemDescription,
      quantityReturned: quantity,
      refundOrCreditAmount: creditAmount,
      returnReason: reason,
      returnDate: new Date().toISOString().split("T")[0],
      status: actionType === "Deduct from Due" ? "Deducted from Due" : "Credit Approved",
      actionType,
      notes
    };

    const saved = localStorage.getItem("astgd_product_returns");
    const allReturns: ProductReturnItem[] = saved ? JSON.parse(saved) : INITIAL_PRODUCT_RETURNS;
    const updated = [newReturn, ...allReturns];
    localStorage.setItem("astgd_product_returns", JSON.stringify(updated));

    // Update customer dues if deducted from due
    if (actionType === "Deduct from Due" && selectedCustomerObj) {
      const updatedCustomers = customers.map((c) => {
        if (c.id === selectedCustomerObj.id) {
          const newDue = Math.max(0, c.dueAmount - creditAmount);
          return {
            ...c,
            dueAmount: newDue,
            lastPaymentDate: new Date().toISOString().split("T")[0]
          };
        }
        return c;
      });
      localStorage.setItem("astgd_customers", JSON.stringify(updatedCustomers));
    }

    setReturnsList((prev) => [newReturn, ...prev]);
    setSuccessMsg(`Return voucher for "${customerName}" (৳${creditAmount.toLocaleString()}) saved successfully!`);
    setTimeout(() => {
      setSuccessMsg("");
      setTab("list");
      if (onReturnSaved) onReturnSaved();
    }, 1200);
  };

  const totalReturned = useMemo(
    () => returnsList.reduce((acc, r) => acc + (r.refundOrCreditAmount || 0), 0),
    [returnsList]
  );
  const totalDeducted = useMemo(
    () => returnsList.filter((r) => r.actionType === "Deduct from Due").reduce((acc, r) => acc + (r.refundOrCreditAmount || 0), 0),
    [returnsList]
  );

  const filteredReturns = useMemo(() => {
    if (!searchQuery.trim()) return returnsList;
    const q = searchQuery.toLowerCase();
    return returnsList.filter(
      (r) =>
        r.customerName.toLowerCase().includes(q) ||
        r.returnNo.toLowerCase().includes(q) ||
        r.invoiceNo.toLowerCase().includes(q) ||
        r.itemDescription.toLowerCase().includes(q)
    );
  }, [returnsList, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Banner & KPI Cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <Users size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  Customer Sales Return
                </span>
                <span className="text-[11px] text-slate-400 font-mono">Customer Return Hub</span>
              </div>
              <h3 className="text-lg font-black text-white mt-0.5">
                Customer Returns, Refunds & Due Adjustments
              </h3>
            </div>
          </div>

          {/* Sub-Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-bold">
            <button
              onClick={() => setTab("form")}
              className={cn(
                "px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5",
                tab === "form"
                  ? "bg-rose-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              )}
            >
              <Plus size={13} />
              <span>New Customer Return</span>
            </button>
            <button
              onClick={() => setTab("list")}
              className={cn(
                "px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5",
                tab === "list"
                  ? "bg-rose-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              )}
            >
              <History size={13} />
              <span>Customer Return List ({returnsList.length})</span>
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">
              Total Customer Return Value
            </span>
            <div className="text-xl font-black font-mono text-white mt-1">
              ৳{totalReturned.toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Total {returnsList.length} vouchers</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-emerald-400 block font-mono">
              Deducted from Customer Due
            </span>
            <div className="text-xl font-black font-mono text-emerald-400 mt-1">
              ৳{totalDeducted.toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Reduced from receivables ledger</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-rose-400 block font-mono">
              Credit Notes & Refunds
            </span>
            <div className="text-xl font-black font-mono text-rose-300 mt-1">
              ৳{(totalReturned - totalDeducted).toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Balance usable on future purchases</span>
          </div>
        </div>
      </div>

      {/* Tab 1: New Customer Return Form */}
      {tab === "form" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto shadow-xl space-y-5">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <RotateCcw size={16} className="text-rose-400" />
              <span>Customer Return & Credit Voucher Form</span>
            </h4>
            <span className="text-xs text-slate-400 font-mono">{companyProfile.name}</span>
          </div>

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveCustomerReturn} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Select Customer *
                </label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => handleCustomerSelect(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400"
                >
                  <option value="">-- Select customer from list --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.dueAmount > 0 ? `(Current Due: ৳${c.dueAmount.toLocaleString()})` : "(Paid)"}
                    </option>
                  ))}
                </select>
                {selectedCustomerObj && (
                  <div className="mt-1.5 text-[11px] flex items-center justify-between text-slate-400 font-mono bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                    <span>Phone: {selectedCustomerObj.phone}</span>
                    <span className="text-rose-400 font-bold">Due: ৳{selectedCustomerObj.dueAmount.toLocaleString()}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Or Enter Customer Name Directly *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Customer or company name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Original Sales Invoice / Reference No
                </label>
                <input
                  type="text"
                  placeholder="e.g., INV-2026-104"
                  value={invoiceNo}
                  onChange={(e) => setInvoiceNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Returned Quantity
                </label>
                <input
                  type="text"
                  placeholder="Enter quantity and unit"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Returned Product Model No
                </label>
                <input
                  type="text"
                  placeholder="e.g., GL-10MM-CLR-T"
                  value={modelNo}
                  onChange={(e) => setModelNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-sky-300 placeholder-slate-500 focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Serial No
                </label>
                <input
                  type="text"
                  placeholder="e.g., SN-2026-GL001"
                  value={serialNo}
                  onChange={(e) => setSerialNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-emerald-300 placeholder-slate-500 focus:outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Returned Product Description *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., 10mm tempered glass (40 x 48 in) or 4-inch Thai silver section"
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Return / Credit Value (৳) *
                </label>
                <input
                  type="number"
                  required
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-mono font-bold text-rose-300 focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Settlement Method
                </label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400 font-bold"
                >
                  <option value="Deduct from Due">Deduct from Customer Due</option>
                  <option value="Credit Note">Issue Credit Note (Future Purchase Credit)</option>
                  <option value="Cash Refund">Cash Refund</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Reason for Return
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400"
                >
                  <option value="Size mismatch / Site change">Size mismatch / Site change</option>
                  <option value="Scratch, bubble or chipped edge">Scratch, bubble or chipped edge</option>
                  <option value="Wrong model or color delivered">Wrong model or color delivered</option>
                  <option value="Excess material surplus">Excess material surplus</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Notes / Voucher Remarks
                </label>
                <input
                  type="text"
                  placeholder="Project site or approval details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-rose-600/30"
            >
              <CheckCircle2 size={16} />
              <span>Confirm Customer Return Voucher</span>
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: Customer Returns List */}
      {tab === "list" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Users size={18} className="text-rose-400" />
                <span>Customer Returns Register</span>
              </h4>
              <p className="text-xs text-slate-400">
                Complete ledger and history of returned items from customers
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search customer, invoice, or item..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-rose-400 w-64"
                />
              </div>
              <button
                onClick={() => setTab("form")}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Plus size={14} />
                <span>New Return</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                <tr>
                  <th className="p-3">Return No</th>
                  <th className="p-3">Customer & Reference</th>
                  <th className="p-3">Returned Item & Qty</th>
                  <th className="p-3">Reason</th>
                  <th className="p-3 text-right">Return Value</th>
                  <th className="p-3">Settlement</th>
                  <th className="p-3">Date</th>
                  <th className="p-3 text-center">Voucher</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {filteredReturns.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-rose-400">{r.returnNo}</td>
                    <td className="p-3">
                      <strong className="text-white block">{r.customerName}</strong>
                      <span className="text-[10px] font-mono text-slate-400">Ref: {r.invoiceNo}</span>
                    </td>
                    <td className="p-3">
                      <div>{r.itemDescription}</div>
                      <span className="text-[10px] text-amber-300 font-mono">{r.quantityReturned}</span>
                    </td>
                    <td className="p-3 text-slate-300 text-[11px]">{r.returnReason}</td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-400">
                      ৳{r.refundOrCreditAmount.toLocaleString()}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                        {r.actionType || "Credit Note"}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-slate-400">{r.returnDate}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setViewVoucher(r)}
                        className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-slate-950 font-bold text-[10px] transition-colors cursor-pointer"
                      >
                        Print Voucher
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Voucher Print Modal */}
      {viewVoucher && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h4 className="font-bold text-white text-base">Customer Return Credit Memo</h4>
                <p className="text-xs text-slate-400 font-mono">{viewVoucher.returnNo}</p>
              </div>
              <button
                onClick={() => setViewVoucher(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs bg-slate-950 p-4 rounded-xl border border-slate-800 font-sans">
              <div className="flex justify-between border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Company:</span>
                <strong className="text-white">{companyProfile.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Customer Name:</span>
                <strong className="text-white">{viewVoucher.customerName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Original Invoice:</span>
                <span className="font-mono text-amber-300">{viewVoucher.invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Returned Item:</span>
                <span className="text-slate-200">{viewVoucher.itemDescription} ({viewVoucher.quantityReturned})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Reason:</span>
                <span className="text-slate-300">{viewVoucher.returnReason}</span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2 text-sm">
                <span className="font-bold text-slate-300">Credit / Return Value:</span>
                <strong className="font-mono text-emerald-400 font-bold">৳{viewVoucher.refundOrCreditAmount.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Settlement Status:</span>
                <span className="font-bold text-rose-300">{viewVoucher.actionType || "Credit Note"} ({viewVoucher.status})</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setViewVoucher(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Printer size={14} />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// COMPANY RETURN VIEW (Dedicated Supplier / Mill Purchase Return Hub)
// -------------------------------------------------------------

export function CompanyReturnView({
  companyProfile,
  suppliers,
  onReturnSaved
}: {
  companyProfile: CompanyProfile;
  suppliers: SupplierItem[];
  onReturnSaved?: () => void;
}) {
  const [tab, setTab] = useState<"form" | "list">("form");
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>("");
  const [companyName, setCompanyName] = useState("");
  const [memoNo, setMemoNo] = useState("MEMO-2026-");
  const [modelNo, setModelNo] = useState("GL-10MM-CLR-T");
  const [serialNo, setSerialNo] = useState("SN-2026-GL001");
  const [itemDescription, setItemDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [claimAmount, setClaimAmount] = useState<number>(38500);
  const [reason, setReason] = useState("Mill defect / Bubbles or wave");
  const [actionType, setActionType] = useState<"Deduct from Due" | "Replacement Claim" | "Credit Note">("Deduct from Due");
  const [notes, setNotes] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewVoucher, setViewVoucher] = useState<ProductReturnItem | null>(null);

  const [returnsList, setReturnsList] = useState<ProductReturnItem[]>(() => {
    const saved = localStorage.getItem("astgd_product_returns");
    const parsed: ProductReturnItem[] = saved ? JSON.parse(saved) : INITIAL_PRODUCT_RETURNS;
    return parsed.filter((r) => r.returnType === "Company Return");
  });

  const selectedSupplierObj = useMemo(
    () => suppliers.find((s) => s.id === selectedSupplierId),
    [suppliers, selectedSupplierId]
  );

  const handleSupplierSelect = (id: string) => {
    setSelectedSupplierId(id);
    const found = suppliers.find((s) => s.id === id);
    if (found) {
      setCompanyName(found.name);
    }
  };

  const handleSaveCompanyReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !itemDescription || claimAmount <= 0) return;

    const newReturn: ProductReturnItem = {
      id: "ret-comp-" + Date.now(),
      returnNo: "RET-COMP-" + Math.floor(1000 + Math.random() * 9000),
      returnType: "Company Return",
      customerName: companyName,
      supplierName: companyName,
      partyPhone: selectedSupplierObj?.phone || "",
      invoiceNo: memoNo,
      modelNo,
      serialNo,
      itemDescription,
      quantityReturned: quantity,
      refundOrCreditAmount: claimAmount,
      returnReason: reason,
      returnDate: new Date().toISOString().split("T")[0],
      status: actionType === "Deduct from Due" ? "Deducted from Due" : "Pending Inspection",
      actionType,
      notes
    };

    const saved = localStorage.getItem("astgd_product_returns");
    const allReturns: ProductReturnItem[] = saved ? JSON.parse(saved) : INITIAL_PRODUCT_RETURNS;
    const updated = [newReturn, ...allReturns];
    localStorage.setItem("astgd_product_returns", JSON.stringify(updated));

    // Update supplier dues if deducted from due
    if (actionType === "Deduct from Due" && selectedSupplierObj) {
      const updatedSuppliers = suppliers.map((s) => {
        if (s.id === selectedSupplierObj.id) {
          const newDue = Math.max(0, s.dueAmount - claimAmount);
          return {
            ...s,
            dueAmount: newDue,
            lastPaymentDate: new Date().toISOString().split("T")[0]
          };
        }
        return s;
      });
      localStorage.setItem("astgd_suppliers", JSON.stringify(updatedSuppliers));
    }

    setReturnsList((prev) => [newReturn, ...prev]);
    setSuccessMsg(`Company return voucher for "${companyName}" (৳${claimAmount.toLocaleString()}) saved successfully!`);
    setTimeout(() => {
      setSuccessMsg("");
      setTab("list");
      if (onReturnSaved) onReturnSaved();
    }, 1200);
  };

  const totalReturned = useMemo(
    () => returnsList.reduce((acc, r) => acc + (r.refundOrCreditAmount || 0), 0),
    [returnsList]
  );
  const totalDeducted = useMemo(
    () => returnsList.filter((r) => r.actionType === "Deduct from Due").reduce((acc, r) => acc + (r.refundOrCreditAmount || 0), 0),
    [returnsList]
  );

  const filteredReturns = useMemo(() => {
    if (!searchQuery.trim()) return returnsList;
    const q = searchQuery.toLowerCase();
    return returnsList.filter(
      (r) =>
        r.customerName.toLowerCase().includes(q) ||
        r.returnNo.toLowerCase().includes(q) ||
        r.invoiceNo.toLowerCase().includes(q) ||
        r.itemDescription.toLowerCase().includes(q)
    );
  }, [returnsList, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Banner & KPI Cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Building2 size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Company & Mill Return
                </span>
                <span className="text-[11px] text-slate-400 font-mono">Company / Mill Return Hub</span>
              </div>
              <h3 className="text-lg font-black text-white mt-0.5">
                Supplier Company & Mill Returns & Payable Reduction
              </h3>
            </div>
          </div>

          {/* Sub-Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-bold">
            <button
              onClick={() => setTab("form")}
              className={cn(
                "px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5",
                tab === "form"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              )}
            >
              <Plus size={13} />
              <span>New Company Return</span>
            </button>
            <button
              onClick={() => setTab("list")}
              className={cn(
                "px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5",
                tab === "list"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              )}
            >
              <History size={13} />
              <span>Company Return List ({returnsList.length})</span>
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">
              Total Company Return Claims
            </span>
            <div className="text-xl font-black font-mono text-white mt-1">
              ৳{totalReturned.toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Total {returnsList.length} vouchers</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-emerald-400 block font-mono">
              Supplier Payable Reduced
            </span>
            <div className="text-xl font-black font-mono text-emerald-400 mt-1">
              ৳{totalDeducted.toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Deducted from supplier balance</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-amber-400 block font-mono">
              Replacement / Credit Claims
            </span>
            <div className="text-xl font-black font-mono text-amber-300 mt-1">
              ৳{(totalReturned - totalDeducted).toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Pending replacement goods from mill</span>
          </div>
        </div>
      </div>

      {/* Tab 1: New Company Return Form */}
      {tab === "form" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto shadow-xl space-y-5">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Building2 size={16} className="text-emerald-400" />
              <span>Company / Mill Return Challan Voucher Form</span>
            </h4>
            <span className="text-xs text-slate-400 font-mono">{companyProfile.name}</span>
          </div>

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveCompanyReturn} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Select Supplier / Mill Company *
                </label>
                <select
                  value={selectedSupplierId}
                  onChange={(e) => handleSupplierSelect(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
                >
                  <option value="">-- Select supplier company --</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.dueAmount > 0 ? `(Payable Due: ৳${s.dueAmount.toLocaleString()})` : "(Paid)"}
                    </option>
                  ))}
                </select>
                {selectedSupplierObj && (
                  <div className="mt-1.5 text-[11px] flex items-center justify-between text-slate-400 font-mono bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                    <span>Material: {selectedSupplierObj.materialType}</span>
                    <span className="text-rose-400 font-bold">Payable Due: ৳{selectedSupplierObj.dueAmount.toLocaleString()}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Or Enter Company Name Directly *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Nasir Glass, PHP Float Glass, KAI Aluminium"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Purchase Memo / Challan No
                </label>
                <input
                  type="text"
                  placeholder="e.g., MEMO-2026-881"
                  value={memoNo}
                  onChange={(e) => setMemoNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Returned Quantity
                </label>
                <input
                  type="text"
                  placeholder="Enter quantity and unit"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Product Model No
                </label>
                <input
                  type="text"
                  placeholder="e.g., GL-10MM-CLR-T"
                  value={modelNo}
                  onChange={(e) => setModelNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-sky-300 placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Serial No
                </label>
                <input
                  type="text"
                  placeholder="e.g., SN-2026-GL001"
                  value={serialNo}
                  onChange={(e) => setSerialNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-emerald-300 placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Defective Material / Product Description *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., 10mm tempered clear glass sheet (factory scratch & crack)"
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Claim / Payable Deduction Value (৳) *
                </label>
                <input
                  type="number"
                  required
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-mono font-bold text-emerald-400 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Company Settlement Method
                </label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400 font-bold"
                >
                  <option value="Deduct from Due">Deduct Directly from Supplier Payable</option>
                  <option value="Replacement Claim">Receive Replacement Goods from Mill</option>
                  <option value="Credit Note">Issue Company Credit Note</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Reason for Return
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
                >
                  <option value="Mill defect / Bubbles or wave">Mill defect / Bubbles or wave</option>
                  <option value="Cracked or broken in transit">Cracked or broken in transit</option>
                  <option value="Grade or color shade mismatch">Grade or color shade mismatch</option>
                  <option value="Bending or aluminium section twist">Bending or aluminium section twist</option>
                  <option value="Size or thickness mismatch">Size or thickness mismatch</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Notes / Gate Pass & Truck Reference
                </label>
                <input
                  type="text"
                  placeholder="Delivery challan or driver receiving note..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-emerald-600/30"
            >
              <CheckCircle2 size={16} />
              <span>Confirm Company Return Voucher & Adjust Payable</span>
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: Company Returns List */}
      {tab === "list" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Building2 size={18} className="text-emerald-400" />
                <span>Company & Mill Returns Register</span>
              </h4>
              <p className="text-xs text-slate-400">
                Records of defective materials returned to suppliers and payable adjustments
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search company, memo, or item..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400 w-64"
                />
              </div>
              <button
                onClick={() => setTab("form")}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Plus size={14} />
                <span>New Return</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                <tr>
                  <th className="p-3">Return No</th>
                  <th className="p-3">Company / Mill & Memo</th>
                  <th className="p-3">Returned Item & Qty</th>
                  <th className="p-3">Reason</th>
                  <th className="p-3 text-right">Claim Value (৳)</th>
                  <th className="p-3">Settlement</th>
                  <th className="p-3">Date</th>
                  <th className="p-3 text-center">Voucher</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {filteredReturns.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-emerald-400">{r.returnNo}</td>
                    <td className="p-3">
                      <strong className="text-white block">{r.customerName}</strong>
                      <span className="text-[10px] font-mono text-slate-400">Ref: {r.invoiceNo}</span>
                    </td>
                    <td className="p-3">
                      <div>{r.itemDescription}</div>
                      <span className="text-[10px] text-amber-300 font-mono">{r.quantityReturned}</span>
                    </td>
                    <td className="p-3 text-slate-300 text-[11px]">{r.returnReason}</td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-400">
                      ৳{r.refundOrCreditAmount.toLocaleString()}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-emerald-300 border border-emerald-500/30">
                        {r.actionType || "Deduct from Due"}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-slate-400">{r.returnDate}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setViewVoucher(r)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 font-bold text-[10px] transition-colors cursor-pointer"
                      >
                        Print Memo
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Voucher Print Modal */}
      {viewVoucher && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h4 className="font-bold text-white text-base">Company Return Challan & Credit Memo</h4>
                <p className="text-xs text-slate-400 font-mono">{viewVoucher.returnNo}</p>
              </div>
              <button
                onClick={() => setViewVoucher(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs bg-slate-950 p-4 rounded-xl border border-slate-800 font-sans">
              <div className="flex justify-between border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Sender Company:</span>
                <strong className="text-white">{companyProfile.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Recipient Company / Mill:</span>
                <strong className="text-white">{viewVoucher.customerName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Purchase Challan / Memo:</span>
                <span className="font-mono text-amber-300">{viewVoucher.invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Defective Material:</span>
                <span className="text-slate-200">{viewVoucher.itemDescription} ({viewVoucher.quantityReturned})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Return Reason:</span>
                <span className="text-slate-300">{viewVoucher.returnReason}</span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2 text-sm">
                <span className="font-bold text-slate-300">Payable Deduction / Credit:</span>
                <strong className="font-mono text-emerald-400 font-bold">৳{viewVoucher.refundOrCreditAmount.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Settlement Status:</span>
                <span className="font-bold text-emerald-300">{viewVoucher.actionType} ({viewVoucher.status})</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setViewVoucher(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Printer size={14} />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// UNIFIED PRODUCT RETURN LIST VIEW
// -------------------------------------------------------------

export function ProductReturnListView() {
  const [filterType, setFilterType] = useState<"all" | "Customer Return" | "Company Return">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewVoucher, setViewVoucher] = useState<ProductReturnItem | null>(null);

  const [returns] = useState<ProductReturnItem[]>(() => {
    const saved = localStorage.getItem("astgd_product_returns");
    return saved ? JSON.parse(saved) : INITIAL_PRODUCT_RETURNS;
  });

  const filtered = useMemo(() => {
    return returns.filter((r) => {
      const matchType = filterType === "all" || r.returnType === filterType;
      const matchSearch =
        !searchQuery.trim() ||
        r.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.returnNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.itemDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.modelNo && r.modelNo.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (r.serialNo && r.serialNo.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchType && matchSearch;
    });
  }, [returns, filterType, searchQuery]);

  const customerCount = useMemo(() => returns.filter((r) => r.returnType === "Customer Return" || !r.returnType).length, [returns]);
  const companyCount = useMemo(() => returns.filter((r) => r.returnType === "Company Return").length, [returns]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <History size={18} className="text-rose-400" />
            <span>Product Return List</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Return vouchers ledger for both customers and supplier companies with model & serial tracking
          </p>
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-bold">
            <button
              onClick={() => setFilterType("all")}
              className={cn(
                "px-2.5 py-1 rounded-lg transition-colors cursor-pointer",
                filterType === "all" ? "bg-slate-800 text-white shadow-sm" : "text-slate-400 hover:text-white"
              )}
            >
              All Returns ({returns.length})
            </button>
            <button
              onClick={() => setFilterType("Customer Return")}
              className={cn(
                "px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1",
                filterType === "Customer Return" ? "bg-rose-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              )}
            >
              <Users size={11} />
              <span>Customer Returns ({customerCount})</span>
            </button>
            <button
              onClick={() => setFilterType("Company Return")}
              className={cn(
                "px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1",
                filterType === "Company Return" ? "bg-emerald-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              )}
            >
              <Building2 size={11} />
              <span>Company Returns ({companyCount})</span>
            </button>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search item, model, or serial..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-rose-400 w-52"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
            <tr>
              <th className="p-3">Return No & Type</th>
              <th className="p-3">Customer / Company & Invoice</th>
              <th className="p-3">Returned Item, Model & Serial</th>
              <th className="p-3">Reason</th>
              <th className="p-3 text-right">Return / Credit Value</th>
              <th className="p-3">Method</th>
              <th className="p-3">Date</th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-3 font-mono font-bold">
                  <div className="text-white">{r.returnNo}</div>
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded text-[9px] font-sans font-bold inline-block mt-0.5",
                      r.returnType === "Company Return"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                    )}
                  >
                    {r.returnType === "Company Return" ? "Company Return" : "Customer Return"}
                  </span>
                </td>
                <td className="p-3">
                  <strong className="text-white block">{r.customerName}</strong>
                  <span className="text-[10px] font-mono text-slate-400">Ref: {r.invoiceNo}</span>
                </td>
                <td className="p-3">
                  <div className="text-white font-medium">{r.itemDescription}</div>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[10px] font-mono">
                    <span className="text-amber-300 font-bold">{r.quantityReturned}</span>
                    {r.modelNo && (
                      <span className="px-1.5 py-0.2 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                        {r.modelNo}
                      </span>
                    )}
                    {r.serialNo && (
                      <span className="px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {r.serialNo}
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-3 text-slate-300 text-[11px]">{r.returnReason}</td>
                <td className="p-3 text-right font-mono font-bold text-emerald-400">
                  ৳{r.refundOrCreditAmount.toLocaleString()}
                </td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                    {r.actionType || "Credit Note"}
                  </span>
                </td>
                <td className="p-3 font-mono text-slate-400">{r.returnDate}</td>
                <td className="p-3 text-center">
                  <button
                    onClick={() => setViewVoucher(r)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[10px] border border-slate-700 transition-colors cursor-pointer"
                  >
                    Voucher
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Voucher Detail Modal */}
      {viewVoucher && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h4 className="font-bold text-white text-base">
                  {viewVoucher.returnType === "Company Return" ? "Company Return Memo" : "Customer Return Memo"}
                </h4>
                <p className="text-xs text-slate-400 font-mono">{viewVoucher.returnNo}</p>
              </div>
              <button
                onClick={() => setViewVoucher(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs bg-slate-950 p-4 rounded-xl border border-slate-800 font-sans">
              <div className="flex justify-between">
                <span className="text-slate-400">Type:</span>
                <span className="font-bold text-white">{viewVoucher.returnType || "Customer Return"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Party:</span>
                <strong className="text-white">{viewVoucher.customerName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Invoice / Memo:</span>
                <span className="font-mono text-amber-300">{viewVoucher.invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Material:</span>
                <span className="text-slate-200">{viewVoucher.itemDescription} ({viewVoucher.quantityReturned})</span>
              </div>
              {(viewVoucher.modelNo || viewVoucher.serialNo) && (
                <div className="flex justify-between font-mono">
                  <span className="text-slate-400">Model & Serial No:</span>
                  <span className="text-sky-300">
                    {viewVoucher.modelNo && <span>Model: {viewVoucher.modelNo}</span>}
                    {viewVoucher.modelNo && viewVoucher.serialNo && <span> | </span>}
                    {viewVoucher.serialNo && <span className="text-emerald-300">S/N: {viewVoucher.serialNo}</span>}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400">Reason:</span>
                <span className="text-slate-300">{viewVoucher.returnReason}</span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2 text-sm">
                <span className="font-bold text-slate-300">Return / Credit Value:</span>
                <strong className="font-mono text-emerald-400 font-bold">৳{viewVoucher.refundOrCreditAmount.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Method & Status:</span>
                <span className="font-bold text-rose-300">{viewVoucher.actionType || "Credit Note"} ({viewVoucher.status})</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setViewVoucher(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Printer size={14} />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// PURCHASE SUB-VIEWS (New Purchase Memo, Dealer Return, Dealer Payment)
// -------------------------------------------------------------

export function NewPurchaseMemoFormView({
  suppliers,
  onSaveMemo
}: {
  suppliers: SupplierItem[];
  onSaveMemo: () => void;
}) {
  const [dealerName, setDealerName] = useState(suppliers[0]?.name || "");
  const [memoNo, setMemoNo] = useState("MEMO-" + Math.floor(1000 + Math.random() * 9000));
  const [material, setMaterial] = useState("");
  const [totalQty, setTotalQty] = useState("");
  const [purchaseUnit, setPurchaseUnit] = useState<string>(() => getDefaultUnit());
  const [grandTotal, setGrandTotal] = useState<number>(0);
  const [advancePaid, setAdvancePaid] = useState<number>(0);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const total = Math.max(0, Number(grandTotal) || 0);
    const paid = Math.max(0, Number(advancePaid) || 0);
    const due = Math.max(0, total - paid);
    const cleanMemoNo = memoNo.trim() || "MEMO-" + Math.floor(1000 + Math.random() * 9000);
    const today = new Date().toISOString().split("T")[0];
    const paymentStatus: "Paid" | "Partial" | "Unpaid" =
      due <= 0 && total > 0 ? "Paid" : paid > 0 ? "Partial" : "Unpaid";

    const qtyDisplay = totalQty.trim()
      ? purchaseUnit && !totalQty.toLowerCase().includes(purchaseUnit.toLowerCase())
        ? `${totalQty.trim()} ${purchaseUnit}`
        : totalQty.trim()
      : purchaseUnit || "—";

    const newMemo: PurchaseMemoRecord = {
      id: `memo-${Date.now()}`,
      memoNo: cleanMemoNo,
      dealerName: dealerName.trim() || "Supplier",
      date: today,
      materialCategory: material.trim() || "Purchase Item",
      totalQuantity: qtyDisplay,
      grandTotal: total,
      paidAmount: paid,
      dueBalance: due,
      paymentStatus,
    };

    try {
      const existingRaw = localStorage.getItem(PURCHASE_MEMOS_STORAGE_KEY);
      const existing: PurchaseMemoRecord[] = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(
        PURCHASE_MEMOS_STORAGE_KEY,
        JSON.stringify([newMemo, ...existing])
      );

      // Also sync to astgd_purchases so PO / Purchase list stays in sync
      const existingPurchasesRaw = localStorage.getItem("astgd_purchases");
      const existingPurchases: any[] = existingPurchasesRaw ? JSON.parse(existingPurchasesRaw) : [];
      const qtyNum = Number(String(totalQty).replace(/[^\d.]/g, "")) || 1;
      const newPurchase = {
        id: newMemo.id,
        poNumber: cleanMemoNo,
        date: today,
        vendorName: newMemo.dealerName,
        totalAmount: total,
        depositAmount: paid,
        dueAmount: due,
        status: due <= 0 && total > 0 ? "Completed" : "Pending",
        items: [
          {
            description: newMemo.materialCategory,
            quantity: qtyNum,
            unit: purchaseUnit || undefined,
            unitPrice: qtyNum > 0 ? total / qtyNum : total,
          },
        ],
      };
      localStorage.setItem(
        "astgd_purchases",
        JSON.stringify([newPurchase, ...existingPurchases])
      );
      window.dispatchEvent(new Event("storage"));
    } catch {
      // ignore storage errors
    }

    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onSaveMemo();
    }, 800);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto space-y-5 shadow-xl">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <ShoppingCart size={18} className="text-emerald-400" />
          <span>New Purchase Memo Entry</span>
        </h3>
        <p className="text-xs text-slate-400">
          Record supplier purchase challans, material details, and bill amounts
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Dealer / Supplier Company *
            </label>
            <input
              type="text"
              required
              list="purchase-suppliers-datalist"
              value={dealerName}
              onChange={(e) => setDealerName(e.target.value)}
              placeholder="Select or type supplier name..."
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
            <datalist id="purchase-suppliers-datalist">
              {suppliers.map((s) => (
                <option key={s.id} value={s.name} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Challan / Memo Number *
            </label>
            <input
              type="text"
              required
              value={memoNo}
              onChange={(e) => setMemoNo(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            Material Description *
          </label>
          <input
            type="text"
            required
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
            placeholder="Enter item / material description..."
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Quantity
            </label>
            <input
              type="text"
              value={totalQty}
              onChange={(e) => setTotalQty(e.target.value)}
              placeholder="e.g. 50"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-amber-300 block mb-1">
              Unit (Goj/Sft/Ft/Pcs)
            </label>
            <select
              value={purchaseUnit}
              onChange={(e) => setPurchaseUnit(e.target.value)}
              className="w-full px-2.5 py-2 bg-slate-800 border border-amber-500/40 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-amber-400"
            >
              <option value="">— Select —</option>
              {UNIT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Total Purchase Amount (৳)
            </label>
            <input
              type="number"
              value={grandTotal || ""}
              onChange={(e) => setGrandTotal(Number(e.target.value))}
              placeholder="0"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-emerald-400 block mb-1">
              Amount Paid (৳)
            </label>
            <input
              type="number"
              value={advancePaid || ""}
              onChange={(e) => setAdvancePaid(Number(e.target.value))}
              placeholder="0"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono font-bold text-emerald-400 focus:outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        <div className="p-3 bg-emerald-950/40 rounded-xl border border-emerald-800/40 flex items-center justify-between text-xs">
          <span className="text-slate-300">Remaining Due Balance:</span>
          <strong className="text-rose-400 font-mono text-sm">
            ৳{Math.max(0, grandTotal - advancePaid).toLocaleString()}
          </strong>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-emerald-600/30"
        >
          {success ? (
            <>
              <CheckCircle2 size={16} className="text-emerald-300" />
              <span>Purchase memo saved successfully!</span>
            </>
          ) : (
            <>
              <ShoppingCart size={16} />
              <span>Save Memo Entry & Update Stock</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export function ReturnToDealerFormView({
  suppliers,
  onReturnSaved
}: {
  suppliers: SupplierItem[];
  onReturnSaved: () => void;
}) {
  const [dealerName, setDealerName] = useState(suppliers[0]?.name || "PHP Float Glass Industries");
  const [item, setItem] = useState("5mm Dark Blue Glass (Crack & bubble defect)");
  const [qty, setQty] = useState("");
  const [amount, setAmount] = useState<number>(38500);
  const [reason, setReason] = useState("Mill defect / Quality drop");
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onReturnSaved();
    }, 1200);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto space-y-5 shadow-xl">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <ArrowUpRight size={18} className="text-emerald-400" />
          <span>New Return to Dealer Voucher</span>
        </h3>
        <p className="text-xs text-slate-400">
          Return defective goods to suppliers or mills and reduce your payable balance
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Dealer / Mill Supplier *
            </label>
            <select
              value={dealerName}
              onChange={(e) => setDealerName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Return Adjustment Value (৳)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono font-bold text-emerald-400 focus:outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            Returned Product Description
          </label>
          <input
            type="text"
            value={item}
            onChange={(e) => setItem(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Quantity & Crates
            </label>
            <input
              type="text"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Reason for Return
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-emerald-600/30"
        >
          {success ? (
            <>
              <CheckCircle2 size={16} className="text-emerald-300" />
              <span>Dealer return voucher saved!</span>
            </>
          ) : (
            <>
              <ArrowUpRight size={16} />
              <span>Save Return Note & Adjust Payable</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

// -------------------------------------------------------------
// MISCELLANEOUS SUB-VIEWS (Fund Transfer, Receipt Archive, Expenses, Store Transfer)
// -------------------------------------------------------------

const TRANSFER_ACCOUNTS_STORAGE_KEY = "hr_transfer_accounts";

function loadTransferAccounts(): string[] {
  try {
    const saved = localStorage.getItem(TRANSFER_ACCOUNTS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

function saveTransferAccounts(accounts: string[]) {
  try {
    localStorage.setItem(TRANSFER_ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {}
}

export function LedgerTransferView() {
  const [accounts, setAccounts] = useState<string[]>(() => loadTransferAccounts());
  const [newAccountName, setNewAccountName] = useState("");
  const [showManageAccounts, setShowManageAccounts] = useState(false);

  const [fromAccount, setFromAccount] = useState("");
  const [toAccount, setToAccount] = useState("");
  const [transferAmount, setTransferAmount] = useState<string>("");
  const [transferNote, setTransferNote] = useState("");
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const persistAccounts = (next: string[]) => {
    setAccounts(next);
    saveTransferAccounts(next);
  };

  const handleAddAccount = (name?: string) => {
    const cleaned = (name ?? newAccountName).trim();
    if (!cleaned) return;
    if (!accounts.some((a) => a.toLowerCase() === cleaned.toLowerCase())) {
      persistAccounts([...accounts, cleaned]);
    }
    setNewAccountName("");
  };

  const handleDeleteAccount = (idx: number) => {
    persistAccounts(accounts.filter((_, i) => i !== idx));
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const fromClean = fromAccount.trim();
    const toClean = toAccount.trim();
    const numericAmount = Number(transferAmount);

    if (!fromClean || !toClean) {
      setErrorMsg("Please enter or select both From and To accounts.");
      return;
    }
    if (fromClean.toLowerCase() === toClean.toLowerCase()) {
      setErrorMsg("From Account and To Account must be different.");
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      setErrorMsg("Please enter a valid transfer amount.");
      return;
    }

    setErrorMsg("");
    // Save any newly typed accounts automatically for future use
    let updatedAccounts = [...accounts];
    if (!updatedAccounts.some((a) => a.toLowerCase() === fromClean.toLowerCase())) {
      updatedAccounts.push(fromClean);
    }
    if (!updatedAccounts.some((a) => a.toLowerCase() === toClean.toLowerCase())) {
      updatedAccounts.push(toClean);
    }
    if (updatedAccounts.length !== accounts.length) {
      persistAccounts(updatedAccounts);
    }

    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setTransferAmount("");
      setTransferNote("");
    }, 1800);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ArrowLeftRight size={18} className="text-amber-400" />
            <span>Ledger Fund Transfer</span>
          </h3>
          <p className="text-xs text-slate-400">
            Add your own cash, mobile wallet, or bank accounts and transfer funds between them
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowManageAccounts((v) => !v)}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Plus size={13} />
          <span>Manage Accounts ({accounts.length})</span>
        </button>
      </div>

      {showManageAccounts && (
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newAccountName}
              onChange={(e) => setNewAccountName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddAccount();
                }
              }}
              placeholder="Add account (e.g. Main Cash, Bank A/C, bKash)..."
              className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
            <button
              type="button"
              onClick={() => handleAddAccount()}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs cursor-pointer transition-colors shrink-0"
            >
              Add
            </button>
          </div>
          {accounts.length === 0 ? (
            <p className="text-[11px] text-slate-500 text-center py-2">
              No accounts added yet. Add your accounts above or type them directly in the form below.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {accounts.map((acc, idx) => (
                <span
                  key={`${acc}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                >
                  <span>{acc}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteAccount(idx)}
                    className="text-slate-400 hover:text-rose-400 cursor-pointer"
                    title="Remove account"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleTransfer} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              From Account *
            </label>
            <input
              type="text"
              list="transfer-accounts-list"
              required
              value={fromAccount}
              onChange={(e) => {
                setFromAccount(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="Select or type source account..."
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              To Account *
            </label>
            <input
              type="text"
              list="transfer-accounts-list"
              required
              value={toAccount}
              onChange={(e) => {
                setToAccount(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="Select or type destination account..."
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <datalist id="transfer-accounts-list">
          {accounts.map((acc) => (
            <option key={acc} value={acc} />
          ))}
        </datalist>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            Transfer Amount (৳) *
          </label>
          <input
            type="number"
            required
            min="1"
            step="any"
            value={transferAmount}
            onChange={(e) => {
              setTransferAmount(e.target.value);
              if (errorMsg) setErrorMsg("");
            }}
            placeholder="0"
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-mono font-bold text-amber-300 placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            Note &amp; Cheque / Transaction ID
          </label>
          <input
            type="text"
            value={transferNote}
            onChange={(e) => setTransferNote(e.target.value)}
            placeholder="Optional transfer note or reference ID..."
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        {errorMsg && (
          <p className="text-xs text-rose-400 font-medium">{errorMsg}</p>
        )}

        <button
          type="submit"
          className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
        >
          {success ? (
            <>
              <CheckCircle2 size={16} />
              <span>Funds transferred successfully!</span>
            </>
          ) : (
            <>
              <ArrowLeftRight size={16} />
              <span>Complete Fund Transfer</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export interface MoneyReceiptItem {
  id: string;
  receiptNo: string;
  customer: string;
  customerPhone?: string;
  date: string;
  amount: number;
  previousDue?: number;
  remainingDue?: number;
  totalEstimated?: number;
  mode: string;
  purpose: string;
  receiptType?: "Due Payment" | "New Payment" | "Advance Booking";
  bookingNo?: string;
  itemDescription?: string;
  deliveryDate?: string;
  siteAddress?: string;
  qtyLabel?: string;
}

export const RECEIPTS_STORAGE_KEY = "hr_money_receipts";

export function saveMoneyReceipt(item: MoneyReceiptItem) {
  try {
    const raw = localStorage.getItem(RECEIPTS_STORAGE_KEY);
    const parsed: MoneyReceiptItem[] = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed : [];
    const next = [item, ...list.filter((r) => r.id !== item.id)];
    localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("storage"));
  } catch {}
}

export function MoneyReceiptPrintModal({
  receipt,
  companyProfile,
  onClose,
}: {
  receipt: MoneyReceiptItem;
  companyProfile?: CompanyProfile;
  onClose: () => void;
}) {
  const isBooking = receipt.receiptType === "Advance Booking";
  const prevDue =
    typeof receipt.previousDue === "number"
      ? receipt.previousDue
      : typeof receipt.totalEstimated === "number"
        ? receipt.totalEstimated
        : 0;
  const remaining =
    typeof receipt.remainingDue === "number"
      ? receipt.remainingDue
      : Math.max(0, prevDue - receipt.amount);
  const compName = companyProfile?.name || "HR Technology";
  const compBn = companyProfile?.bengaliName || "";
  const compAddr = companyProfile?.address || "";
  const compPhone = companyProfile?.phone || "";

  const modalContent = (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto print:bg-white print:p-0">
      <div className="w-full max-w-[700px] bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-300 print:rounded-none print:shadow-none print:border-0">
        {/* Printable Area */}
        <div id="printable-money-receipt" className="p-6 sm:p-8 bg-white text-slate-900 space-y-5 font-sans">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b-2 border-slate-800 pb-4">
            <div className="min-w-0">
              <h2 className="text-xl font-black tracking-tight text-slate-900 uppercase">
                {compName}
              </h2>
              {compBn && (
                <div className="text-sm font-bold text-slate-700 mt-0.5">{compBn}</div>
              )}
              {compAddr && <div className="text-xs text-slate-600 mt-1">{compAddr}</div>}
              {compPhone && <div className="text-xs text-slate-600 font-mono">Tel: {compPhone}</div>}
            </div>
            <div className="text-right shrink-0">
              <div className="inline-block px-3 py-1 rounded-md bg-slate-900 text-white text-xs font-black tracking-widest uppercase">
                {isBooking ? "BOOKING RECEIPT" : "MONEY RECEIPT"}
              </div>
              <div className="text-[11px] font-mono text-slate-700 mt-2">
                <div><strong>Receipt No:</strong> {receipt.receiptNo}</div>
                {receipt.bookingNo && (
                  <div><strong>Booking No:</strong> {receipt.bookingNo}</div>
                )}
                <div><strong>Date:</strong> {receipt.date}</div>
              </div>
            </div>
          </div>

          {/* Customer / Booking Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-300 rounded-lg p-3.5 text-xs">
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Received From (গ্রাহক)
              </div>
              <div className="text-sm font-bold text-slate-900">{receipt.customer}</div>
              {receipt.customerPhone && (
                <div className="font-mono text-slate-700">Phone: {receipt.customerPhone}</div>
              )}
              {receipt.siteAddress && (
                <div className="text-slate-700">Site: {receipt.siteAddress}</div>
              )}
            </div>
            <div className="space-y-1 sm:text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Payment Details
              </div>
              <div className="text-slate-800">
                <strong>Method:</strong> {receipt.mode}
              </div>
              <div className="text-slate-800">
                <strong>Type:</strong> {receipt.receiptType || "Payment Receipt"}
              </div>
              {receipt.deliveryDate && (
                <div className="font-mono text-slate-800">
                  <strong>Delivery Date:</strong> {receipt.deliveryDate}
                </div>
              )}
            </div>
          </div>

          {/* Booking Specification (if booking receipt) */}
          {isBooking && (receipt.itemDescription || receipt.qtyLabel) && (
            <div className="border border-slate-300 rounded-lg p-3 text-xs bg-white">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Booking Description / কাজের বিবরণ
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-slate-900 font-semibold">{receipt.itemDescription || "—"}</span>
                {receipt.qtyLabel && (
                  <span className="font-mono font-bold text-slate-800">Qty: {receipt.qtyLabel}</span>
                )}
              </div>
            </div>
          )}

          {/* Due / Payment / Balance Breakdown Table */}
          <div className="border border-slate-800 rounded-lg overflow-hidden">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-800 text-xs uppercase text-slate-700">
                  <th className="py-2 px-3 text-left font-bold">Description (বিবরণ)</th>
                  <th className="py-2 px-3 text-right font-bold w-40">Amount (৳)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-300">
                  <td className="py-2.5 px-3 text-slate-800 font-medium">
                    {isBooking ? "Total Estimated Bill (মোট আনুমানিক বিল)" : "Previous Due (পূর্বের বকেয়া)"}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                    ৳{prevDue.toLocaleString()}
                  </td>
                </tr>
                <tr className="border-b border-slate-300 bg-emerald-50/70">
                  <td className="py-2.5 px-3 text-emerald-900 font-bold">
                    {isBooking ? "Advance Paid Today (অগ্রিম জমা)" : "Amount Received Today (আজকের জমা)"}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-700 text-base">
                    ৳{receipt.amount.toLocaleString()}
                  </td>
                </tr>
                <tr className={remaining > 0 ? "bg-rose-50/80" : "bg-emerald-50/40"}>
                  <td className="py-2.5 px-3 text-slate-900 font-black">
                    Remaining Due (অবশিষ্ট বাকি)
                  </td>
                  <td
                    className={cn(
                      "py-2.5 px-3 text-right font-mono font-black text-base",
                      remaining > 0 ? "text-rose-700" : "text-emerald-700"
                    )}
                  >
                    ৳{remaining.toLocaleString()}
                    {remaining === 0 && (
                      <span className="ml-1.5 text-[10px] font-bold uppercase">(Paid)</span>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Note / Purpose */}
          <div className="text-xs text-slate-700 border border-dashed border-slate-400 rounded-lg px-3 py-2">
            <strong>Remarks / নোট:</strong> {receipt.purpose || "—"}
          </div>

          {/* Signatures */}
          <div className="pt-10 grid grid-cols-2 gap-12 text-center text-xs text-slate-700">
            <div>
              <div className="border-t border-slate-700 pt-1.5 font-semibold">
                Customer Signature (গ্রাহকের স্বাক্ষর)
              </div>
            </div>
            <div>
              <div className="border-t border-slate-700 pt-1.5 font-semibold">
                Authorized Signature (কর্তৃপক্ষের স্বাক্ষর)
              </div>
            </div>
          </div>

          <div className="text-center text-[10px] text-slate-400 pt-2 border-t border-slate-200">
            Thank you for your payment • Official computer-generated receipt
          </div>
        </div>

        {/* Action Bar (hidden when printing) */}
        <div className="px-6 py-3 bg-slate-100 border-t border-slate-300 flex items-center justify-end gap-2.5 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-bold cursor-pointer transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
          >
            <Printer size={15} />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

export function ReceiptArchiveView({ companyProfile }: { companyProfile?: CompanyProfile }) {
  const loadReceipts = (): MoneyReceiptItem[] => {
    try {
      const raw = localStorage.getItem(RECEIPTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  };

  const [receipts, setReceipts] = useState<MoneyReceiptItem[]>(loadReceipts);
  const [printingReceipt, setPrintingReceipt] = useState<MoneyReceiptItem | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({
    receiptNo: "",
    customer: "",
    customerPhone: "",
    date: new Date().toISOString().split("T")[0],
    mode: "Cash",
    purpose: "",
    previousDue: "",
    amount: "",
  });

  useEffect(() => {
    const onStorage = () => setReceipts(loadReceipts());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const persistReceipts = (next: MoneyReceiptItem[]) => {
    setReceipts(next);
    try {
      localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleAddReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(form.amount);
    const prevDue = Math.max(0, Number(form.previousDue) || 0);
    if (!form.customer.trim() || !numericAmount || numericAmount <= 0) return;
    const item: MoneyReceiptItem = {
      id: `rc-${Date.now()}`,
      receiptNo: form.receiptNo.trim() || `MR-${String(receipts.length + 1).padStart(3, "0")}`,
      customer: form.customer.trim(),
      customerPhone: form.customerPhone.trim(),
      date: form.date || new Date().toISOString().split("T")[0],
      previousDue: prevDue,
      amount: numericAmount,
      remainingDue: Math.max(0, prevDue - numericAmount),
      mode: form.mode.trim() || "Cash",
      purpose: form.purpose.trim() || "—",
      receiptType: prevDue > 0 ? "Due Payment" : "New Payment",
    };
    persistReceipts([item, ...receipts]);
    setPrintingReceipt(item);
    setForm({
      receiptNo: "",
      customer: "",
      customerPhone: "",
      date: new Date().toISOString().split("T")[0],
      mode: "Cash",
      purpose: "",
      previousDue: "",
      amount: "",
    });
    setShowAddForm(false);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Archive size={18} className="text-amber-400" />
            <span>Money Receipt Archive</span>
          </h3>
          <p className="text-xs text-slate-400">
            Saved register and print copies of all customer payment & booking money receipts
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-md"
        >
          <Plus size={14} />
          <span>{showAddForm ? "Close Form" : "Add Receipt"}</span>
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddReceipt} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Receipt No</label>
              <input
                type="text"
                value={form.receiptNo}
                onChange={(e) => setForm({ ...form, receiptNo: e.target.value })}
                placeholder="Auto-generated if blank"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-amber-300 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Customer *</label>
              <input
                type="text"
                required
                value={form.customer}
                onChange={(e) => setForm({ ...form, customer: e.target.value })}
                placeholder="Customer or company name"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Phone</label>
              <input
                type="text"
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                placeholder="017xxxxxxxx"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Payment Method</label>
              <input
                type="text"
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value })}
                placeholder="Cash, Bank, bKash..."
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-rose-300 font-semibold block mb-1">Previous Due (পূর্বের বাকি)</label>
              <input
                type="number"
                min="0"
                step="any"
                value={form.previousDue}
                onChange={(e) => setForm({ ...form, previousDue: e.target.value })}
                placeholder="0"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-rose-300 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Amount Paid (জমা ৳) *</label>
              <input
                type="number"
                required
                min="1"
                step="any"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="0"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-emerald-300 font-mono font-bold focus:outline-none focus:border-amber-400"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-slate-300 font-semibold block mb-1">Purpose / Description</label>
              <input
                type="text"
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                placeholder="Payment description"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl cursor-pointer transition-colors"
          >
            Save & Print Receipt
          </button>
        </form>
      )}

      {receipts.length === 0 ? (
        <div className="p-10 text-center rounded-xl border border-dashed border-slate-700 bg-slate-950/40 text-slate-400 text-xs">
          No money receipts saved yet. Record a customer payment, booking, or click <strong className="text-amber-300">Add Receipt</strong>.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
              <tr>
                <th className="p-3">Receipt No</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Date</th>
                <th className="p-3">Method</th>
                <th className="p-3">Type</th>
                <th className="p-3 text-right">Prev Due</th>
                <th className="p-3 text-right">Paid (জমা)</th>
                <th className="p-3 text-right">Remaining (বাকি)</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {receipts.map((r) => {
                const prevVal = typeof r.previousDue === "number" ? r.previousDue : 0;
                const remVal = typeof r.remainingDue === "number" ? r.remainingDue : Math.max(0, prevVal - r.amount);
                return (
                  <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-amber-400">{r.receiptNo}</td>
                    <td className="p-3">
                      <div className="font-bold text-white">{r.customer}</div>
                      {r.customerPhone && <div className="text-[10px] font-mono text-slate-400">{r.customerPhone}</div>}
                    </td>
                    <td className="p-3 font-mono text-slate-400">{r.date}</td>
                    <td className="p-3 text-teal-300">{r.mode}</td>
                    <td className="p-3 text-[11px] text-slate-300">{r.receiptType || "Payment"}</td>
                    <td className="p-3 text-right font-mono text-amber-300">
                      ৳{prevVal.toLocaleString()}
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-400 text-sm">
                      ৳{r.amount.toLocaleString()}
                    </td>
                    <td className="p-3 text-right font-mono font-bold">
                      <span className={remVal > 0 ? "text-rose-400" : "text-emerald-400"}>
                        ৳{remVal.toLocaleString()}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPrintingReceipt(r)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-teal-600 text-slate-200 hover:text-white rounded-lg text-[10px] font-bold border border-slate-700 flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Printer size={12} />
                          <span>Print</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => persistReceipts(receipts.filter((item) => item.id !== r.id))}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                          title="Delete receipt"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {printingReceipt && (
        <MoneyReceiptPrintModal
          receipt={printingReceipt}
          companyProfile={companyProfile}
          onClose={() => setPrintingReceipt(null)}
        />
      )}
    </div>
  );
}

export interface NewRecordedExpenseItem {
  id: number;
  date: string;
  category: string;
  amount: number;
  note: string;
  paidTo?: string;
  paymentMode?: string;
}

export const EXPENSE_HEADS_STORAGE_KEY = "expense_categories";

export const DEFAULT_EXPENSE_HEADS = [
  "Staff Salary",
  "Raw Materials",
  "Transport & Delivery",
  "Electricity & Utility",
  "Office Rent",
  "Office Stationery",
  "Maintenance & Servicing",
  "Refreshments & Snacks",
  "Other Expenses",
];

function loadSavedExpenseHeads(): string[] {
  try {
    const saved = localStorage.getItem(EXPENSE_HEADS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return DEFAULT_EXPENSE_HEADS;
}

function saveExpenseHeads(heads: string[]) {
  try {
    localStorage.setItem(EXPENSE_HEADS_STORAGE_KEY, JSON.stringify(heads));
  } catch {}
}

export function AddExpenseVoucherView({
  onExpenseAdded,
  expenseHeads: externalHeads,
  onUpdateExpenseHeads,
  onOpenManageHeads,
}: {
  onExpenseAdded: (newExpense?: NewRecordedExpenseItem) => void;
  expenseHeads?: string[];
  onUpdateExpenseHeads?: (heads: string[]) => void;
  onOpenManageHeads?: () => void;
}) {
  const [localHeads, setLocalHeads] = useState<string[]>(() =>
    externalHeads && externalHeads.length > 0 ? externalHeads : loadSavedExpenseHeads()
  );
  const heads = externalHeads ?? localHeads;

  const updateHeads = (next: string[]) => {
    setLocalHeads(next);
    saveExpenseHeads(next);
    if (onUpdateExpenseHeads) onUpdateExpenseHeads(next);
  };

  const [head, setHead] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [paidTo, setPaidTo] = useState("");
  const [paymentMode, setPaymentMode] = useState("Petty Cash");
  const [note, setNote] = useState("");
  const [success, setSuccess] = useState(false);
  const [headAddedNotice, setHeadAddedNotice] = useState(false);

  const trimmedHead = head.trim();
  const headExists = trimmedHead
    ? heads.some((h) => h.toLowerCase() === trimmedHead.toLowerCase())
    : true;

  const handleQuickAddHead = () => {
    if (!trimmedHead || headExists) return;
    const next = [...heads, trimmedHead];
    updateHeads(next);
    setHeadAddedNotice(true);
    setTimeout(() => setHeadAddedNotice(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!trimmedHead || !numericAmount || numericAmount <= 0) return;

    // Auto-save custom Expense Head so it appears in suggestions next time
    if (!headExists) {
      updateHeads([...heads, trimmedHead]);
    }

    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const newEntry: NewRecordedExpenseItem = {
      id: Date.now(),
      date: localDate,
      category: trimmedHead,
      amount: numericAmount,
      note: note.trim() || paidTo.trim() || trimmedHead,
      paidTo: paidTo.trim() || "—",
      paymentMode,
    };
    try {
      const existing = JSON.parse(localStorage.getItem("expenses") || "[]");
      localStorage.setItem("expenses", JSON.stringify([newEntry, ...existing]));
    } catch {}
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setHead("");
      setAmount("");
      setPaidTo("");
      setNote("");
      onExpenseAdded(newEntry);
    }, 800);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-6 shadow-xl">
      <div className="border-b border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Plus size={18} className="text-amber-400" />
            <span>Add Daily Expense Voucher</span>
          </h3>
          <p className="text-xs text-slate-400">
            Select an existing expense head or type a new one to save it automatically
          </p>
        </div>
        {onOpenManageHeads && (
          <button
            type="button"
            onClick={onOpenManageHeads}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Layers size={13} />
            <span>Manage Heads ({heads.length})</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">
              Expense Head *
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                list="custom-expense-heads-list"
                required
                value={head}
                onChange={(e) => setHead(e.target.value)}
                placeholder="Select or type custom expense head..."
                className="flex-1 min-w-0 px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
              {trimmedHead && !headExists && (
                <button
                  type="button"
                  onClick={handleQuickAddHead}
                  className="px-2.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                  title="Save this custom head for future use"
                >
                  <Plus size={13} />
                  <span>Add</span>
                </button>
              )}
            </div>
            <datalist id="custom-expense-heads-list">
              {heads.map((h) => (
                <option key={h} value={h} />
              ))}
            </datalist>
            {headAddedNotice && (
              <p className="text-[10px] text-emerald-400 font-medium">
                Saved to Expense Head list!
              </p>
            )}
            {trimmedHead && !headExists && !headAddedNotice && (
              <p className="text-[10px] text-amber-300/90">
                New head — will be saved automatically when you submit or click Add.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">
              Expense Amount (৳) *
            </label>
            <input
              type="number"
              required
              min="1"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-mono font-bold text-rose-300 placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Paid To
            </label>
            <input
              type="text"
              value={paidTo}
              onChange={(e) => setPaidTo(e.target.value)}
              placeholder="Person, vendor, or shop name"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Payment Source
            </label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="Petty Cash">Petty Cash</option>
              <option value="Main Cash Counter">Main Cash Counter</option>
              <option value="Bank Account">Bank Account</option>
              <option value="bKash / Nagad">bKash / Nagad</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            Expense Description &amp; Note
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note or bill reference..."
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
        >
          {success ? (
            <>
              <CheckCircle2 size={16} />
              <span>Expense recorded in cash book!</span>
            </>
          ) : (
            <>
              <Plus size={16} />
              <span>Save Expense Voucher</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export function ManageExpenseHeadsView({
  expenseHeads: externalHeads,
  onUpdateExpenseHeads,
}: {
  expenseHeads?: string[];
  onUpdateExpenseHeads?: (heads: string[]) => void;
}) {
  const [localHeads, setLocalHeads] = useState<string[]>(() =>
    externalHeads ?? loadSavedExpenseHeads()
  );
  const heads = externalHeads ?? localHeads;

  const [newHeadInput, setNewHeadInput] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const persistHeads = (next: string[]) => {
    setLocalHeads(next);
    saveExpenseHeads(next);
    if (onUpdateExpenseHeads) onUpdateExpenseHeads(next);
  };

  const handleAddHead = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newHeadInput.trim();
    if (!cleaned) return;
    if (heads.some((h) => h.toLowerCase() === cleaned.toLowerCase())) {
      setErrorMsg("This expense head already exists.");
      return;
    }
    setErrorMsg("");
    persistHeads([...heads, cleaned]);
    setNewHeadInput("");
  };

  const handleSaveEdit = (idx: number) => {
    const cleaned = editingValue.trim();
    if (!cleaned) return;
    if (
      heads.some(
        (h, i) => i !== idx && h.toLowerCase() === cleaned.toLowerCase()
      )
    ) {
      setErrorMsg("Another expense head already uses that name.");
      return;
    }
    setErrorMsg("");
    const next = heads.map((h, i) => (i === idx ? cleaned : h));
    persistHeads(next);
    setEditingIndex(null);
    setEditingValue("");
  };

  const handleDeleteHead = (idx: number) => {
    persistHeads(heads.filter((_, i) => i !== idx));
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto space-y-5 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Layers size={18} className="text-amber-400" />
            <span>Manage Expense Heads ({heads.length})</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Add, rename, or remove your custom expense categories. They appear automatically in Add Expense Voucher.
          </p>
        </div>
        {heads.length > 0 && (
          <button
            type="button"
            onClick={() => persistHeads([])}
            className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold cursor-pointer transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      <form onSubmit={handleAddHead} className="flex items-center gap-2">
        <input
          type="text"
          value={newHeadInput}
          onChange={(e) => {
            setNewHeadInput(e.target.value);
            if (errorMsg) setErrorMsg("");
          }}
          placeholder="Enter a new expense head (e.g. Internet Bill, Van Rent, Tea & Snacks)..."
          className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
        >
          <Plus size={14} />
          <span>Add Head</span>
        </button>
      </form>

      {errorMsg && (
        <p className="text-xs text-rose-400 font-medium">{errorMsg}</p>
      )}

      {heads.length === 0 ? (
        <div className="p-8 text-center rounded-xl border border-dashed border-slate-700 bg-slate-950/40 text-slate-400 text-xs">
          No expense heads added yet. Add your first category above.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {heads.map((headName, idx) => (
            <div
              key={`${headName}-${idx}`}
              className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800"
            >
              {editingIndex === idx ? (
                <div className="flex items-center gap-1.5 flex-1">
                  <input
                    type="text"
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSaveEdit(idx);
                      } else if (e.key === "Escape") {
                        setEditingIndex(null);
                      }
                    }}
                    className="flex-1 min-w-0 px-2 py-1 bg-slate-800 border border-amber-400 rounded-lg text-xs text-white focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(idx)}
                    className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                    title="Save"
                  >
                    <Check size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingIndex(null)}
                    className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 cursor-pointer"
                    title="Cancel"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <>
                  <span className="text-xs font-semibold text-white truncate">
                    {headName}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingIndex(idx);
                        setEditingValue(headName);
                        setErrorMsg("");
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-slate-800 cursor-pointer transition-colors"
                      title="Rename"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteHead(idx)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ExpenseDetailsView({
  expenses: externalExpenses,
  onDeleteExpense,
}: {
  expenses?: any[];
  onDeleteExpense?: (id: number) => void;
}) {
  const [localExpenses, setLocalExpenses] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem("expenses");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const items = externalExpenses ?? localExpenses;

  const totalAmount = useMemo(
    () => items.reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    [items]
  );

  const expenseSummary = useMemo(() => {
    const map = new Map<string, { amount: number; count: number }>();
    items.forEach((e) => {
      const key = e.category || "Uncategorized";
      const prev = map.get(key) || { amount: 0, count: 0 };
      map.set(key, {
        amount: prev.amount + (Number(e.amount) || 0),
        count: prev.count + 1,
      });
    });
    return Array.from(map.entries())
      .map(([head, data]) => ({
        head,
        amount: data.amount,
        count: data.count,
        share:
          totalAmount > 0
            ? `${Math.round((data.amount / totalAmount) * 100)}%`
            : "0%",
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [items, totalAmount]);

  const handleDelete = (id: number) => {
    if (onDeleteExpense) {
      onDeleteExpense(id);
    } else {
      const next = items.filter((e) => e.id !== id);
      setLocalExpenses(next);
      try {
        localStorage.setItem("expenses", JSON.stringify(next));
      } catch {}
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <PieChart size={18} className="text-amber-400" />
            <span>Expense Details &amp; Category Summary</span>
          </h3>
          <p className="text-xs text-slate-400">
            Live operating expenses and percentage breakdown by category
          </p>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 block font-bold">Total Expense</span>
          <strong className="text-base font-mono text-rose-400">
            ৳{totalAmount.toLocaleString()}
          </strong>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="p-10 text-center rounded-xl border border-dashed border-slate-700 bg-slate-950/40 text-slate-400 text-xs">
          No expense vouchers recorded yet. Use <strong className="text-amber-300">Add Expense</strong> to record your first entry.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {expenseSummary.map((item) => (
              <div key={item.head} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white truncate">{item.head}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold shrink-0">
                    {item.share}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">{item.count} voucher{item.count === 1 ? "" : "s"}</span>
                  <strong className="text-rose-400 font-mono">৳{item.amount.toLocaleString()}</strong>
                </div>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                <tr>
                  <th className="p-3">Date</th>
                  <th className="p-3">Expense Head</th>
                  <th className="p-3">Paid To</th>
                  <th className="p-3">Source</th>
                  <th className="p-3">Note</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {items.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">{exp.date}</td>
                    <td className="p-3 font-semibold text-white">{exp.category}</td>
                    <td className="p-3 text-slate-300">{exp.paidTo || "—"}</td>
                    <td className="p-3 text-[11px] text-amber-300">{exp.paymentMode || "Cash"}</td>
                    <td className="p-3 text-slate-400">{exp.note || "—"}</td>
                    <td className="p-3 text-right font-mono font-bold text-rose-400">
                      ৳{(Number(exp.amount) || 0).toLocaleString()}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleDelete(exp.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer transition-colors"
                        title="Delete voucher"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

interface StoreTransferItem {
  id: string;
  transferNo: string;
  from: string;
  to: string;
  items: string;
  vehicle: string;
  driver: string;
  date: string;
  status: "In Transit" | "Received";
}

const STORE_TRANSFERS_STORAGE_KEY = "hr_store_transfers";

export function StoreTransfersView() {
  const [transfers, setTransfers] = useState<StoreTransferItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORE_TRANSFERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({
    transferNo: "",
    from: "",
    to: "",
    items: "",
    vehicle: "",
    driver: "",
    date: new Date().toISOString().split("T")[0],
    status: "In Transit" as StoreTransferItem["status"],
  });

  const persistTransfers = (next: StoreTransferItem[]) => {
    setTransfers(next);
    try {
      localStorage.setItem(STORE_TRANSFERS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleAddTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.from.trim() || !form.to.trim() || !form.items.trim()) return;
    const item: StoreTransferItem = {
      id: `tr-${Date.now()}`,
      transferNo: form.transferNo.trim() || `TR-${String(transfers.length + 1).padStart(3, "0")}`,
      from: form.from.trim(),
      to: form.to.trim(),
      items: form.items.trim(),
      vehicle: form.vehicle.trim() || "—",
      driver: form.driver.trim() || "—",
      date: form.date || new Date().toISOString().split("T")[0],
      status: form.status,
    };
    persistTransfers([item, ...transfers]);
    setForm({
      transferNo: "",
      from: "",
      to: "",
      items: "",
      vehicle: "",
      driver: "",
      date: new Date().toISOString().split("T")[0],
      status: "In Transit",
    });
    setShowAddForm(false);
  };

  const toggleStatus = (id: string) => {
    persistTransfers(
      transfers.map((t) =>
        t.id === id ? { ...t, status: t.status === "Received" ? "In Transit" : "Received" } : t
      )
    );
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Truck size={18} className="text-amber-400" />
            <span>Store Transfers</span>
          </h3>
          <p className="text-xs text-slate-400">
            Track stock movement challans between your warehouses, showrooms, or sites
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-md"
        >
          <Plus size={14} />
          <span>{showAddForm ? "Close Form" : "New Transfer"}</span>
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddTransfer} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Transfer No</label>
              <input
                type="text"
                value={form.transferNo}
                onChange={(e) => setForm({ ...form, transferNo: e.target.value })}
                placeholder="Auto-generated if blank"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-amber-300 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">From Location *</label>
              <input
                type="text"
                required
                value={form.from}
                onChange={(e) => setForm({ ...form, from: e.target.value })}
                placeholder="Origin warehouse or store"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">To Location *</label>
              <input
                type="text"
                required
                value={form.to}
                onChange={(e) => setForm({ ...form, to: e.target.value })}
                placeholder="Destination showroom or site"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-slate-300 font-semibold block mb-1">Items List *</label>
              <input
                type="text"
                required
                value={form.items}
                onChange={(e) => setForm({ ...form, items: e.target.value })}
                placeholder="Items and quantities being transferred"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Vehicle</label>
              <input
                type="text"
                value={form.vehicle}
                onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
                placeholder="Pickup / Van number"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Driver</label>
              <input
                type="text"
                value={form.driver}
                onChange={(e) => setForm({ ...form, driver: e.target.value })}
                placeholder="Driver name & phone"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as StoreTransferItem["status"] })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
              >
                <option value="In Transit">In Transit</option>
                <option value="Received">Received</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl cursor-pointer transition-colors"
          >
            Save Transfer
          </button>
        </form>
      )}

      {transfers.length === 0 ? (
        <div className="p-10 text-center rounded-xl border border-dashed border-slate-700 bg-slate-950/40 text-slate-400 text-xs">
          No store transfers recorded yet. Click <strong className="text-amber-300">New Transfer</strong> when you are ready to add one.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
              <tr>
                <th className="p-3">Transfer No</th>
                <th className="p-3">Origin &amp; Destination Hub</th>
                <th className="p-3">Items List</th>
                <th className="p-3">Vehicle &amp; Driver</th>
                <th className="p-3">Date</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {transfers.map((t) => (
                <tr key={t.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3 font-mono font-bold text-amber-400">{t.transferNo}</td>
                  <td className="p-3">
                    <div className="text-white font-bold">{t.to}</div>
                    <div className="text-[10px] text-slate-400">From: {t.from}</div>
                  </td>
                  <td className="p-3 text-slate-300">{t.items}</td>
                  <td className="p-3">
                    <div className="text-slate-200 font-mono text-[11px]">{t.vehicle}</div>
                    <div className="text-[10px] text-slate-400">{t.driver}</div>
                  </td>
                  <td className="p-3 font-mono text-slate-400">{t.date}</td>
                  <td className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => toggleStatus(t.id)}
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer",
                        t.status === "Received"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      )}
                      title="Click to toggle status"
                    >
                      {t.status}
                    </button>
                  </td>
                  <td className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => persistTransfers(transfers.filter((item) => item.id !== t.id))}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                      title="Delete transfer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// SETUP SUB-VIEWS (Categories, Brands, Departments, Multi-Products)
// -------------------------------------------------------------

export function SetupCategoriesView() {
  const [savedCategories, setSavedCategories] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem("product_categories");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((c) => typeof c === "string" && c.trim()) : [];
    } catch {
      return [];
    }
  });

  const [products, setProducts] = useState<ProductItem[]>(() => {
    try {
      const raw = localStorage.getItem("astgd_products");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [newCategoryName, setNewCategoryName] = useState("");

  useEffect(() => {
    const syncData = () => {
      try {
        const rawCats = localStorage.getItem("product_categories");
        const parsedCats = rawCats ? JSON.parse(rawCats) : [];
        setSavedCategories(
          Array.isArray(parsedCats) ? parsedCats.filter((c) => typeof c === "string" && c.trim()) : []
        );
      } catch {
        setSavedCategories([]);
      }
      try {
        const rawProds = localStorage.getItem("astgd_products");
        const parsedProds = rawProds ? JSON.parse(rawProds) : [];
        setProducts(Array.isArray(parsedProds) ? parsedProds : []);
      } catch {
        setProducts([]);
      }
    };
    window.addEventListener("storage", syncData);
    return () => window.removeEventListener("storage", syncData);
  }, []);

  const categoryRows = useMemo(() => {
    const counts = new Map<string, { name: string; count: number; isSaved: boolean }>();
    savedCategories.forEach((cat) => {
      const clean = cat.trim();
      if (!clean) return;
      counts.set(clean.toLowerCase(), { name: clean, count: 0, isSaved: true });
    });
    products.forEach((p) => {
      const clean = (p.category || "").trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { name: clean, count: 1, isSaved: false });
      }
    });
    return Array.from(counts.values());
  }, [savedCategories, products]);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    if (savedCategories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setNewCategoryName("");
      return;
    }
    const updated = [...savedCategories, trimmed];
    setSavedCategories(updated);
    try {
      localStorage.setItem("product_categories", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch {
      // ignore storage errors
    }
    setNewCategoryName("");
  };

  const handleRemoveCategory = (catName: string) => {
    const updated = savedCategories.filter((c) => c.toLowerCase() !== catName.toLowerCase());
    setSavedCategories(updated);
    try {
      localStorage.setItem("product_categories", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-4xl mx-auto space-y-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Grid size={18} className="text-amber-400" />
            <span>Product Categories Configuration</span>
          </h3>
          <p className="text-xs text-slate-400">
            Categories and item counts based on the products you add
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          {categoryRows.length} {categoryRows.length === 1 ? "Category" : "Categories"}
        </span>
      </div>

      <form onSubmit={handleAddCategory} className="flex items-center gap-2">
        <input
          type="text"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          placeholder="Enter new category name..."
          className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} />
          <span>Add</span>
        </button>
      </form>

      {categoryRows.length === 0 ? (
        <div className="p-8 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center space-y-1">
          <p className="text-sm font-semibold text-slate-300">No categories yet</p>
          <p className="text-xs text-slate-500">
            Add categories above or enter one while adding a new product to see it listed here with item counts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {categoryRows.map((c) => (
            <div
              key={c.name}
              className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-start justify-between gap-2 hover:border-amber-500/40 transition-all"
            >
              <div className="space-y-1 min-w-0">
                <h4 className="text-sm font-bold text-white truncate">{c.name}</h4>
                <p className="text-xs text-emerald-400 font-mono">{c.count} {c.count === 1 ? "item" : "items"}</p>
              </div>
              {c.isSaved && c.count === 0 && (
                <button
                  type="button"
                  onClick={() => handleRemoveCategory(c.name)}
                  title="Delete category"
                  className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SetupBrandsView() {
  const [savedBrands, setSavedBrands] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem("product_brands");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((b) => typeof b === "string" && b.trim()) : [];
    } catch {
      return [];
    }
  });

  const [products, setProducts] = useState<ProductItem[]>(() => {
    try {
      const raw = localStorage.getItem("astgd_products");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [newBrandName, setNewBrandName] = useState("");

  useEffect(() => {
    const syncData = () => {
      try {
        const rawBrands = localStorage.getItem("product_brands");
        const parsedBrands = rawBrands ? JSON.parse(rawBrands) : [];
        setSavedBrands(
          Array.isArray(parsedBrands) ? parsedBrands.filter((b) => typeof b === "string" && b.trim()) : []
        );
      } catch {
        setSavedBrands([]);
      }
      try {
        const rawProds = localStorage.getItem("astgd_products");
        const parsedProds = rawProds ? JSON.parse(rawProds) : [];
        setProducts(Array.isArray(parsedProds) ? parsedProds : []);
      } catch {
        setProducts([]);
      }
    };
    window.addEventListener("storage", syncData);
    return () => window.removeEventListener("storage", syncData);
  }, []);

  const brandRows = useMemo(() => {
    const counts = new Map<string, { name: string; count: number; isSaved: boolean }>();
    savedBrands.forEach((b) => {
      const clean = b.trim();
      if (!clean) return;
      counts.set(clean.toLowerCase(), { name: clean, count: 0, isSaved: true });
    });
    products.forEach((p) => {
      const clean = (p.brand || "").trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { name: clean, count: 1, isSaved: false });
      }
    });
    return Array.from(counts.values());
  }, [savedBrands, products]);

  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newBrandName.trim();
    if (!trimmed) return;
    if (savedBrands.some((b) => b.toLowerCase() === trimmed.toLowerCase())) {
      setNewBrandName("");
      return;
    }
    const updated = [...savedBrands, trimmed];
    setSavedBrands(updated);
    try {
      localStorage.setItem("product_brands", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch {
      // ignore storage errors
    }
    setNewBrandName("");
  };

  const handleRemoveBrand = (brandName: string) => {
    const updated = savedBrands.filter((b) => b.toLowerCase() !== brandName.toLowerCase());
    setSavedBrands(updated);
    try {
      localStorage.setItem("product_brands", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-4xl mx-auto space-y-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Award size={18} className="text-amber-400" />
            <span>Brands & Manufacturers</span>
          </h3>
          <p className="text-xs text-slate-400">
            Brands you enter while adding products will automatically appear here
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          {brandRows.length} {brandRows.length === 1 ? "Brand" : "Brands"}
        </span>
      </div>

      <form onSubmit={handleAddBrand} className="flex items-center gap-2">
        <input
          type="text"
          value={newBrandName}
          onChange={(e) => setNewBrandName(e.target.value)}
          placeholder="Enter new brand name..."
          className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} />
          <span>Add</span>
        </button>
      </form>

      {brandRows.length === 0 ? (
        <div className="p-8 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center space-y-1">
          <p className="text-sm font-semibold text-slate-300">No brands yet</p>
          <p className="text-xs text-slate-500">
            Add brands above or enter one while adding a product to see it listed here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {brandRows.map((b) => (
            <div
              key={b.name}
              className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-2 hover:border-amber-500/40 transition-all"
            >
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white truncate">{b.name}</h4>
                <p className="text-xs text-emerald-400 font-mono">{b.count} {b.count === 1 ? "item" : "items"}</p>
              </div>
              {b.isSaved && b.count === 0 && (
                <button
                  type="button"
                  onClick={() => handleRemoveBrand(b.name)}
                  title="Delete brand"
                  className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface DepartmentEntry {
  id: string;
  name: string;
  head: string;
}

export function SetupDepartmentsView() {
  const [departments, setDepartments] = useState<DepartmentEntry[]>(() => {
    try {
      const raw = localStorage.getItem("company_departments");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [deptName, setDeptName] = useState("");
  const [deptHead, setDeptHead] = useState("");

  const persistDepartments = (next: DepartmentEntry[]) => {
    setDepartments(next);
    try {
      localStorage.setItem("company_departments", JSON.stringify(next));
      window.dispatchEvent(new Event("storage"));
    } catch {
      // ignore storage errors
    }
  };

  const handleAddDepartment = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = deptName.trim();
    if (!cleanName) return;
    const entry: DepartmentEntry = {
      id: `dept-${Date.now()}`,
      name: cleanName,
      head: deptHead.trim(),
    };
    persistDepartments([...departments, entry]);
    setDeptName("");
    setDeptHead("");
  };

  const handleRemoveDepartment = (id: string) => {
    persistDepartments(departments.filter((d) => d.id !== id));
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto space-y-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Building2 size={18} className="text-amber-400" />
            <span>Departments Structure</span>
          </h3>
          <p className="text-xs text-slate-400">
            Organization departments and responsible heads
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          {departments.length} {departments.length === 1 ? "Department" : "Departments"}
        </span>
      </div>

      <form onSubmit={handleAddDepartment} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2">
        <input
          type="text"
          required
          value={deptName}
          onChange={(e) => setDeptName(e.target.value)}
          placeholder="Department name..."
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
        />
        <input
          type="text"
          value={deptHead}
          onChange={(e) => setDeptHead(e.target.value)}
          placeholder="Department head (optional)"
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} />
          <span>Add</span>
        </button>
      </form>

      {departments.length === 0 ? (
        <div className="p-8 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center space-y-1">
          <p className="text-sm font-semibold text-slate-300">No departments added yet</p>
          <p className="text-xs text-slate-500">
            Whenever needed, you can add departments and responsible heads from above.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {departments.map((d) => (
            <div
              key={d.id}
              className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-xs"
            >
              <span className="text-white font-bold text-sm">{d.name}</span>
              <div className="flex items-center gap-3">
                {d.head && <span className="text-amber-300 font-medium">Head: {d.head}</span>}
                <button
                  type="button"
                  onClick={() => handleRemoveDepartment(d.id)}
                  title="Delete department"
                  className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SetupMultiProductsBatchView() {
  const [products, setProducts] = useState<ProductItem[]>(() => {
    try {
      const saved = localStorage.getItem("astgd_products");
      const list: any[] = saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
      return list.map((p, idx) => ensureProductModelAndSerial(p, idx + 1));
    } catch {
      return INITIAL_PRODUCTS.map((p, idx) => ensureProductModelAndSerial(p, idx + 1));
    }
  });
  const [saved, setSaved] = useState(false);

  const handleRateChange = (id: string, newRate: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, sellingRate: newRate } : p))
    );
  };

  const handleSaveAll = () => {
    localStorage.setItem("astgd_products", JSON.stringify(products));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Boxes size={18} className="text-amber-400" />
            <span>Multi-Product Batch Rate Update</span>
          </h3>
          <p className="text-xs text-slate-400">
            Update selling rates, model numbers, serials, and stock quantities together
          </p>
        </div>
        <button
          onClick={handleSaveAll}
          className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
        >
          {saved ? <Check size={14} /> : <RefreshCw size={14} />}
          <span>{saved ? "Saved!" : "Save All Rates"}</span>
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Product Name</th>
              <th className="p-3">Model No</th>
              <th className="p-3">Serial No</th>
              <th className="p-3">Brand & Category</th>
              <th className="p-3 text-right">Stock</th>
              <th className="p-3 text-right">Purchase Rate</th>
              <th className="p-3 text-right">Selling Rate (৳/Unit)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-3 font-mono font-bold text-amber-400 whitespace-nowrap">{p.code}</td>
                <td className="p-3 font-bold text-white">{p.bengaliName}</td>
                <td className="p-3 whitespace-nowrap">
                  <span className="px-2 py-0.5 rounded text-[10.5px] font-mono font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                    {p.modelNo}
                  </span>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <span className="px-2 py-0.5 rounded text-[10.5px] font-mono font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {p.serialNo}
                  </span>
                </td>
                <td className="p-3 text-slate-400">{p.brand}</td>
                <td className="p-3 text-right font-mono text-emerald-400 whitespace-nowrap">
                  {p.stockQty} {p.unit}
                </td>
                <td className="p-3 text-right font-mono text-slate-400 whitespace-nowrap">৳{p.purchaseRate}</td>
                <td className="p-3 text-right">
                  <input
                    type="number"
                    value={p.sellingRate}
                    onChange={(e) => handleRateChange(p.id, Number(e.target.value))}
                    className="w-24 px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono font-bold text-amber-300 text-right focus:outline-none focus:border-amber-400"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
