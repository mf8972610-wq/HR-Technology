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
  | "receiptArchive"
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
  | "multiProducts"
  | "warehouses"
  | "syncInvoices";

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
    bengaliTitle: "Create Sales Memo",
    icon: FileText,
    description: "POS sales counter and cash/credit memo creation"
  },
  {
    key: "invoiceList",
    title: "Invoice List",
    bengaliTitle: "Sales Invoice Register",
    icon: FileSpreadsheet,
    description: "All customer invoices, dates, and payment status"
  },
  {
    key: "customerDetails",
    title: "Customer Details",
    bengaliTitle: "Accounts & Ledgers",
    icon: Users,
    description: "Customer directory, total billing, and due balances"
  },
  {
    key: "newBooking",
    title: "New Booking",
    bengaliTitle: "Order Pre-Booking",
    icon: Calendar,
    description: "Advance project orders and pre-bookings"
  },
  {
    key: "customerPayments",
    title: "Customer Payments",
    bengaliTitle: "Receive Payment",
    icon: CreditCard,
    description: "Create cash, bank, or mobile payment receipts"
  },
  {
    key: "bookingList",
    title: "Booking List",
    bengaliTitle: "Orders & Delivery",
    icon: CheckSquare,
    description: "Active orders, fulfillment status, and balance due"
  }
];

// 2. Return Options (4 options: New Product Return, Product Return List, Customer Return, Company Return)
export const RETURN_OPTIONS: OptionDef<ReturnOptionKey>[] = [
  {
    key: "newProductReturn",
    title: "New Product Return",
    bengaliTitle: "Quick Credit Note",
    icon: FolderPlus,
    description: "Return damaged or mismatched items and issue credit note"
  },
  {
    key: "productReturnList",
    title: "Product Return List",
    bengaliTitle: "Return History",
    icon: History,
    description: "History of all customer and supplier return vouchers"
  },
  {
    key: "customerReturn",
    title: "Customer Return",
    bengaliTitle: "Sales Return",
    icon: Users,
    description: "Process customer returns, refunds, and due adjustments"
  },
  {
    key: "companyReturn",
    title: "Company Return",
    bengaliTitle: "Supplier Return",
    icon: Building2,
    description: "Return defective items to suppliers and adjust payables"
  }
];

// 3. Purchase Options (5 options from user screenshot)
export const PURCHASE_OPTIONS: OptionDef<PurchaseOptionKey>[] = [
  {
    key: "newPurchaseMemo",
    title: "New Purchase Memo",
    bengaliTitle: "Add Purchase Entry",
    icon: ShoppingCart,
    description: "Record new stock purchase invoices from suppliers"
  },
  {
    key: "memoList",
    title: "Memo List",
    bengaliTitle: "Purchase Register",
    icon: FileText,
    description: "All purchase memos, quantities, and unit rates"
  },
  {
    key: "dealerDetails",
    title: "Dealer Details",
    bengaliTitle: "Supplier Profiles",
    icon: Factory,
    description: "Supplier directory, contact info, and transaction summary"
  },
  {
    key: "dealerPayments",
    title: "Dealer Payments",
    bengaliTitle: "Pay Suppliers",
    icon: Coins,
    description: "Create payment vouchers for suppliers and dealers"
  },
  {
    key: "newReturnToDealer",
    title: "New Return To Dealer",
    bengaliTitle: "Supplier Return",
    icon: ArrowUpRight,
    description: "Return defective items back to supplier or dealer"
  }
];

// 4. Miscellaneous Options (8 unique options)
export const MISC_OPTIONS: OptionDef<MiscOptionKey>[] = [
  {
    key: "ledgerTransfer",
    title: "Ledger Transfer",
    bengaliTitle: "Fund Transfer",
    icon: ArrowLeftRight,
    description: "Transfer funds between cash counter, bank, or petty cash"
  },
  {
    key: "receiptArchive",
    title: "Receipt Archive",
    bengaliTitle: "Digital Receipts",
    icon: Archive,
    description: "Digital archive of all payment and sales money receipts"
  },
  {
    key: "checkSmsBalance",
    title: "Check SMS Balance",
    bengaliTitle: "SMS Gateway",
    icon: MessageSquare,
    description: "Customer notification gateway balance and send history"
  },
  {
    key: "currentPromotion",
    title: "Current Promotion",
    bengaliTitle: "Offers & Discounts",
    icon: TrendingUp,
    description: "Seasonal discounts, campaign vouchers, and special offers"
  },
  {
    key: "addExpense",
    title: "Add Expense",
    bengaliTitle: "Daily Expense Entry",
    icon: Plus,
    description: "Quickly add office and operational expenses"
  },
  {
    key: "expenseDetails",
    title: "Expense Details",
    bengaliTitle: "Expense Breakdown",
    icon: PieChart,
    description: "Category-wise expense charts, dates, and voucher summary"
  },
  {
    key: "manageExpenseHead",
    title: "Manage Expense Head",
    bengaliTitle: "Expense Categories",
    icon: Layers,
    description: "Manage rent, utility, transport, and misc expense heads"
  },
  {
    key: "storeTransfers",
    title: "Store Transfers",
    bengaliTitle: "Stock Transfer",
    icon: Truck,
    description: "Transfer stock items between warehouses and showrooms"
  }
];

// 5. Setup Options (9 unique options)
export const SETUP_OPTIONS: OptionDef<SetupOptionKey>[] = [
  {
    key: "newProducts",
    title: "New Products",
    bengaliTitle: "Add Product",
    icon: Box,
    description: "Add new products, models, and serial items to catalog"
  },
  {
    key: "categories",
    title: "Categories",
    bengaliTitle: "Product Categories",
    icon: Grid,
    description: "Create and organize custom product categories"
  },
  {
    key: "brands",
    title: "Brands",
    bengaliTitle: "Brands & Makers",
    icon: Award,
    description: "Add and manage product brands and manufacturers"
  },
  {
    key: "department",
    title: "Department",
    bengaliTitle: "Departments & Units",
    icon: Building2,
    description: "Configure operational teams, departments, and sub-units"
  },
  {
    key: "newCustomer",
    title: "New Customer",
    bengaliTitle: "Register Customer",
    icon: UserPlus,
    description: "Register new clients, dealers, and buyers"
  },
  {
    key: "newDealer",
    title: "New Dealer",
    bengaliTitle: "Add Supplier",
    icon: Briefcase,
    description: "Add new material suppliers or wholesale dealers"
  },
  {
    key: "multiProducts",
    title: "Multi Products",
    bengaliTitle: "Bulk Entry",
    icon: Boxes,
    description: "Bulk product entry and quick price updates"
  },
  {
    key: "warehouses",
    title: "Warehouses",
    bengaliTitle: "Storage Locations",
    icon: Warehouse,
    description: "Manage factory yards, showrooms, and warehouses"
  },
  {
    key: "syncInvoices",
    title: "Cloud Sync & Backup",
    bengaliTitle: "Sync Memos & Data",
    icon: RefreshCw,
    description: "Sync offline sales invoices, purchase memos, and stock data"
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
          {title} Menu &amp; Options ({options.length} options)
        </h3>
        <span className="text-[11px] text-slate-400 font-mono">
          Click any option to open and manage directly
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
