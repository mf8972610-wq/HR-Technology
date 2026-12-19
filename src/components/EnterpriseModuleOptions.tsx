import React, { useState } from "react";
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
  Building
} from "lucide-react";
import { cn } from "../lib/utils";
import { CompanyProfile } from "../types";

export type SalesOptionKey =
  | "newInvoice"
  | "invoiceList"
  | "customerDetails"
  | "newBooking"
  | "customerPayments"
  | "bookingList";

export type ReturnOptionKey =
  | "newProductReturn"
  | "productReturnList"
  | "customerReturn"
  | "companyReturn";

export type PurchaseOptionKey =
  | "newPurchaseMemo"
  | "memoList"
  | "dealerDetails"
  | "dealerPayments"
  | "newReturnToDealer";

export type MiscOptionKey =
  | "ledgerTransfer"
  | "ledgerDetails"
  | "receiptArchive"
  | "receiveTransfer"
  | "checkSmsBalance"
  | "currentPromotion"
  | "addExpense"
  | "expenseDetails"
  | "manageExpenseHead"
  | "storeTransfers";

export type SetupOptionKey =
  | "newProducts"
  | "categories"
  | "brands"
  | "department"
  | "newCustomer"
  | "newDealer"
  | "subDepartment"
  | "multiProducts"
  | "warehouses"
  | "syncInvoices"
  | "syncMemo";

export interface OptionDef<T extends string> {
  key: T;
  title: string;
  bengaliTitle: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  description: string;
}

// 1. Sales Options (6 options from user screenshot)
export const SALES_OPTIONS: OptionDef<SalesOptionKey>[] = [
  {
    key: "newInvoice",
    title: "New Invoice",
    bengaliTitle: "নতুন ইনভয়েস তৈরি",
    icon: FileText,
    description: "পিওএস সেলস কাউন্টার ও ক্যাশ/বাকি মেমো তৈরি করুন"
  },
  {
    key: "invoiceList",
    title: "Invoice List",
    bengaliTitle: "বিক্রয় ইনভয়েস তালিকা",
    icon: FileSpreadsheet,
    description: "সকল গ্রাহক চালান, তারিখ ও পেমেন্ট স্ট্যাটাস খাতা"
  },
  {
    key: "customerDetails",
    title: "Customer Details",
    bengaliTitle: "কাস্টমার বিবরণ ও খাতা",
    icon: Users,
    description: "কাস্টমার ডিরেক্টরি, মোট বিল ও বকেয়া পাওনা হিসাব"
  },
  {
    key: "newBooking",
    title: "New Booking",
    bengaliTitle: "নতুন কাজের বুকিং",
    icon: Calendar,
    description: "প্রজেক্টের গ্লাস ও অ্যালুমিনিয়াম উইন্ডো অগ্রিম বুকিং"
  },
  {
    key: "customerPayments",
    title: "Customer Payments",
    bengaliTitle: "কাস্টমার পেমেন্ট জমা",
    icon: CreditCard,
    description: "গ্রাহকদের থেকে নগদ/ব্যাংক/বিকাশ পেমেন্ট রসিদ তৈরি"
  },
  {
    key: "bookingList",
    title: "Booking List",
    bengaliTitle: "বুকিং তালিকা ও ডেলিভারি",
    icon: CheckSquare,
    description: "চলমান প্রজেক্ট অর্ডার, ফেব্রিকেশন স্ট্যাটাস ও বাকি টাকা"
  }
];

// 2. Return Options (4 options: New Product Return, Product Return List, Customer Return, Company Return)
export const RETURN_OPTIONS: OptionDef<ReturnOptionKey>[] = [
  {
    key: "newProductReturn",
    title: "New Product Return",
    bengaliTitle: "নতুন মালামাল ফেরত",
    icon: FolderPlus,
    description: "ক্ষতিগ্রস্ত বা পরিমাপে অমিল মালামাল ফেরত ও দ্রুত ক্রেডিট নোট"
  },
  {
    key: "productReturnList",
    title: "Product Return List",
    bengaliTitle: "ফেরত পণ্যের তালিকা",
    icon: History,
    description: "গ্রাহক ও কোম্পানি সাপ্লায়ারদের সকল রিটার্ন ভাউচারের হিস্ট্রি"
  },
  {
    key: "customerReturn",
    title: "Customer Return",
    bengaliTitle: "কাস্টমার ফেরত",
    icon: Users,
    description: "গ্রাহকের বিক্রয়কৃত মালামাল ফেরত, রিফান্ড ও বাকি সমন্বয়"
  },
  {
    key: "companyReturn",
    title: "Company Return",
    bengaliTitle: "কোম্পানি ফেরত",
    icon: Building2,
    description: "গ্লাস মিল ও সাপ্লায়ার কোম্পানিতে ডিফেক্টিভ মাল ফেরত ও দেনা হ্রাস"
  }
];

// 3. Purchase Options (5 options from user screenshot)
export const PURCHASE_OPTIONS: OptionDef<PurchaseOptionKey>[] = [
  {
    key: "newPurchaseMemo",
    title: "New Purchase Memo",
    bengaliTitle: "নতুন ক্রয় মেমো",
    icon: ShoppingCart,
    description: "মিল ও আমদানিকারক থেকে গ্লাস ও সেকশন ক্রয় চালান এন্ট্রি"
  },
  {
    key: "memoList",
    title: "Memo List",
    bengaliTitle: "ক্রয় মেমো তালিকা",
    icon: FileText,
    description: "সকল কাঁচামাল ক্রয় মেমো, পরিমাণ ও দর তালিকা"
  },
  {
    key: "dealerDetails",
    title: "Dealer Details",
    bengaliTitle: "ডিলার ও মিল প্রোফাইল",
    icon: Factory,
    description: "সাপ্লায়ার ও ডিলার পরিচিতি, ফোন ও লেনদেন সামারি"
  },
  {
    key: "dealerPayments",
    title: "Dealer Payments",
    bengaliTitle: "ডিলার দেনা পরিশোধ",
    icon: Coins,
    description: "মিল ও ডিলারদের পাওনা পরিশোধ ভাউচার তৈরি"
  },
  {
    key: "newReturnToDealer",
    title: "New Return To Dealer",
    bengaliTitle: "ডিলারে মালামাল ফেরত",
    icon: ArrowUpRight,
    description: "ত্রুটিপূর্ণ অ্যালুমিনিয়াম বা গ্লাস ডিলারে ফেরত পাঠানো"
  }
];

// 4. Miscellaneous Options (10 options from user screenshot)
export const MISC_OPTIONS: OptionDef<MiscOptionKey>[] = [
  {
    key: "ledgerTransfer",
    title: "Ledger Transfer",
    bengaliTitle: "লেজার ফান্ড ট্রান্সফার",
    icon: ArrowLeftRight,
    description: "ক্যাশ কাউন্টার থেকে ব্যাংক বা পেটি ক্যাশে তহবিল স্থানান্তর"
  },
  {
    key: "ledgerDetails",
    title: "Ledger Details",
    bengaliTitle: "লেজার খতিয়ান বিবরণ",
    icon: BookOpen,
    description: "সাধারণ খতিয়ান, ডেবিট-ক্রেডিট হিসাব ও চূড়ান্ত ব্যালেন্স"
  },
  {
    key: "receiptArchive",
    title: "Receipt Archive",
    bengaliTitle: "মানি রসিদ আর্কাইভ",
    icon: Archive,
    description: "সকল পেমেন্ট ও বিক্রয় মানি রসিদের ডিজিটাল কপি"
  },
  {
    key: "receiveTransfer",
    title: "Receive Transfer",
    bengaliTitle: "তহবিল গ্রহণ রেজিস্টার",
    icon: ArrowDownLeft,
    description: "সাইট বা শাখা কাউন্টার থেকে গৃহীত টাকার রেজিস্টার"
  },
  {
    key: "checkSmsBalance",
    title: "Check SMS Balance",
    bengaliTitle: "এসএমএস ব্যালেন্স চেক",
    icon: MessageSquare,
    description: "কাস্টমার নোটিফিকেশন গেটওয়ে ব্যালেন্স ও হিস্ট্রি"
  },
  {
    key: "currentPromotion",
    title: "Current Promotion",
    bengaliTitle: "চলমান প্রমোশন ও অফার",
    icon: TrendingUp,
    description: "সিজনাল ছাড়, ক্যাম্পেইন ভাউচার ও স্পেশাল অফার"
  },
  {
    key: "addExpense",
    title: "Add Expense",
    bengaliTitle: "দৈনিক খরচ এন্ট্রি",
    icon: Plus,
    description: "ফ্যাক্টরি ও অফিস পরিচালন খরচ দ্রুত যুক্ত করুন"
  },
  {
    key: "expenseDetails",
    title: "Expense Details",
    bengaliTitle: "খরচের বিস্তারিত বিবরণ",
    icon: PieChart,
    description: "খাতভিত্তিক ব্যয় চার্ট, তারিখ ও ভাউচার সামারি"
  },
  {
    key: "manageExpenseHead",
    title: "Manage Expense Head",
    bengaliTitle: "ব্যয় খাত ব্যবস্থাপনা",
    icon: Layers,
    description: "ভাড়া, বিদ্যুৎ, পরিবহন, ব্লেড ইত্যাদি খরচের খাত"
  },
  {
    key: "storeTransfers",
    title: "Store Transfers",
    bengaliTitle: "স্টোর মালামাল স্থানান্তর",
    icon: Truck,
    description: "মূল ফ্যাক্টরি থেকে শোরুমে গ্লাস ও সেকশন ডেলিভারি"
  }
];

// 5. Setup Options (11 options from user screenshot)
export const SETUP_OPTIONS: OptionDef<SetupOptionKey>[] = [
  {
    key: "newProducts",
    title: "New Products",
    bengaliTitle: "নতুন পণ্য এন্ট্রি",
    icon: Box,
    description: "নতুন মডেলের গ্লাস, সেকশন ও হার্ডওয়্যার আইটেম যোগ করুন"
  },
  {
    key: "categories",
    title: "Categories",
    bengaliTitle: "পণ্য ক্যাটাগরি",
    icon: Grid,
    description: "ক্লিয়ার, রিফ্লেক্টিভ, ফ্রস্টেড, থাই অ্যালুমিনিয়াম ক্যাটাগরি"
  },
  {
    key: "brands",
    title: "Brands",
    bengaliTitle: "ব্র্যান্ড ও প্রস্তুতকারক",
    icon: Award,
    description: "থাই, নাসির, পিএইচপি, বিটিএ, চুং হুয়া ইত্যাদি ব্র্যান্ড"
  },
  {
    key: "department",
    title: "Department",
    bengaliTitle: "বিভাগ ও শাখা",
    icon: Building2,
    description: "কাটিং, ফেব্রিকেশন, ইনস্টলেশন ও অ্যাকাউন্টস বিভাগ"
  },
  {
    key: "newCustomer",
    title: "New Customer",
    bengaliTitle: "নতুন কাস্টমার নিবন্ধন",
    icon: UserPlus,
    description: "নতুন ক্লায়েন্ট, ডেভেলপার ও ফেব্রিকেটর রেজিস্টার করুন"
  },
  {
    key: "newDealer",
    title: "New Dealer",
    bengaliTitle: "নতুন ডিলার এন্ট্রি",
    icon: Briefcase,
    description: "নতুন কাঁচামাল সরবরাহকারী মিল বা আমদানিকারক যোগ করুন"
  },
  {
    key: "subDepartment",
    title: "Sub Department",
    bengaliTitle: "উপ-বিভাগ",
    icon: GitBranch,
    description: "স্লাইডিং ইউনিট, কার্টেন ওয়াল টিম, ডাবল গ্লেজিং উইং"
  },
  {
    key: "multiProducts",
    title: "Multi Products",
    bengaliTitle: "একসাথে একাধিক পণ্য",
    icon: Boxes,
    description: "বাল্ক প্রোডাক্ট ইমপোর্ট ও একসাথে দর হালনাগাদ"
  },
  {
    key: "warehouses",
    title: "Warehouses",
    bengaliTitle: "গুদাম ও ওয়্যারহাউস",
    icon: Warehouse,
    description: "মূল ফ্যাক্টরি ইয়ার্ড, শোরুম গোডাউন ও সাইট ডিপো"
  },
  {
    key: "syncInvoices",
    title: "Sync Invoices",
    bengaliTitle: "ইনভয়েস ডাটা সিঙ্ক",
    icon: RefreshCw,
    description: "অফলাইন সেলস মেমো ক্লাউড ডাটাবেজে আপডেট করুন"
  },
  {
    key: "syncMemo",
    title: "Sync Memo",
    bengaliTitle: "ক্রয় মেমো সিঙ্ক",
    icon: Database,
    description: "লোকাল ক্রয় চালান ও স্টক ডাটা সিঙ্ক ও ব্যাকআপ"
  }
];

interface ModuleOptionsGridProps<T extends string> {
  title: string;
  themeColor: "teal" | "darkTeal" | "green" | "slate" | "amber";
  options: OptionDef<T>[];
  activeKey: T | null;
  onSelectOption: (key: T) => void;
}

export function ModuleOptionsGrid<T extends string>({
  title,
  themeColor,
  options,
  activeKey,
  onSelectOption
}: ModuleOptionsGridProps<T>) {
  const colorStyles = {
    teal: {
      cardBg: "bg-teal-900/60 hover:bg-teal-800/80 border-teal-600/40 hover:border-teal-400",
      activeBg: "bg-teal-700 text-white ring-2 ring-teal-400 shadow-lg shadow-teal-950/60",
      iconColor: "text-teal-300",
      activeIconColor: "text-white",
      activeTitleColor: "text-white",
      activeSubtitleColor: "text-white/85",
      activeIconBoxBg: "bg-white/20"
    },
    darkTeal: {
      cardBg: "bg-teal-950/80 hover:bg-teal-900/80 border-teal-700/50 hover:border-teal-400",
      activeBg: "bg-teal-800 text-white ring-2 ring-teal-300 shadow-lg shadow-teal-950/60",
      iconColor: "text-teal-300",
      activeIconColor: "text-white",
      activeTitleColor: "text-white",
      activeSubtitleColor: "text-white/85",
      activeIconBoxBg: "bg-white/20"
    },
    green: {
      cardBg: "bg-emerald-950/70 hover:bg-emerald-900/80 border-emerald-600/40 hover:border-emerald-400",
      activeBg: "bg-emerald-700 text-white ring-2 ring-emerald-400 shadow-lg shadow-emerald-950/60",
      iconColor: "text-emerald-300",
      activeIconColor: "text-white",
      activeTitleColor: "text-white",
      activeSubtitleColor: "text-white/85",
      activeIconBoxBg: "bg-white/20"
    },
    slate: {
      cardBg: "bg-slate-800/80 hover:bg-slate-700/90 border-slate-600/40 hover:border-slate-400",
      activeBg: "bg-slate-700 text-white ring-2 ring-slate-300 shadow-lg shadow-slate-950/60",
      iconColor: "text-slate-300",
      activeIconColor: "text-amber-300",
      activeTitleColor: "text-white",
      activeSubtitleColor: "text-slate-200",
      activeIconBoxBg: "bg-white/15"
    },
    amber: {
      cardBg: "bg-amber-950/50 hover:bg-amber-900/70 border-amber-600/40 hover:border-amber-400",
      activeBg: "bg-amber-500 text-slate-950 ring-2 ring-amber-300 shadow-lg shadow-amber-950/60",
      iconColor: "text-amber-300",
      activeIconColor: "text-slate-950",
      activeTitleColor: "text-slate-950",
      activeSubtitleColor: "text-slate-900/85",
      activeIconBoxBg: "bg-slate-950/15"
    }
  }[themeColor];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-200">
          {title} মেনু ও অপশন তালিকা ({options.length}টি অপশন)
        </h3>
        <span className="text-[11px] text-slate-400 font-mono">
          যেকোনো অপশনে ক্লিক করে সরাসরি এন্ট্রি ও পরিচালনা করুন
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {options.map((opt) => {
          const isActive = activeKey === opt.key;
          const Icon = opt.icon;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => onSelectOption(opt.key)}
              className={cn(
                "p-3 rounded-2xl border transition-all text-left flex flex-col justify-between group cursor-pointer relative overflow-hidden min-h-[110px]",
                isActive
                  ? colorStyles.activeBg
                  : `${colorStyles.cardBg} text-slate-200`
              )}
            >
              <div className="flex items-center justify-between w-full">
                <div
                  className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105",
                    isActive ? colorStyles.activeIconBoxBg : "bg-black/30"
                  )}
                >
                  <Icon
                    size={20}
                    className={isActive ? colorStyles.activeIconColor : colorStyles.iconColor}
                  />
                </div>
              </div>

              <div className="mt-2.5">
                <h4
                  className={cn(
                    "text-xs font-bold leading-snug line-clamp-1",
                    isActive ? colorStyles.activeTitleColor : "text-white group-hover:text-amber-300"
                  )}
                >
                  {opt.title}
                </h4>
                <p
                  className={cn(
                    "text-[10px] mt-0.5 line-clamp-1 font-medium",
                    isActive ? colorStyles.activeSubtitleColor : "text-slate-400"
                  )}
                >
                  {opt.bengaliTitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
