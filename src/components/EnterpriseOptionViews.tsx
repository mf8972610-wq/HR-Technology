import React, { useState, useMemo } from "react";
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
  X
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
  modelNo: string;      // মডেল নম্বর
  serialNo: string;     // সিরিয়াল নম্বর
  rackNo?: string;      // র্যাক নং / টেবিল নং বা লোকেশন (e.g. "Rack A-01 (Room-1)")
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
    "Rack A-01 (Room-1 গ্লাস গোডাউন)",
    "Rack A-02 (টেম্পার্ড গ্লাস স্ট্যান্ড)",
    "Rack B-01 (অ্যালুমিনিয়াম সেকশন র্যাক)",
    "Rack B-02 (স্লাইডিং প্রোফাইল)",
    "Table #1 (কাটিং টেবিল)",
    "Table #2 (ফ্যাব্রিকেশন ও ফিটিং টেবিল)",
    "Shelf C-01 (হার্ডওয়্যার ও সিলিকন কর্নার)",
    "Room-2 (মেইন ওয়্যারহাউজ)",
  ];
  const rackNo =
    prod.rackNo && prod.rackNo.trim() !== ""
      ? prod.rackNo
      : defaultRacks[(index - 1) % defaultRacks.length];

  return {
    id: prod.id || `p-${Date.now()}-${index}`,
    code: codeVal,
    name: prod.name || "Product",
    bengaliName: prod.bengaliName || prod.name || "পণ্য",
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
            <span>অগ্রিম কাজের বুকিং ও অর্ডার ডেলিভারি খাতা</span>
          </h3>
          <p className="text-xs text-slate-400">
            {companyProfile.bengaliName}-এর চলমান সকল ফেব্রিকেশন ও গ্লাস সাইট অর্ডারের হালনাগাদ বিবরণ
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="বুকিং নং, গ্রাহক বা সাইট খুঁজুন..."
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
            <option value="All">সকল স্ট্যাটাস</option>
            <option value="Confirmed">নিশ্চিত (Confirmed)</option>
            <option value="Fabricating">ফেব্রিকেশন চলছে</option>
            <option value="Ready">ডেলিভারির জন্য প্রস্তুত</option>
            <option value="Delivered">ডেলিভারি সম্পন্ন</option>
          </select>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-slate-400 block uppercase font-bold">মোট বুকিং ভলিউম</span>
          <strong className="text-base font-mono text-white">
            {bookings.reduce((sum, b) => sum + b.sqftTotal, 0).toLocaleString()}{getDefaultUnit() ? ` ${getDefaultUnit()}` : ""}
          </strong>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-slate-400 block uppercase font-bold">মোট প্রাক্কলিত মূল্য</span>
          <strong className="text-base font-mono text-amber-300">
            ৳{bookings.reduce((sum, b) => sum + b.totalEstimated, 0).toLocaleString()}
          </strong>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-emerald-400 block uppercase font-bold">প্রাপ্ত অগ্রিম (Advance)</span>
          <strong className="text-base font-mono text-emerald-400">
            ৳{bookings.reduce((sum, b) => sum + b.advancePaid, 0).toLocaleString()}
          </strong>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-rose-400 block uppercase font-bold">ডেলিভারিকালীন বকেয়া</span>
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
              <th className="p-3">বুকিং নং</th>
              <th className="p-3">গ্রাহকের নাম ও ফোন</th>
              <th className="p-3">সাইট ঠিকানা ও মালামাল</th>
              <th className="p-3 text-right">পরিমাণ{getDefaultUnit() ? ` (${getDefaultUnit()})` : ""}</th>
              <th className="p-3 text-right">মোট প্রাক্কলন</th>
              <th className="p-3 text-right">অগ্রিম জমা</th>
              <th className="p-3 text-right">বাকি</th>
              <th className="p-3">ডেলিভারি তারিখ</th>
              <th className="p-3 text-center">স্ট্যাটাস</th>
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
                <td className="p-3 text-right font-mono font-bold">{b.sqftTotal}{getDefaultUnit() ? ` ${getDefaultUnit()}` : ""}</td>
                <td className="p-3 text-right font-mono font-bold">৳{b.totalEstimated.toLocaleString()}</td>
                <td className="p-3 text-right font-mono text-emerald-400 font-bold">
                  ৳{b.advancePaid.toLocaleString()}
                </td>
                <td className="p-3 text-right font-mono text-rose-400">
                  {b.dueAmount > 0 ? `৳${b.dueAmount.toLocaleString()}` : "পরিশোধিত"}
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
  const [ratePerSqft, setRatePerSqft] = useState<number>(450);
  const [advancePaid, setAdvancePaid] = useState<number>(30000);
  const [deliveryDate, setDeliveryDate] = useState("2026-06-30");
  const [isSuccess, setIsSuccess] = useState(false);

  const totalEstimated = sqftTotal * ratePerSqft;
  const dueAmount = Math.max(0, totalEstimated - advancePaid);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !phone) return;

    const newBooking: BookingRecord = {
      id: "bk-" + Date.now(),
      bookingNo: "BK-" + new Date().getFullYear() + "-" + Math.floor(100 + Math.random() * 900),
      customerName,
      phone,
      siteAddress: siteAddress || "ঢাকা",
      itemDescription: itemDescription || "১০ মিমি ক্লিয়ার টেম্পার্ড গ্লাস ও উইন্ডো ফ্রেম",
      sqftTotal,
      ratePerSqft,
      totalEstimated,
      advancePaid,
      dueAmount,
      bookingDate: new Date().toISOString().split("T")[0],
      deliveryDate,
      status: "Confirmed"
    };

    const saved = localStorage.getItem("astgd_bookings");
    const existing: BookingRecord[] = saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
    const updated = [newBooking, ...existing];
    localStorage.setItem("astgd_bookings", JSON.stringify(updated));

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onBookingCreated();
    }, 1200);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto shadow-xl">
      <div className="border-b border-slate-800 pb-4 mb-5">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Calendar size={18} className="text-teal-400" />
          <span>নতুন কাজের অগ্রিম বুকিং ও মেমো এন্ট্রি</span>
        </h3>
        <p className="text-xs text-slate-400">
          {companyProfile.bengaliName} • প্রজেক্ট সাইটের গ্লাস সাইজ, রেট ও এডভান্স বুকিং টোকেন
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              গ্রাহক / ইঞ্জিনিয়ারের নাম *
            </label>
            <input
              type="text"
              required
              placeholder="উদাঃ ইঞ্জিনিয়ার রফিকুল ইসলাম"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              মোবাইল নম্বর *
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
            সাইট ও কাজের অবস্থান (Site Address)
          </label>
          <input
            type="text"
            placeholder="বাড়ি নং, রোড নং, এলাকা (উদাঃ উত্তরা সেক্টর ৪)"
            value={siteAddress}
            onChange={(e) => setSiteAddress(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            কাজের বিবরণ ও স্পেসিফিকেশন
          </label>
          <textarea
            rows={2}
            placeholder="উদাঃ ১০ মিমি টেম্পার্ড ক্লিয়ার গ্লাস রেলিং, হ্যান্ডরেল ব্র্যাকেট ও সিলভার স্লাইডিং উইন্ডো"
            value={itemDescription}
            onChange={(e) => setItemDescription(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">
              মোট পরিমাণ{getDefaultUnit() ? ` (${getDefaultUnit()})` : ""}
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
              দর{getDefaultUnit() ? ` / প্রতি ${getDefaultUnit()}` : ""} (৳)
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
              অগ্রিম জমা (Advance ৳)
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
              সম্ভাব্য ডেলিভারি তারিখ
            </label>
            <input
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono text-white"
            />
          </div>
        </div>

        {/* Calculation summary bar */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-teal-950/40 border border-teal-800/40 text-xs">
          <div>
            <span className="text-slate-400">মোট প্রাক্কলিত মূল্য: </span>
            <strong className="text-white font-mono text-sm">৳{totalEstimated.toLocaleString()}</strong>
          </div>
          <div>
            <span className="text-slate-400">অবশিষ্ট বকেয়া: </span>
            <strong className="text-rose-400 font-mono text-sm">৳{dueAmount.toLocaleString()}</strong>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-teal-600/30"
        >
          {isSuccess ? (
            <>
              <CheckCircle2 size={16} className="text-emerald-300" />
              <span>বুকিং সফলভাবে সম্পন্ন হয়েছে!</span>
            </>
          ) : (
            <>
              <Calendar size={16} />
              <span>বুকিং কনফার্ম ও মেমো সেভ করুন</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

// -------------------------------------------------------------
// PURCHASE SUB-VIEWS (Memo List, Dealer Return, etc.)
// -------------------------------------------------------------

export function PurchaseMemoListView({ companyProfile }: { companyProfile: CompanyProfile }) {
  const [memos] = useState<PurchaseMemoRecord[]>(INITIAL_PURCHASE_MEMOS);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return memos.filter(
      (m) =>
        m.memoNo.toLowerCase().includes(search.toLowerCase()) ||
        m.dealerName.toLowerCase().includes(search.toLowerCase()) ||
        m.materialCategory.toLowerCase().includes(search.toLowerCase())
    );
  }, [memos, search]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <FileText size={18} className="text-emerald-400" />
            <span>কাঁচামাল ক্রয় মেমো ও চালান রেজিস্টার (Memo List)</span>
          </h3>
          <p className="text-xs text-slate-400">
            গ্লাস ও অ্যালুমিনিয়াম মিল থেকে প্রাপ্ত ক্রয় চালান ও ইনভয়েস রেকর্ড
          </p>
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="মেমো নং বা ডিলারের নাম খুঁজুন..."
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
              <th className="p-3">মেমো নং</th>
              <th className="p-3">ডিলার / মিলের নাম</th>
              <th className="p-3">তারিখ</th>
              <th className="p-3">ম্যাটেরিয়াল ক্যাটাগরি ও পরিমাণ</th>
              <th className="p-3 text-right">মোট বিল</th>
              <th className="p-3 text-right">পরিশোধ</th>
              <th className="p-3 text-right">অবশিষ্ট দেনা</th>
              <th className="p-3 text-center">স্ট্যাটাস</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {filtered.map((m) => (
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
                  {m.dueBalance > 0 ? `৳${m.dueBalance.toLocaleString()}` : "পরিশোধিত"}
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// MISCELLANEOUS SUB-VIEWS (SMS, Promos, Store Transfer, Ledger)
// -------------------------------------------------------------

export function CheckSmsBalanceView() {
  const [balance, setBalance] = useState(1485);
  const [testNumber, setTestNumber] = useState("");
  const [testMessage, setTestMessage] = useState("ধন্যবাদ! আপনার অর্ডারটি তৈরি সম্পন্ন হয়েছে।");
  const [sentAlert, setSentAlert] = useState(false);

  const handleSendTestSms = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testNumber) return;
    setBalance((prev) => Math.max(0, prev - 1));
    setSentAlert(true);
    setTimeout(() => setSentAlert(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-6 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <MessageSquare size={18} className="text-amber-400" />
            <span>বাল্ক এসএমএস গেটওয়ে ও গ্রাহক নোটিফিকেশন</span>
          </h3>
          <p className="text-xs text-slate-400">
            ইনভয়েস তৈরি, বুকিং কনফার্মেশন ও পেমেন্ট রসিদ স্বয়ংক্রিয় এসএমএস স্ট্যাটাস
          </p>
        </div>
        <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-500/30 text-right">
          <span className="text-[10px] text-amber-300 block font-bold uppercase">অবশিষ্ট এসএমএস</span>
          <strong className="text-xl font-mono text-white">{balance.toLocaleString()} টি</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-bold">সেন্ডার আইডি (Masking)</span>
          <strong className="text-sm font-mono text-emerald-400">SMSALERT</strong>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-bold">গেটওয়ে প্রোভাইডার</span>
          <strong className="text-sm text-slate-200">Teletalk / SSL Wireless</strong>
        </div>
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-bold">ডেলিভারি রেট</span>
          <strong className="text-sm font-mono text-emerald-400">৯৯.৪% সক্রিয়</strong>
        </div>
      </div>

      <form onSubmit={handleSendTestSms} className="space-y-4 bg-slate-950/40 p-4 rounded-xl border border-slate-800">
        <h4 className="text-xs font-bold text-slate-200">টেস্ট এসএমএস পাঠান</h4>
        <div>
          <label className="text-[11px] text-slate-400 block mb-1">প্রাপকের মোবাইল নম্বর</label>
          <input
            type="text"
            placeholder="01712xxxxxx"
            value={testNumber}
            onChange={(e) => setTestNumber(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
          />
        </div>
        <div>
          <label className="text-[11px] text-slate-400 block mb-1">এসএমএস বার্তা</label>
          <textarea
            rows={2}
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md"
        >
          {sentAlert ? (
            <>
              <Check size={15} />
              <span>এসএমএস পাঠানো হয়েছে!</span>
            </>
          ) : (
            <>
              <Send size={15} />
              <span>টেস্ট বার্তা পাঠান</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export function CurrentPromotionsView() {
  const promos = [
    {
      id: "p1",
      title: "গ্রীষ্মকালীন ফেব্রিকেটর স্পেশাল ছাড়",
      discount: "১০% ছাড়",
      material: "১০ মিমি ও ১২ মিমি ক্লিয়ার টেম্পার্ড গ্লাস",
      validTill: "৩০ জুলাই ২০২৬",
      code: "SUMMER10GLASS"
    },
    {
      id: "p2",
      title: "বিটিএ সিলভার সেকশন বান্ডেল অফার",
      discount: "৳১৫/কেজি ক্যাশব্যাক",
      material: "৪-ইঞ্চি স্লাইডিং ও কেসমেন্ট উইন্ডো সেকশন",
      validTill: "১৫ জুলাই ২০২৬",
      code: "BTABUNDLE15"
    },
    {
      id: "p3",
      title: "ফ্রি ইনস্টলেশন হার্ডওয়্যার কিট",
      discount: "১০০% ফ্রি",
      material: "বড় অর্ডারের ক্ষেত্রে বিশেষ হার্ডওয়্যার সুবিধা",
      validTill: "৩১ আগস্ট ২০২৬",
      code: "FREEROLLER26"
    }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-4xl mx-auto space-y-6 shadow-xl">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <TrendingUp size={18} className="text-amber-400" />
          <span>চলমান প্রোমোশন ও গ্রাহক ডিসকাউন্ট ক্যাম্পেইন</span>
        </h3>
        <p className="text-xs text-slate-400">
          আর্কিটেক্ট, রিয়েল এস্টেট ডেভেলপার ও নিয়মিত ফেব্রিকেটরদের জন্য সক্রিয় অফারসমূহ
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {promos.map((p) => (
          <div
            key={p.id}
            className="p-5 rounded-2xl bg-gradient-to-b from-slate-800 to-slate-950 border border-amber-500/30 flex flex-col justify-between space-y-4 shadow-lg hover:border-amber-400 transition-all"
          >
            <div className="space-y-2">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 inline-block">
                {p.discount}
              </span>
              <h4 className="text-sm font-bold text-white">{p.title}</h4>
              <p className="text-xs text-slate-300">{p.material}</p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
              <span className="font-mono bg-slate-900 px-2 py-1 rounded border border-slate-700 text-amber-300 font-bold">
                {p.code}
              </span>
              <span className="text-slate-400 font-mono">মেয়াদ: {p.validTill}</span>
            </div>
          </div>
        ))}
      </div>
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
  const [newCategory, setNewCategory] = useState("Clear Glass");
  const [newBrand, setNewBrand] = useState("Nasir Glass");
  const [newUnit, setNewUnit] = useState(() => getDefaultUnit());
  const [newStockQty, setNewStockQty] = useState<number>(100);
  const [newPurchaseRate, setNewPurchaseRate] = useState<number>(250);
  const [newSellingRate, setNewSellingRate] = useState<number>(340);

  // Auto-generator for Model and Serial numbers
  const handleAutoGenerateSerial = () => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const prefix = newCategory.includes("Aluminium") ? "SN-AL" : newCategory.includes("Silicon") ? "SN-SL" : "SN-GL";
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
    setNewCategory("Clear Glass");
    setNewBrand("Nasir Glass");
    setNewUnit(getDefaultUnit());
    setNewStockQty(250);
    setNewPurchaseRate(280);
    setNewSellingRate(380);
    setShowAddModal(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() && !newBengaliName.trim()) return;

    const itemCode = newCode.trim() || `P-${Date.now().toString().slice(-4)}`;
    const finalModelNo = newModelNo.trim() || `MDL-${itemCode.replace(/[^A-Za-z0-9]/g, "").toUpperCase()}`;
    const finalSerialNo = newSerialNo.trim() || `SN-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newProd: ProductItem = {
      id: `prod-${Date.now()}`,
      code: itemCode,
      name: newName.trim() || newBengaliName.trim(),
      bengaliName: newBengaliName.trim() || newName.trim(),
      modelNo: finalModelNo,
      serialNo: finalSerialNo,
      category: newCategory,
      brand: newBrand,
      unit: newUnit,
      stockQty: Number(newStockQty) || 0,
      purchaseRate: Number(newPurchaseRate) || 0,
      sellingRate: Number(newSellingRate) || 0,
    };

    const updated = [newProd, ...products];
    setProducts(updated);
    localStorage.setItem("astgd_products", JSON.stringify(updated));
    setShowAddModal(false);
    setSuccessToast(`নতুন পণ্য "${newProd.name}" (Model: ${newProd.modelNo}, Serial: ${newProd.serialNo}) সফলভাবে যুক্ত হয়েছে!`);
    setTimeout(() => setSuccessToast(""), 4000);
  };

  const handleDeleteProduct = (id: string, name: string) => {
    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    localStorage.setItem("astgd_products", JSON.stringify(updated));
    setSuccessToast(`"${name}" পণ্য তালিকা থেকে মুছে ফেলা হয়েছে`);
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
              মডেল ও সিরিয়াল ট্র্যাকিং
            </span>
            <span className="text-[11px] text-slate-400 font-mono">Product Master Catalog</span>
          </div>
          <h3 className="text-base font-bold text-white mt-1 flex items-center gap-2">
            <Box size={18} className="text-amber-400" />
            <span>পণ্য তালিকা ও ইনভেন্টরি ক্যাটালগ (Products List)</span>
          </h3>
          <p className="text-xs text-slate-400">
            প্রতিটি গ্লাস, সেকশন ও হার্ডওয়্যার পণ্যের নির্দিষ্ট মডেল নং (Model No) ও সিরিয়াল নং (Serial No) খাতা
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="পণ্য কোড, মডেল, সিরিয়াল বা নাম খুঁজুন..."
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
            <span>নতুন পণ্য যোগ করুন</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">মোট পণ্য আইটেম</span>
          <strong className="text-sm font-bold text-white font-mono">{products.length} টি</strong>
        </div>
        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
          <span className="text-[10px] text-sky-400 uppercase font-mono block">মডেল নং অন্তর্ভুক্ত</span>
          <strong className="text-sm font-bold text-sky-300 font-mono">১০০% সক্রিয়</strong>
        </div>
        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
          <span className="text-[10px] text-emerald-400 uppercase font-mono block">সিরিয়াল নং ট্র্যাকড</span>
          <strong className="text-sm font-bold text-emerald-300 font-mono">১০০% সক্রিয়</strong>
        </div>
        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
          <span className="text-[10px] text-amber-400 uppercase font-mono block">মোট মজুদ স্টক</span>
          <strong className="text-sm font-bold text-amber-300 font-mono">
            {products.reduce((acc, p) => acc + (p.stockQty || 0), 0).toLocaleString()} একক
          </strong>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
            <tr>
              <th className="p-3">আইটেম কোড</th>
              <th className="p-3">পণ্যের বিবরণ ও বাংলা নাম</th>
              <th className="p-3">মডেল নম্বর (Model No)</th>
              <th className="p-3">সিরিয়াল নম্বর (Serial No)</th>
              <th className="p-3">ক্যাটাগরি ও ব্র্যান্ড</th>
              <th className="p-3 text-right">মজুদ (Stock)</th>
              <th className="p-3 text-right">ক্রয় দর</th>
              <th className="p-3 text-right">বিক্রয় দর</th>
              <th className="p-3 text-center">একশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-6 text-center text-slate-400">
                  কোনো পণ্য পাওয়া যায়নি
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
                      title="পণ্যটি মুছুন"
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
                  <h4 className="text-sm font-bold text-white">নতুন পণ্য এন্ট্রি (Add Product)</h4>
                  <p className="text-[11px] text-slate-400">মডেল নম্বর ও সিরিয়াল নম্বরসহ পণ্যের তথ্য সংরক্ষণ করুন</p>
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
                    পণ্য কোড (Code) *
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
                    ক্যাটাগরি *
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="Clear Glass">Clear Glass (স্বচ্ছ গ্লাস)</option>
                    <option value="Reflective Glass">Reflective Glass (রিফ্লেক্টিভ)</option>
                    <option value="Tinted Glass">Tinted Glass (টিন্টেড গ্লাস)</option>
                    <option value="Frosted Glass">Frosted Glass (ফ্রস্টেড গ্লাস)</option>
                    <option value="Mirror">Mirror Glass (মিরর/আয়না)</option>
                    <option value="Aluminium Profile">Aluminium Profile (অ্যালুমিনিয়াম সেকশন)</option>
                    <option value="Silicon & Hardware">Silicon & Hardware (সিলিকন ও ফিটিংস)</option>
                    <option value="Hardware">Hardware (লক, রোলার, হ্যান্ডেল)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    ব্র্যান্ড / প্রস্তুতকারক
                  </label>
                  <input
                    type="text"
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    placeholder="Nasir / PHP / BTA"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    পণ্যের নাম (ইংরেজি) *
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
                    পণ্যের বাংলা নাম
                  </label>
                  <input
                    type="text"
                    value={newBengaliName}
                    onChange={(e) => setNewBengaliName(e.target.value)}
                    placeholder="১০ মিমি ক্লিয়ার টেম্পার্ড গ্লাস"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* MODEL NUMBER & SERIAL NUMBER (Highlighted) */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-sky-900/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-sky-300 uppercase tracking-wide flex items-center gap-1.5">
                    <Tag size={13} className="text-sky-400" />
                    <span>মডেল নম্বর ও সিরিয়াল নম্বর স্পেসিফিকেশন</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">বাধ্যতামূলক ফিল্ড</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-200">
                        মডেল নম্বর (Model No) *
                      </label>
                      <button
                        type="button"
                        onClick={handleAutoGenerateModel}
                        className="text-[10px] text-sky-400 hover:text-sky-300 underline cursor-pointer"
                      >
                        অটো মডেল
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
                        সিরিয়াল নম্বর (Serial No) *
                      </label>
                      <button
                        type="button"
                        onClick={handleAutoGenerateSerial}
                        className="text-[10px] text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
                      >
                        অটো সিরিয়াল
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
                    পরিমাপ একক (Unit)
                  </label>
                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="">— নির্বাচন করুন —</option>
                    {UNIT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    প্রারম্ভিক মজুদ (Stock)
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
                    ক্রয় দর (৳)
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
                    বিক্রয় দর (৳)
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
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  <Check size={15} />
                  <span>পণ্য সংরক্ষণ করুন</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function SetupWarehousesView() {
  const warehouses = [
    {
      id: "wh-1",
      name: "Tongi Central Factory & Yard",
      bengaliName: "টঙ্গী কেন্দ্রীয় কারখানা ও গ্লাস ইয়ার্ড",
      location: "টঙ্গী বিসিক শিল্প এলাকা, গাজীপুর",
      capacity: "প্রধান ফ্যাক্টরি ও গুদাম স্টক",
      manager: "মোকাররম হোসেন (স্টোর অফিসার)",
      phone: "01712-334455"
    },
    {
      id: "wh-2",
      name: "Mirpur Showroom Depot",
      bengaliName: "মিরপুর শোরুম ডিপো ও ডেলিভারি হাব",
      location: "মিরপুর-১০, ঢাকা",
      capacity: "রেডি পণ্য ও শোরুম স্টক",
      manager: "শফিকুল ইসলাম (ডিপো ইনচার্জ)",
      phone: "01819-445566"
    },
    {
      id: "wh-3",
      name: "Uttara Project Site Stockyard",
      bengaliName: "উত্তরা প্রজেক্ট সাইট স্টকইয়ার্ড",
      location: "সেক্টর ১১, উত্তরা, ঢাকা",
      capacity: "চলমান প্রজেক্ট স্টক",
      manager: "মাহমুদুল হাসান (সাইট সুপারভাইজার)",
      phone: "01911-556677"
    }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-4xl mx-auto space-y-6 shadow-xl">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Warehouse size={18} className="text-amber-400" />
          <span>ওয়্যারহাউস ও ডিপো গুদাম ব্যবস্থাপনা</span>
        </h3>
        <p className="text-xs text-slate-400">
          কারখানা, শোরুম ও অন-সাইট স্টক স্টোরেজ লোকেশন তালিকা
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {warehouses.map((w) => (
          <div
            key={w.id}
            className="p-5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-3 hover:border-amber-500/50 transition-all shadow-md"
          >
            <div className="space-y-1.5">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                সক্রিয় ওয়্যারহাউস
              </span>
              <h4 className="text-sm font-bold text-white">{w.bengaliName}</h4>
              <p className="text-[11px] text-slate-400">{w.name}</p>
              <div className="text-xs text-slate-300 pt-1">
                📍 {w.location}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 text-xs space-y-1">
              <div className="text-emerald-400 font-mono text-[11px]">
                ধারণক্ষমতা: {w.capacity}
              </div>
              <div className="text-slate-400 text-[11px]">
                ইনচার্জ: {w.manager} ({w.phone})
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SetupCloudSyncView() {
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState("সার্ভার প্রস্তুত");

  const handleRunSync = async () => {
    setSyncing(true);
    try {
      const res = await syncMasterInvoicesWithServer();
      const now = new Date().toLocaleTimeString("bn-BD");
      setLastSync(
        res.connected
          ? `আজ ${now} (${res.invoices.length} টি ইনভয়েস সার্ভারে সিঙ্কড)`
          : `আজ ${now} (লোকাল মাস্টার আর্কাইভে ${res.invoices.length} টি সংরক্ষিত)`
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
              <span>অফলাইন ইনভয়েস ও মেমো সার্ভার সিঙ্ক</span>
            </h3>
            <p className="text-xs text-slate-400">
              সকল তৈরি করা ইনভয়েস নিরাপদ সার্ভার ডাটাবেজ ও স্থায়ী মাস্টার আর্কাইভে হালনাগাদ রাখুন
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            সার্ভার কানেক্টেড
          </span>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-white font-bold block">সর্বশেষ সিঙ্ক সম্পন্ন:</span>
              <span className="text-slate-400">{lastSync}</span>
            </div>
            <span className="text-emerald-400 font-mono text-xs font-bold">সকল রেকর্ড হালনাগাদ</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-white font-bold block">সিঙ্ক স্থিতি:</span>
              <span className="text-slate-400">ইনভয়েস, ক্রয় চালান ও কাস্টমার লেজার সিঙ্কড</span>
            </div>
            <button
              onClick={() => void handleRunSync()}
              disabled={syncing}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md disabled:opacity-50"
            >
              <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
              <span>{syncing ? "সিঙ্ক হচ্ছে..." : "এখনই সিঙ্ক করুন"}</span>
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
  onRecordPayment
}: {
  customers: CustomerItem[];
  onRecordPayment: (customerId: string, amount: number, method: string, note: string) => void;
}) {
  const [selectedCustId, setSelectedCustId] = useState(customers[0]?.id || "");
  const [amount, setAmount] = useState<number>(5000);
  const [method, setMethod] = useState("ক্যাশ (নগদ)");
  const [note, setNote] = useState("চলতি কিস্তি বাবদ আদায়");
  const [success, setSuccess] = useState(false);

  const selectedCust = customers.find((c) => c.id === selectedCustId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustId || amount <= 0) return;
    onRecordPayment(selectedCustId, amount, method, note);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-6 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <CreditCard size={18} className="text-teal-400" />
            <span>কাস্টমার পেমেন্ট জমা ও মানি রসিদ এন্ট্রি (Customer Payments)</span>
          </h3>
          <p className="text-xs text-slate-400">
            গ্রাহকের বকেয়া পরিশোধ রেকর্ড করুন এবং অফিসিয়াল মানি রসিদ ইস্যু করুন
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30 font-mono">
          MR-REC
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            গ্রাহক নির্বাচন করুন *
          </label>
          <select
            value={selectedCustId}
            onChange={(e) => {
              setSelectedCustId(e.target.value);
              const c = customers.find((cust) => cust.id === e.target.value);
              if (c && c.dueAmount > 0) setAmount(c.dueAmount);
            }}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-teal-400"
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.bengaliName ? `(${c.bengaliName})` : ""} — বকেয়া: ৳{c.dueAmount.toLocaleString()}
              </option>
            ))}
          </select>
        </div>

        {selectedCust && (
          <div className="grid grid-cols-3 gap-3 p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block font-bold">মোট বিক্রয় বিল</span>
              <strong className="text-white font-mono">৳{selectedCust.totalBilled.toLocaleString()}</strong>
            </div>
            <div>
              <span className="text-[10px] text-emerald-400 block font-bold">পরিশোধকৃত</span>
              <strong className="text-emerald-400 font-mono">৳{selectedCust.totalPaid.toLocaleString()}</strong>
            </div>
            <div>
              <span className="text-[10px] text-rose-400 block font-bold">বর্তমান বকেয়া</span>
              <strong className="text-rose-400 font-mono text-sm">৳{selectedCust.dueAmount.toLocaleString()}</strong>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              জমার পরিমাণ (টাকা ৳) *
            </label>
            <input
              type="number"
              required
              min={1}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-mono font-bold text-emerald-400 focus:outline-none focus:border-teal-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              পেমেন্ট মাধ্যম *
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-teal-400"
            >
              <option value="ক্যাশ (নগদ)">ক্যাশ (কাউন্টার নগদ)</option>
              <option value="ব্যাংক চেক / ডিপোজিট">ব্যাংক চেক / সরাসরি ডিপোজিট</option>
              <option value="বিকাশ / নগদ (মার্চেন্ট)">বিকাশ / নগদ (মার্চেন্ট অ্যাকাউন্ট)</option>
              <option value="অনলাইন ফান্ড ট্রান্সফার">অনলাইন ফান্ড ট্রান্সফার (NPSB/BEFTN)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            মন্তব্য ও রেফারেন্স (Note / Receipt Remarks)
          </label>
          <input
            type="text"
            placeholder="উদাঃ চেক নং #78423 অথবা রসিদ নং #094"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-teal-400"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-teal-600/30"
        >
          {success ? (
            <>
              <CheckCircle2 size={16} className="text-emerald-300" />
              <span>পেমেন্ট সফলভাবে সংরক্ষণ ও লেজারে যুক্ত হয়েছে!</span>
            </>
          ) : (
            <>
              <Coins size={16} />
              <span>পেমেন্ট জমা নিশ্চিত ও মানি রসিদ প্রিন্ট করুন</span>
            </>
          )}
        </button>
      </form>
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
  const [reason, setReason] = useState("পরিমাপ অমিল / সাইট পরিবর্তন");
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
            <span>নতুন মালামাল ফেরত ভাউচার (New Product Return)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {companyProfile.bengaliName} • কাস্টমার বিক্রয় ফেরত অথবা সরবরাহকারী কোম্পানি ফেরত এন্ট্রি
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
            <span>কাস্টমার ফেরত</span>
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
            <span>কোম্পানি ফেরত</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {returnType === "Customer Return" ? "গ্রাহকের নাম *" : "কোম্পানি / মিলের নাম *"}
            </label>
            <input
              type="text"
              required
              placeholder={returnType === "Customer Return" ? "গ্রাহক বা প্রতিষ্ঠানের নাম" : "যেমন: নাসির গ্লাস, পিএইচপি, কাই"}
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {returnType === "Customer Return" ? "মূল বিক্রয় ইনভয়েস নং" : "ক্রয় মেমো / চালান নং"}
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
            ফেরতকৃত পণ্যের বিবরণ *
          </label>
          <input
            type="text"
            required
            placeholder="উদাঃ ১০ মিমি টেম্পার্ড গ্লাস (৪০ x ৪৮ ইঞ্চি) অথবা ৩-ইঞ্চি থাই সেকশন"
            value={itemDescription}
            onChange={(e) => setItemDescription(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              ফেরত পরিমাণ (Quantity)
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
              ফেরত / সমন্বয় মূল্য (৳)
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
              সমন্বয় পদ্ধতি (Settlement)
            </label>
            <select
              value={actionType}
              onChange={(e) => setActionType(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400"
            >
              <option value="Credit Note">ক্রেডিট নোট ইস্যু (Credit Note)</option>
              <option value="Deduct from Due">বকেয়া / দেনা থেকে কর্তন</option>
              <option value="Replacement Claim">মাল রিপ্লেসমেন্ট (Replacement)</option>
              <option value="Cash Refund">নগদ ক্যাশ রিফান্ড</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              ফেরতের কারণ
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400"
            >
              <option value="পরিমাপ অমিল / সাইট পরিবর্তন">পরিমাপ অমিল / সাইট পরিবর্তন</option>
              <option value="ক্ষতিগ্রস্ত / ক্র্যাক বা কোণা ভাঙা">ক্ষতিগ্রস্ত / ক্র্যাক বা কোণা ভাঙা</option>
              <option value="মিল ডিফেক্ট / বাবল ও ওয়েভ">মিল ডিফেক্ট / বাবল ও ওয়েভ</option>
              <option value="ভুল মডেল বা রঙ সরবরাহ">ভুল মডেল বা রঙ সরবরাহ</option>
              <option value="অতিরিক্ত মালামাল উদ্বৃত্ত">অতিরিক্ত মালামাল উদ্বৃত্ত</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              মন্তব্য / সাইট রেফারেন্স
            </label>
            <input
              type="text"
              placeholder="অতিরিক্ত কোনো নোট বা ভাউচার রিমার্কস..."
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
              <span>রিটার্ন ভাউচার সফলভাবে সংরক্ষণ সম্পন্ন হয়েছে!</span>
            </>
          ) : (
            <>
              <FolderPlus size={16} />
              <span>রিটার্ন ভাউচার সংরক্ষণ ও ক্রেডিট নোট ইস্যু</span>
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
  const [reason, setReason] = useState("পরিমাপ অমিল / সাইট পরিবর্তন");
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
    setSuccessMsg(`কাস্টমার "${customerName}"-এর ৳${creditAmount.toLocaleString()} টাকার রিটার্ন ভাউচার সংরক্ষিত হয়েছে!`);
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
                  কাস্টমার সেলস রিটার্ন
                </span>
                <span className="text-[11px] text-slate-400 font-mono">Customer Return Hub</span>
              </div>
              <h3 className="text-lg font-black text-white mt-0.5">
                কাস্টমার মালামাল ফেরত, রিফান্ড ও বাকি সমন্বয়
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
              <span>নতুন কাস্টমার ফেরত</span>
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
              <span>কাস্টমার ফেরত তালিকা ({returnsList.length})</span>
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">
              মোট কাস্টমার ফেরত বিল
            </span>
            <div className="text-xl font-black font-mono text-white mt-1">
              ৳{totalReturned.toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">সর্বমোট {returnsList.length} টি ভাউচার</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-emerald-400 block font-mono">
              কাস্টমার বকেয়া থেকে সমন্বয়
            </span>
            <div className="text-xl font-black font-mono text-emerald-400 mt-1">
              ৳{totalDeducted.toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">বাকি খাতা থেকে হ্রাসকৃত মূল্য</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-rose-400 block font-mono">
              ক্রেডিট নোট ও রিফান্ড
            </span>
            <div className="text-xl font-black font-mono text-rose-300 mt-1">
              ৳{(totalReturned - totalDeducted).toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">ভবিষ্যৎ ক্রয়ে ব্যবহারযোগ্য ব্যালেন্স</span>
          </div>
        </div>
      </div>

      {/* Tab 1: New Customer Return Form */}
      {tab === "form" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto shadow-xl space-y-5">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <RotateCcw size={16} className="text-rose-400" />
              <span>কাস্টমার রিটার্ন ও ক্রেডিট ভাউচার ফর্ম</span>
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
                  কাস্টমার নির্বাচন করুন *
                </label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => handleCustomerSelect(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400"
                >
                  <option value="">-- তালিকা থেকে কাস্টমার নির্বাচন করুন --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.dueAmount > 0 ? `(বর্তমান বকেয়া: ৳${c.dueAmount.toLocaleString()})` : "(পরিশোধিত)"}
                    </option>
                  ))}
                </select>
                {selectedCustomerObj && (
                  <div className="mt-1.5 text-[11px] flex items-center justify-between text-slate-400 font-mono bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                    <span>ফোন: {selectedCustomerObj.phone}</span>
                    <span className="text-rose-400 font-bold">বকেয়া: ৳{selectedCustomerObj.dueAmount.toLocaleString()}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  অথবা সরাসরি গ্রাহকের নাম লিখুন *
                </label>
                <input
                  type="text"
                  required
                  placeholder="গ্রাহক বা প্রতিষ্ঠানের নাম"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  মূল বিক্রয় ইনভয়েস / রেফারেন্স নং
                </label>
                <input
                  type="text"
                  placeholder="যেমন: INV-2026-104"
                  value={invoiceNo}
                  onChange={(e) => setInvoiceNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  ফেরতকৃত মালামালের পরিমাণ (Quantity)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: পরিমাণ ও একক লিখুন"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  ফেরত পণ্যের মডেল নং (Model No)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: GL-10MM-CLR-T"
                  value={modelNo}
                  onChange={(e) => setModelNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-sky-300 placeholder-slate-500 focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  সিরিয়াল নম্বর (Serial No)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: SN-2026-GL001"
                  value={serialNo}
                  onChange={(e) => setSerialNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-emerald-300 placeholder-slate-500 focus:outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                ফেরতকৃত পণ্যের বিবরণ *
              </label>
              <input
                type="text"
                required
                placeholder="যেমন: ১০ মিমি টেম্পার্ড গ্লাস (৪০ x ৪৮ ইঞ্চি) অথবা ৪ ইঞ্চি থাই সিলভার সেকশন"
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  ফেরত / ক্রেডিট মূল্য (৳) *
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
                  সমন্বয় পদ্ধতি (Settlement Method)
                </label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400 font-bold"
                >
                  <option value="Deduct from Due">কাস্টমারের বকেয়া থেকে সরাসরি কর্তন (Deduct from Due)</option>
                  <option value="Credit Note">ক্রেডিট নোট ইস্যু (ভবিষ্যৎ ক্রয়ে ছাড়)</option>
                  <option value="Cash Refund">নগদ ক্যাশ ফেরত (Cash Refund)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  ফেরতের কারণ
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-400"
                >
                  <option value="পরিমাপ অমিল / সাইট পরিবর্তন">পরিমাপ অমিল / সাইট পরিবর্তন</option>
                  <option value="গ্লাসে স্ক্র্যাচ / বাবল বা কোণা ভাঙা">গ্লাসে স্ক্র্যাচ / বাবল বা কোণা ভাঙা</option>
                  <option value="ভুল মডেল বা রঙ ডেলিভারি">ভুল মডেল বা রঙ ডেলিভারি</option>
                  <option value="অতিরিক্ত মালামাল উদ্বৃত্ত">অতিরিক্ত মালামাল উদ্বৃত্ত</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  মন্তব্য / ভাউচার রিমার্কস
                </label>
                <input
                  type="text"
                  placeholder="প্রজেক্ট সাইট বা অনুমোদনের বিবরণ..."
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
              <span>কাস্টমার রিটার্ন ভাউচার নিশ্চিত করুন</span>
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
                <span>কাস্টমার ফেরত রেজিস্টার তালিকা</span>
              </h4>
              <p className="text-xs text-slate-400">
                গ্রাহকদের ফেরতকৃত গ্লাস ও অ্যালুমিনিয়াম সামগ্রীর পূর্ণাঙ্গ লেজার ও হিস্ট্রি
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="কাস্টমার, ইনভয়েস বা পণ্য দিয়ে খুঁজুন..."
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
                <span>নতুন ফেরত</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                <tr>
                  <th className="p-3">রিটার্ন নং</th>
                  <th className="p-3">কাস্টমার নাম ও রেফারেন্স</th>
                  <th className="p-3">ফেরত পণ্য ও পরিমাণ</th>
                  <th className="p-3">কারণ</th>
                  <th className="p-3 text-right">ফেরত মূল্য</th>
                  <th className="p-3">সমন্বয় পদ্ধতি</th>
                  <th className="p-3">তারিখ</th>
                  <th className="p-3 text-center">ভাউচার</th>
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
                        প্রিন্ট ভাউচার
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
                <h4 className="font-bold text-white text-base">কাস্টমার ফেরত ক্রেডিট মেমো</h4>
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
                <span className="text-slate-400">প্রতিষ্ঠান:</span>
                <strong className="text-white">{companyProfile.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">গ্রাহকের নাম:</span>
                <strong className="text-white">{viewVoucher.customerName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">মূল ইনভয়েস:</span>
                <span className="font-mono text-amber-300">{viewVoucher.invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ফেরতকৃত পণ্য:</span>
                <span className="text-slate-200">{viewVoucher.itemDescription} ({viewVoucher.quantityReturned})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">কারণ:</span>
                <span className="text-slate-300">{viewVoucher.returnReason}</span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2 text-sm">
                <span className="font-bold text-slate-300">ক্রেডিট / ফেরত মূল্য:</span>
                <strong className="font-mono text-emerald-400 font-bold">৳{viewVoucher.refundOrCreditAmount.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">সমন্বয় স্ট্যাটাস:</span>
                <span className="font-bold text-rose-300">{viewVoucher.actionType || "Credit Note"} ({viewVoucher.status})</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setViewVoucher(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Printer size={14} />
                <span>প্রিন্ট করুন</span>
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
  const [reason, setReason] = useState("মিল ডিফেক্ট / বাবল ও ওয়েভ");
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
    setSuccessMsg(`কোম্পানি "${companyName}"-এর অনুকূলে ৳${claimAmount.toLocaleString()} টাকার রিটার্ন ভাউচার সংরক্ষিত হয়েছে!`);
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
                  কোম্পানি ও মিল ফেরত
                </span>
                <span className="text-[11px] text-slate-400 font-mono">Company / Mill Return Hub</span>
              </div>
              <h3 className="text-lg font-black text-white mt-0.5">
                সরবরাহকারী কোম্পানি ও গ্লাস মিল ফেরত এবং দেনা হ্রাস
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
              <span>নতুন কোম্পানি ফেরত</span>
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
              <span>কোম্পানি ফেরত তালিকা ({returnsList.length})</span>
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">
              মোট কোম্পানি ফেরত দাবি
            </span>
            <div className="text-xl font-black font-mono text-white mt-1">
              ৳{totalReturned.toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">সর্বমোট {returnsList.length} টি ভাউচার</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-emerald-400 block font-mono">
              সাপ্লায়ার দেনা হ্রাস (Deducted)
            </span>
            <div className="text-xl font-black font-mono text-emerald-400 mt-1">
              ৳{totalDeducted.toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">মিলের মোট দেনা থেকে কর্তনকৃত</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-amber-400 block font-mono">
              রিপ্লেসমেন্ট / ক্রেডিট ক্লেইম
            </span>
            <div className="text-xl font-black font-mono text-amber-300 mt-1">
              ৳{(totalReturned - totalDeducted).toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 block">মিল চালানের মাধ্যমে মাল পাওয়ার কথা</span>
          </div>
        </div>
      </div>

      {/* Tab 1: New Company Return Form */}
      {tab === "form" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto shadow-xl space-y-5">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Building2 size={16} className="text-emerald-400" />
              <span>কোম্পানি / মিল ফেরত চালান ভাউচার ফর্ম</span>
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
                  সাপ্লায়ার / মিল কোম্পানি নির্বাচন করুন *
                </label>
                <select
                  value={selectedSupplierId}
                  onChange={(e) => handleSupplierSelect(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
                >
                  <option value="">-- সরবরাহকারী কোম্পানি নির্বাচন করুন --</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.dueAmount > 0 ? `(বর্তমান দেনা: ৳${s.dueAmount.toLocaleString()})` : "(পরিশোধিত)"}
                    </option>
                  ))}
                </select>
                {selectedSupplierObj && (
                  <div className="mt-1.5 text-[11px] flex items-center justify-between text-slate-400 font-mono bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                    <span>ম্যাটেরিয়াল: {selectedSupplierObj.materialType}</span>
                    <span className="text-rose-400 font-bold">মিলের দেনা: ৳{selectedSupplierObj.dueAmount.toLocaleString()}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  অথবা সরাসরি কোম্পানির নাম লিখুন *
                </label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: নাসির গ্লাস, পিএইচপি ফ্লোট গ্লাস, কাই অ্যালুমিনিয়াম"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  ক্রয় মেমো / সরবরাহ চালান নং
                </label>
                <input
                  type="text"
                  placeholder="যেমন: MEMO-2026-881"
                  value={memoNo}
                  onChange={(e) => setMemoNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  ফেরতকৃত মালামালের পরিমাণ (Quantity)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: পরিমাণ ও একক লিখুন"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  কোম্পানি পণ্যের মডেল নং (Model No)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: GL-10MM-CLR-T"
                  value={modelNo}
                  onChange={(e) => setModelNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-sky-300 placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  সিরিয়াল নম্বর (Serial No)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: SN-2026-GL001"
                  value={serialNo}
                  onChange={(e) => setSerialNo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono text-emerald-300 placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                ডিফেক্টিভ কাঁচামাল / পণ্যের বিবরণ *
              </label>
              <input
                type="text"
                required
                placeholder="যেমন: ১০ মিমি টেম্পার্ড ক্লিয়ার গ্লাস শিট (ফ্যাক্টরি স্ক্র্যাচ ও ফাটল)"
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  দাবি / দেনা হ্রাস মূল্য (৳) *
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
                  কোম্পানি সমন্বয় পদ্ধতি
                </label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400 font-bold"
                >
                  <option value="Deduct from Due">সাপ্লায়ার দেনা থেকে সরাসরি কর্তন (Deduct from Due)</option>
                  <option value="Replacement Claim">মিল থেকে নতুন মাল রিপ্লেসমেন্ট চালান গ্রহণ</option>
                  <option value="Credit Note">কোম্পানি ক্রেডিট নোট ইস্যু</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  কোম্পানি ফেরতের কারণ
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
                >
                  <option value="মিল প্রোডাকশন ডিফেক্ট / বাবল ও ওয়েভ">মিল প্রোডাকশন ডিফেক্ট / বাবল ও ওয়েভ</option>
                  <option value="ফ্যাক্টরি পরিবহনকালে ক্র্যাক বা ভাঙা">ফ্যাক্টরি পরিবহনকালে ক্র্যাক বা ভাঙা</option>
                  <option value="গ্রেড বা কালার শেড অমিল">গ্রেড বা কালার শেড অমিল</option>
                  <option value="ব্যান্ডিং বা অ্যালুমিনিয়াম সেকশন টুইস্ট">ব্যান্ডিং বা অ্যালুমিনিয়াম সেকশন টুইস্ট</option>
                  <option value="পরিমাপ ও থিকনেস অমিল">পরিমাপ ও থিকনেস অমিল</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  মন্তব্য / গেট পাস ও ট্রাক রেফারেন্স
                </label>
                <input
                  type="text"
                  placeholder="ডেলিভারি চালান বা ড্রাইভার রিসিভিং নোট..."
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
              <span>কোম্পানি ফেরত ভাউচার নিশ্চিত ও দেনা সমন্বয়</span>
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
                <span>কোম্পানি ও মিল ফেরত রেজিস্টার তালিকা</span>
              </h4>
              <p className="text-xs text-slate-400">
                গ্লাস মিল ও সাপ্লায়ার কোম্পানিতে ফেরত পাঠানো কাঁচামাল ও দেনা হ্রাস রেকর্ড
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="কোম্পানি, মেমো বা পণ্য দিয়ে খুঁজুন..."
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
                <span>নতুন ফেরত</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                <tr>
                  <th className="p-3">রিটার্ন নং</th>
                  <th className="p-3">কোম্পানি / মিল ও মেমো</th>
                  <th className="p-3">ফেরত মালামাল ও পরিমাণ</th>
                  <th className="p-3">কারণ</th>
                  <th className="p-3 text-right">দাবি মূল্য (৳)</th>
                  <th className="p-3">সমন্বয় পদ্ধতি</th>
                  <th className="p-3">তারিখ</th>
                  <th className="p-3 text-center">ভাউচার</th>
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
                        প্রিন্ট মেমো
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
                <h4 className="font-bold text-white text-base">কোম্পানি ফেরত চালান ও ক্রেডিট মেমো</h4>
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
                <span className="text-slate-400">প্রেরক প্রতিষ্ঠান:</span>
                <strong className="text-white">{companyProfile.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">প্রাপক কোম্পানি / মিল:</span>
                <strong className="text-white">{viewVoucher.customerName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ক্রয় চালান / মেমো:</span>
                <span className="font-mono text-amber-300">{viewVoucher.invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ডিফেক্টিভ মালামাল:</span>
                <span className="text-slate-200">{viewVoucher.itemDescription} ({viewVoucher.quantityReturned})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ফেরতের কারণ:</span>
                <span className="text-slate-300">{viewVoucher.returnReason}</span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2 text-sm">
                <span className="font-bold text-slate-300">দেনা হ্রাস / সমন্বয় মূল্য:</span>
                <strong className="font-mono text-emerald-400 font-bold">৳{viewVoucher.refundOrCreditAmount.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">সমন্বয় স্ট্যাটাস:</span>
                <span className="font-bold text-emerald-300">{viewVoucher.actionType} ({viewVoucher.status})</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setViewVoucher(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Printer size={14} />
                <span>প্রিন্ট করুন</span>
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
            <span>ফেরত পণ্যের রেজিস্টার তালিকা (Product Return List)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            কাস্টমার ও সরবরাহকারী কোম্পানি উভয়ের মডেল ও সিরিয়াল নম্বরযুক্ত রিটার্ন ভাউচার খতিয়ান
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
              সকল ফেরত ({returns.length})
            </button>
            <button
              onClick={() => setFilterType("Customer Return")}
              className={cn(
                "px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1",
                filterType === "Customer Return" ? "bg-rose-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              )}
            >
              <Users size={11} />
              <span>কাস্টমার ফেরত ({customerCount})</span>
            </button>
            <button
              onClick={() => setFilterType("Company Return")}
              className={cn(
                "px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1",
                filterType === "Company Return" ? "bg-emerald-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              )}
            >
              <Building2 size={11} />
              <span>কোম্পানি ফেরত ({companyCount})</span>
            </button>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="পণ্য, মডেল বা সিরিয়াল দিয়ে খুঁজুন..."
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
              <th className="p-3">রিটার্ন নং ও ধরন</th>
              <th className="p-3">গ্রাহক / কোম্পানি ও ইনভয়েস</th>
              <th className="p-3">ফেরত পণ্য, মডেল ও সিরিয়াল</th>
              <th className="p-3">কারণ</th>
              <th className="p-3 text-right">ফেরত / সমন্বয় মূল্য</th>
              <th className="p-3">পদ্ধতি</th>
              <th className="p-3">তারিখ</th>
              <th className="p-3 text-center">অ্যাকশন</th>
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
                    ভাউচার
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
                  {viewVoucher.returnType === "Company Return" ? "কোম্পানি ফেরত মেমো" : "কাস্টমার ফেরত মেমো"}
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
                <span className="text-slate-400">ধরন:</span>
                <span className="font-bold text-white">{viewVoucher.returnType || "Customer Return"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">পক্ষ (Party):</span>
                <strong className="text-white">{viewVoucher.customerName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ইনভয়েস / মেমো:</span>
                <span className="font-mono text-amber-300">{viewVoucher.invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">মালামাল:</span>
                <span className="text-slate-200">{viewVoucher.itemDescription} ({viewVoucher.quantityReturned})</span>
              </div>
              {(viewVoucher.modelNo || viewVoucher.serialNo) && (
                <div className="flex justify-between font-mono">
                  <span className="text-slate-400">মডেল ও সিরিয়াল নং:</span>
                  <span className="text-sky-300">
                    {viewVoucher.modelNo && <span>Model: {viewVoucher.modelNo}</span>}
                    {viewVoucher.modelNo && viewVoucher.serialNo && <span> | </span>}
                    {viewVoucher.serialNo && <span className="text-emerald-300">S/N: {viewVoucher.serialNo}</span>}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400">কারণ:</span>
                <span className="text-slate-300">{viewVoucher.returnReason}</span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2 text-sm">
                <span className="font-bold text-slate-300">ফেরত / সমন্বয় মূল্য:</span>
                <strong className="font-mono text-emerald-400 font-bold">৳{viewVoucher.refundOrCreditAmount.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">পদ্ধতি ও স্ট্যাটাস:</span>
                <span className="font-bold text-rose-300">{viewVoucher.actionType || "Credit Note"} ({viewVoucher.status})</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setViewVoucher(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Printer size={14} />
                <span>প্রিন্ট করুন</span>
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
  const [dealerName, setDealerName] = useState(suppliers[0]?.name || "Nasir Glass Industries Ltd");
  const [memoNo, setMemoNo] = useState("MEMO-" + Math.floor(1000 + Math.random() * 9000));
  const [material, setMaterial] = useState("১০ মিমি ক্লিয়ার শিট গ্লাস (৭২ x ৪৮)");
  const [totalQty, setTotalQty] = useState("");
  const [grandTotal, setGrandTotal] = useState<number>(185000);
  const [advancePaid, setAdvancePaid] = useState<number>(100000);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onSaveMemo();
    }, 1200);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto space-y-5 shadow-xl">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <ShoppingCart size={18} className="text-emerald-400" />
          <span>নতুন কাঁচামাল ক্রয় চালান এন্ট্রি (New Purchase Memo)</span>
        </h3>
        <p className="text-xs text-slate-400">
          মিল বা ডিলার থেকে আসা গ্লাস, সেকশন ও হার্ডওয়্যার চালানের তথ্য ও বিল সংরক্ষণ
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              ডিলার / সাপ্লায়ার কোম্পানি *
            </label>
            <select
              value={dealerName}
              onChange={(e) => setDealerName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name} ({s.bengaliName || ""})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              চালান / মেমো নম্বর *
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
            ম্যাটেরিয়ালের বিবরণ
          </label>
          <input
            type="text"
            required
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              পরিমাণ ও ওজন
            </label>
            <input
              type="text"
              value={totalQty}
              onChange={(e) => setTotalQty(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              মোট ক্রয় মূল্য (৳)
            </label>
            <input
              type="number"
              value={grandTotal}
              onChange={(e) => setGrandTotal(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-emerald-400 block mb-1">
              পরিশোধিত অর্থ (৳)
            </label>
            <input
              type="number"
              value={advancePaid}
              onChange={(e) => setAdvancePaid(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono font-bold text-emerald-400 focus:outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        <div className="p-3 bg-emerald-950/40 rounded-xl border border-emerald-800/40 flex items-center justify-between text-xs">
          <span className="text-slate-300">অবশিষ্ট দেনা (Due Balance):</span>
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
              <span>ক্রয় চালান সফলভাবে সংরক্ষিত হয়েছে!</span>
            </>
          ) : (
            <>
              <ShoppingCart size={16} />
              <span>মেমো এন্ট্রি সেভ করুন ও স্টক আপডেট করুন</span>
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
  const [item, setItem] = useState("৫ মিমি ডার্ক ব্লু গ্লাস (ক্র্যাক ও বাবল ডিফেক্ট)");
  const [qty, setQty] = useState("");
  const [amount, setAmount] = useState<number>(38500);
  const [reason, setReason] = useState("মিল ডিফেক্ট / কোয়ালিটি ড্রপ");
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
          <span>ডিলারে মালামাল ফেরত ভাউচার (New Return To Dealer)</span>
        </h3>
        <p className="text-xs text-slate-400">
          সাপ্লায়ার বা মিল থেকে আসা ত্রুটিপূর্ণ মালামাল ফেরত পাঠিয়ে দেনা হ্রাস করুন
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              ডিলার / মিল সাপ্লায়ার *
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
              ফেরত সমন্বয় মূল্য (টাকা ৳)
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
            ফেরতকৃত পণ্যের বিবরণ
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
              পরিমাণ ও ক্রেটস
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
              ফেরত পাঠানোর কারণ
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
              <span>ডিলার ফেরত ভাউচার সংরক্ষিত হয়েছে!</span>
            </>
          ) : (
            <>
              <ArrowUpRight size={16} />
              <span>ডিলারে ফেরত নোট সেভ করুন ও দেনা সমন্বয় করুন</span>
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

export function LedgerTransferView() {
  const [fromAccount, setFromAccount] = useState("নগদ ক্যাশ কাউন্টার (Central Cash)");
  const [toAccount, setToAccount] = useState("ডাচ-বাংলা ব্যাংক (Current A/C #110)");
  const [transferAmount, setTransferAmount] = useState<number>(35000);
  const [transferNote, setTransferNote] = useState("দৈনিক বিক্রয় থেকে ব্যাংকে স্থানান্তর");
  const [success, setSuccess] = useState(false);

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-6 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ArrowLeftRight size={18} className="text-amber-400" />
            <span>লেজার ফান্ড ট্রান্সফার (Ledger Transfer)</span>
          </h3>
          <p className="text-xs text-slate-400">
            ক্যাশ কাউন্টার, ফ্যাক্টরি চলতি তহবিল ও ব্যাংক হিসাবের মধ্যে অভ্যন্তরীণ অর্থ স্থানান্তর
          </p>
        </div>
      </div>

      <form onSubmit={handleTransfer} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              উৎস হিসাব (From Account) *
            </label>
            <select
              value={fromAccount}
              onChange={(e) => setFromAccount(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="নগদ ক্যাশ কাউন্টার (Central Cash)">নগদ ক্যাশ কাউন্টার (Central Cash)</option>
              <option value="ডাচ-বাংলা ব্যাংক (Current A/C #110)">ডাচ-বাংলা ব্যাংক (Current A/C #110)</option>
              <option value="ইসলামী ব্যাংক বাংলাদেশ (A/C #904)">ইসলামী ব্যাংক বাংলাদেশ (A/C #904)</option>
              <option value="বিকাশ মার্চেন্ট ক্যাশ">বিকাশ মার্চেন্ট ক্যাশ</option>
              <option value="ফ্যাক্টরি পেটি ক্যাশ">ফ্যাক্টরি পেটি ক্যাশ</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              গন্তব্য হিসাব (To Account) *
            </label>
            <select
              value={toAccount}
              onChange={(e) => setToAccount(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="ডাচ-বাংলা ব্যাংক (Current A/C #110)">ডাচ-বাংলা ব্যাংক (Current A/C #110)</option>
              <option value="ইসলামী ব্যাংক বাংলাদেশ (A/C #904)">ইসলামী ব্যাংক বাংলাদেশ (A/C #904)</option>
              <option value="নগদ ক্যাশ কাউন্টার (Central Cash)">নগদ ক্যাশ কাউন্টার (Central Cash)</option>
              <option value="ফ্যাক্টরি পেটি ক্যাশ">ফ্যাক্টরি পেটি ক্যাশ</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            স্থানান্তর পরিমাণ (টাকা ৳) *
          </label>
          <input
            type="number"
            required
            value={transferAmount}
            onChange={(e) => setTransferAmount(Number(e.target.value))}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            মন্তব্য ও চেক/ট্রানজেকশন আইডি
          </label>
          <input
            type="text"
            value={transferNote}
            onChange={(e) => setTransferNote(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
        >
          {success ? (
            <>
              <CheckCircle2 size={16} />
              <span>তহবিল সফলভাবে স্থানান্তরিত হয়েছে!</span>
            </>
          ) : (
            <>
              <ArrowLeftRight size={16} />
              <span>তহবিল স্থানান্তর সম্পন্ন করুন</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export function ReceiptArchiveView() {
  const receipts = [
    {
      id: "rc-1",
      receiptNo: "MR-2026-901",
      customer: "Engr. Tanvir Ahmed",
      date: "2026-06-22",
      amount: 50000,
      mode: "বিকাশ মার্চেন্ট",
      purpose: "১০ মিমি টেম্পার্ড গ্লাস কিস্তি আদায়"
    },
    {
      id: "rc-2",
      receiptNo: "MR-2026-902",
      customer: "Al-Baraka Commercial Tower",
      date: "2026-06-21",
      amount: 150000,
      mode: "ব্যাংক চেক #77812",
      purpose: "কার্টেন ওয়াল প্রোজেক্ট অগ্রগতি বিল"
    },
    {
      id: "rc-3",
      receiptNo: "MR-2026-903",
      customer: "Dr. Nazmul Huda",
      date: "2026-06-20",
      amount: 25000,
      mode: "ক্যাশ নগদ",
      purpose: "শাওয়ার কিউবিকল ফিটিংস বুকিং"
    }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Archive size={18} className="text-amber-400" />
            <span>মানি রসিদ আর্কাইভ (Receipt Archive)</span>
          </h3>
          <p className="text-xs text-slate-400">
            সকল ইস্যুকৃত ডিজিটাল মানি রসিদের সংরক্ষিত খাতা ও প্রিন্ট কপি
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
            <tr>
              <th className="p-3">রসিদ নং</th>
              <th className="p-3">গ্রাহক</th>
              <th className="p-3">তারিখ</th>
              <th className="p-3">পেমেন্ট মাধ্যম</th>
              <th className="p-3">উদ্দেশ্য / বিবরণ</th>
              <th className="p-3 text-right">আদায়কৃত টাকা</th>
              <th className="p-3 text-center">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {receipts.map((r) => (
              <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-3 font-mono font-bold text-amber-400">{r.receiptNo}</td>
                <td className="p-3 font-bold text-white">{r.customer}</td>
                <td className="p-3 font-mono text-slate-400">{r.date}</td>
                <td className="p-3 text-emerald-400">{r.mode}</td>
                <td className="p-3 text-slate-300">{r.purpose}</td>
                <td className="p-3 text-right font-mono font-bold text-emerald-400 text-sm">
                  ৳{r.amount.toLocaleString()}
                </td>
                <td className="p-3 text-center">
                  <button
                    onClick={() => window.print()}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[10px] font-bold border border-slate-700 flex items-center gap-1 mx-auto cursor-pointer"
                  >
                    <Printer size={12} />
                    <span>প্রিন্ট রসিদ</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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

export function AddExpenseVoucherView({
  onExpenseAdded
}: {
  onExpenseAdded: (newExpense?: NewRecordedExpenseItem) => void;
}) {
  const [head, setHead] = useState("ফ্যাক্টরি চা-নাস্তা ও আপ্যায়ন");
  const [amount, setAmount] = useState<number>(450);
  const [paidTo, setPaidTo] = useState("রহিম টি স্টল");
  const [paymentMode, setPaymentMode] = useState("পেটি ক্যাশ নগদ");
  const [note, setNote] = useState("কারিগর ও টেকনিশিয়ানদের সন্ধ্যার নাস্তা");
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const newEntry: NewRecordedExpenseItem = {
      id: Date.now(),
      date: localDate,
      category: head,
      amount: Number(amount) || 0,
      note: note || paidTo,
      paidTo,
      paymentMode,
    };
    try {
      const existing = JSON.parse(localStorage.getItem("expenses") || "[]");
      localStorage.setItem("expenses", JSON.stringify([newEntry, ...existing]));
    } catch {}
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onExpenseAdded(newEntry);
    }, 900);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-6 shadow-xl">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Plus size={18} className="text-amber-400" />
          <span>দৈনিক খরচ এন্ট্রি ও ভাউচার (Add Expense)</span>
        </h3>
        <p className="text-xs text-slate-400">
          ফ্যাক্টরি পরিচালন ও অফিস দৈনন্দিন খরচ দ্রুত লিপিবদ্ধ করুন
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              খরচের খাত (Expense Head) *
            </label>
            <select
              value={head}
              onChange={(e) => setHead(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="ফ্যাক্টরি চা-নাস্তা ও আপ্যায়ন">ফ্যাক্টরি চা-নাস্তা ও আপ্যায়ন</option>
              <option value="গ্লাস পরিবহন ও ভ্যান ভাড়া">গ্লাস পরিবহন ও ভ্যান ভাড়া</option>
              <option value="কাটিং ব্লেড, ড্রিল বিট ও কনজিউমেবল">কাটিং ব্লেড, ড্রিল বিট ও কনজিউমেবল</option>
              <option value="বিদ্যুৎ ও জেনারেটর ডিজেল">বিদ্যুৎ ও জেনারেটর ডিজেল</option>
              <option value="অফিস স্টেশনারি ও পেপার">অফিস স্টেশনারি ও পেপার</option>
              <option value="মেশিনারি সার্ভিসিং ও লুব্রিকেন্ট">মেশিনারি সার্ভিসিং ও লুব্রিকেন্ট</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              খরচের পরিমাণ (টাকা ৳) *
            </label>
            <input
              type="number"
              required
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-mono font-bold text-rose-300 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              প্রাপকের নাম / দোকান (Paid To)
            </label>
            <input
              type="text"
              value={paidTo}
              onChange={(e) => setPaidTo(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              পেমেন্ট সোর্স
            </label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="পেটি ক্যাশ নগদ">পেটি ক্যাশ নগদ</option>
              <option value="মূল ক্যাশ কাউন্টার">মূল ক্যাশ কাউন্টার</option>
              <option value="বিকাশ / নগদ">বিকাশ / নগদ</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            খরচের বিবরণ ও মন্তব্য
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
        >
          {success ? (
            <>
              <CheckCircle2 size={16} />
              <span>খরচ সফলভাবে ক্যাশ বহিতে এন্ট্রি হয়েছে!</span>
            </>
          ) : (
            <>
              <Plus size={16} />
              <span>খরচ ভাউচার সংরক্ষণ করুন</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export function ExpenseDetailsView() {
  const expenseSummary = [
    { head: "গ্লাস পরিবহন ও ডেলিভারি ভ্যান", amount: 28500, count: 18, share: "35%" },
    { head: "কাটিং ব্লেড, সিলিকন ও স্ক্রু", amount: 22400, count: 12, share: "28%" },
    { head: "ফ্যাক্টরি বিদ্যুৎ ও ডিজেল বিল", amount: 16800, count: 4, share: "21%" },
    { head: "চা-নাস্তা ও স্টাফ আপ্যায়ন", amount: 8900, count: 32, share: "11%" },
    { head: "অফিস স্টেশনারি ও ইন্টারনেট", amount: 4200, count: 5, share: "5%" }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <PieChart size={18} className="text-amber-400" />
            <span>খরচের বিস্তারিত বিবরণ ও খাতভিত্তিক সামারি (Expense Details)</span>
          </h3>
          <p className="text-xs text-slate-400">
            চলতি মাসের মোট পরিচালন ব্যয় ও খাতভিত্তিক শতকরা হিসাব
          </p>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 block font-bold">মোট ব্যয়</span>
          <strong className="text-base font-mono text-rose-400">৳৮০,৮০০</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {expenseSummary.map((item, idx) => (
          <div key={idx} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">{item.head}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                {item.share}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">{item.count}টি ভাউচার</span>
              <strong className="text-rose-400 font-mono">৳{item.amount.toLocaleString()}</strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StoreTransfersView() {
  const transfers = [
    {
      id: "tr-1",
      transferNo: "TR-2026-031",
      from: "টঙ্গী সেন্ট্রাল ফ্যাক্টরি",
      to: "মিরপুর শোরুম ডিপো",
      items: "স্থানান্তরিত মালামাল ও ফ্রেম (২০ বান্ডেল)",
      vehicle: "পিকআপ (ঢাকা মেট্রো-ন ১১-৪৪৫৫)",
      driver: "রফিক ড্রাইভার (01711-889900)",
      date: "2026-06-22",
      status: "In Transit"
    },
    {
      id: "tr-2",
      transferNo: "TR-2026-030",
      from: "টঙ্গী সেন্ট্রাল ফ্যাক্টরি",
      to: "উত্তরা প্রজেক্ট সাইট",
      items: "প্রজেক্ট সাইট মালামাল প্যানেল",
      vehicle: "কাভার্ড ভ্যান (ঢাকা মেট্রো-ট ১২-৩৩২২)",
      driver: "করিম মিয়া (01819-223344)",
      date: "2026-06-20",
      status: "Received"
    }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Truck size={18} className="text-amber-400" />
            <span>স্টোর মালামাল স্থানান্তর নোট (Store Transfers)</span>
          </h3>
          <p className="text-xs text-slate-400">
            কেন্দ্রীয় কারখানা থেকে শোরুম বা প্রজেক্ট সাইটে স্টক চালান মুভমেন্ট
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
            <tr>
              <th className="p-3">ট্রান্সফার নং</th>
              <th className="p-3">উৎস ও গন্তব্য হাব</th>
              <th className="p-3">মালামাল তালিকা</th>
              <th className="p-3">পরিবহন ও চালক</th>
              <th className="p-3">তারিখ</th>
              <th className="p-3 text-center">স্থিতি</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {transfers.map((t) => (
              <tr key={t.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-3 font-mono font-bold text-amber-400">{t.transferNo}</td>
                <td className="p-3">
                  <div className="text-white font-bold">{t.to}</div>
                  <div className="text-[10px] text-slate-400">উৎস: {t.from}</div>
                </td>
                <td className="p-3 text-slate-300">{t.items}</td>
                <td className="p-3">
                  <div className="text-slate-200 font-mono text-[11px]">{t.vehicle}</div>
                  <div className="text-[10px] text-slate-400">{t.driver}</div>
                </td>
                <td className="p-3 font-mono text-slate-400">{t.date}</td>
                <td className="p-3 text-center">
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-bold",
                      t.status === "Received" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300 animate-pulse"
                    )}
                  >
                    {t.status === "Received" ? "পৌঁছেছে" : "পথে আছে"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// SETUP SUB-VIEWS (Categories, Brands, Departments, Multi-Products)
// -------------------------------------------------------------

export function SetupCategoriesView() {
  const categories = [
    { id: "c1", name: "ক্লিয়ার ও টেম্পার্ড গ্লাস (Clear & Toughened Glass)", count: "১৮টি আইটেম" },
    { id: "c2", name: "রিফ্লেক্টিভ ও রঙিন গ্লাস (Reflective & Tinted Glass)", count: "১২টি আইটেম" },
    { id: "c3", name: "ফ্রস্টেড ও ডিজাইন গ্লাস (Frosted & Acid Glass)", count: "৮টি আইটেম" },
    { id: "c4", name: "থাই অ্যালুমিনিয়াম স্লাইডিং প্রোফাইল (Sliding Profile)", count: "২৪টি আইটেম" },
    { id: "c5", name: "সিলিকন, গ্যাসকেট ও সিল্যান্ট (Sealants & Gaskets)", count: "১৪টি আইটেম" },
    { id: "c6", name: "উইন্ডো রোলার, হ্যান্ডেল ও হার্ডওয়্যার (Hardware & Locks)", count: "৩৬টি আইটেম" }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-4xl mx-auto space-y-6 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Grid size={18} className="text-amber-400" />
            <span>পণ্য ক্যাটাগরি কনফিগারেশন (Categories)</span>
          </h3>
          <p className="text-xs text-slate-400">
            গ্লাস ও অ্যালুমিনিয়াম আইটেমসমূহের গ্রুপ ও শ্রেণিবিভাগ
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          ৬টি মূল ক্যাটাগরি
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {categories.map((c) => (
          <div key={c.id} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1 hover:border-amber-500/40 transition-all">
            <h4 className="text-sm font-bold text-white">{c.name}</h4>
            <p className="text-xs text-emerald-400 font-mono">{c.count}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SetupBrandsView() {
  const brands = [
    { name: "Nasir Glass Industries Ltd", origin: "বাংলাদেশ", type: "ফ্লোট ও টেম্পার্ড গ্লাস প্রস্তুতকারক" },
    { name: "PHP Float Glass Industries", origin: "বাংলাদেশ", type: "রিফ্লেক্টিভ ও ক্লিয়ার শিট গ্লাস" },
    { name: "BTA (Bangladesh Thai Aluminium)", origin: "বাংলাদেশ", type: "অ্যালুমিনিয়াম প্রোফাইল সেকশন" },
    { name: "KAI Aluminium Ltd", origin: "বাংলাদেশ", type: "হেভি ডিউটি কার্টেনওয়াল ও কমার্শিয়াল সেকশন" },
    { name: "Chung Hua Aluminium", origin: "বাংলাদেশ", type: "অ্যানোডাইজড ব্রোঞ্জ ও সিলভার সেকশন" },
    { name: "Dow Corning (DuPont)", origin: "USA / জার্মানি", type: "ওয়েদারপ্রুফ সিলিকন সিল্যান্ট" }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-4xl mx-auto space-y-6 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Award size={18} className="text-amber-400" />
            <span>ব্র্যান্ড ও মিল প্রস্তুতকারক তালিকা (Brands)</span>
          </h3>
          <p className="text-xs text-slate-400">
            অফিসিয়াল ডিলারশিপ ও কাঁচামাল সরবরাহকারী প্রস্তুতকারক ব্র্যান্ড
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {brands.map((b, i) => (
          <div key={i} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white">{b.name}</h4>
              <p className="text-xs text-slate-400">{b.type}</p>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-amber-300 font-bold border border-slate-700">
              {b.origin}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SetupDepartmentsView() {
  const departments = [
    { name: "শোরুম সেলস ও কাস্টমার রিলেশনস", head: "মোঃ শাহাদাত হোসেন (ম্যানেজার)" },
    { name: "ফ্যাক্টরি ফেব্রিকেশন ও গ্লাস কাটিং", head: "ওস্তাদ খলিলুর রহমান (হেড টেকনিশিয়ান)" },
    { name: "হিসাব বিভাগ ও পে-রোল (Accounts)", head: "মোহাম্মদ তারেক হাসান (অ্যাকাউন্ট্যান্ট)" },
    { name: "স্টোর ও ইনভেন্টরি ম্যানেজমেন্ট", head: "মোকাররম হোসেন (স্টোর অফিসার)" },
    { name: "অন-সাইট ইনস্টলেশন ও প্রজেক্ট ফিটিংস", head: "ইঞ্জিনিয়ার আরিফুল ইসলাম (সাইট সুপারভাইজার)" }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-3xl mx-auto space-y-6 shadow-xl">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Building2 size={18} className="text-amber-400" />
          <span>বিভাগীয় প্রশাসনিক কাঠামো (Departments)</span>
        </h3>
        <p className="text-xs text-slate-400">
          প্রতিষ্ঠানের অপারেশনাল ও কার্যনির্বাহী বিভাগসমূহ
        </p>
      </div>

      <div className="space-y-3">
        {departments.map((d, i) => (
          <div key={i} className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
            <span className="text-white font-bold text-sm">{d.name}</span>
            <span className="text-amber-300 font-medium">দায়িত্বপ্রাপ্ত: {d.head}</span>
          </div>
        ))}
      </div>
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
            <span>একাধিক পণ্য ব্যাচ রেট আপডেট (Multi Products)</span>
          </h3>
          <p className="text-xs text-slate-400">
            একসাথে সকল গ্লাস ও সেকশনের মডেল, সিরিয়াল, বিক্রয় মূল্য ও স্টক পরিমাণ হালনাগাদ করুন
          </p>
        </div>
        <button
          onClick={handleSaveAll}
          className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
        >
          {saved ? <Check size={14} /> : <RefreshCw size={14} />}
          <span>{saved ? "সংরক্ষিত হয়েছে!" : "সকল রেট সেভ করুন"}</span>
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
            <tr>
              <th className="p-3">কোড</th>
              <th className="p-3">পণ্যের নাম</th>
              <th className="p-3">মডেল নম্বর</th>
              <th className="p-3">সিরিয়াল নম্বর</th>
              <th className="p-3">ব্র্যান্ড ও ক্যাটাগরি</th>
              <th className="p-3 text-right">মজুদ স্টক</th>
              <th className="p-3 text-right">ক্রয় দর</th>
              <th className="p-3 text-right">বিক্রয় দর (৳/Unit)</th>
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
