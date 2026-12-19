import React, { useState, useEffect } from 'react';
import { 
  FilePlus, 
  FileText, 
  Users, 
  Calendar, 
  DollarSign, 
  BookOpen, 
  RotateCcw, 
  ClipboardList, 
  Building2, 
  Truck, 
  Scale, 
  Phone, 
  Megaphone, 
  PlusCircle, 
  Boxes, 
  FolderTree, 
  Ruler, 
  Briefcase, 
  UserPlus, 
  RefreshCw, 
  Clock, 
  Package, 
  Wrench,
  ChevronRight
} from 'lucide-react';
import { ActiveTab, ExpenseVoucher } from '../types';
import { formatBengaliDate, formatBengaliTime } from '../utils/bengaliDateTime';
import { EntityModalType } from './GenericEntityModal';

interface DevExpressTileDashboardProps {
  onNavigateTab: (tab: ActiveTab) => void;
  onOpenNewVoucher: () => void;
  onOpenEntityModal: (type: EntityModalType) => void;
  vouchers: ExpenseVoucher[];
  activeDatabaseName: string;
  totalExpenses: number;
}

export const DevExpressTileDashboard: React.FC<DevExpressTileDashboardProps> = ({
  onNavigateTab,
  onOpenNewVoucher,
  onOpenEntityModal,
  vouchers,
  activeDatabaseName,
  totalExpenses,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Live Bengali clock ticking every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex-1 bg-[#e8eef4] overflow-auto p-4 select-none font-sans flex flex-col xl:flex-row gap-4 min-h-0">
      {/* LEFT COLUMN: Admin Card, Large Action Tiles, Live Bengali Clock */}
      <div className="w-full xl:w-72 flex flex-col gap-3 shrink-0">
        {/* User Card */}
        <div className="bg-white/95 rounded-sm border border-slate-300 p-3.5 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-sm flex items-center justify-center font-bold text-lg shadow-xs">
              A
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 leading-tight">Admin Admin</h3>
              <p className="text-[11px] text-slate-500 font-medium">Balance: ৳ 0.00</p>
              <p className="text-[10px] text-amber-700 font-medium">Pending Ch: 0</p>
            </div>
          </div>
        </div>

        {/* Big Tile: View Inventory */}
        <button
          onClick={() => onOpenEntityModal('view_inventory')}
          className="group relative bg-gradient-to-br from-[#107c41]/10 via-white to-[#107c41]/20 hover:to-[#107c41]/30 border-2 border-[#107c41] rounded-sm p-4 text-left shadow-2xs hover:shadow-md transition-all cursor-pointer overflow-hidden flex items-center justify-between min-h-[90px]"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#107c41] block mb-0.5">
              Stock Center
            </span>
            <h4 className="text-base font-bold text-slate-900 group-hover:text-[#107c41] transition-colors">
              View Inventory
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Warehouses & Stocks</p>
          </div>
          <div className="w-14 h-14 rounded-full bg-[#107c41]/15 flex items-center justify-center text-[#107c41] group-hover:scale-110 transition-transform">
            <Boxes className="w-8 h-8" />
          </div>
        </button>

        {/* Big Tile: View Services */}
        <button
          onClick={() => onOpenEntityModal('view_services')}
          className="group relative bg-gradient-to-br from-blue-600/10 via-white to-blue-600/20 hover:to-blue-600/30 border-2 border-blue-600 rounded-sm p-4 text-left shadow-2xs hover:shadow-md transition-all cursor-pointer overflow-hidden flex items-center justify-between min-h-[90px]"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block mb-0.5">
              Maintenance
            </span>
            <h4 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
              View Services
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Technical & Repairs</p>
          </div>
          <div className="w-14 h-14 rounded-full bg-blue-600/15 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
            <Wrench className="w-8 h-8" />
          </div>
        </button>

        {/* Live Bengali Clock & Date (exact match to video!) */}
        <div className="bg-white/95 rounded-sm border border-slate-300 p-3.5 shadow-2xs flex flex-col justify-center">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-semibold mb-1">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Date Today</span>
          </div>
          <div className="text-xs font-semibold text-slate-800">
            {formatBengaliDate(currentDate)}
          </div>
          <div className="text-lg font-bold text-emerald-700 font-mono tracking-tight mt-0.5">
            {formatBengaliTime(currentDate)}
          </div>
        </div>

        {/* Quick DB Info */}
        <div className="bg-slate-200/80 rounded-sm p-2 text-[11px] text-slate-600 border border-slate-300">
          <span className="font-medium">Active Ledger:</span>{' '}
          <span className="font-semibold text-blue-800">{activeDatabaseName}</span>
          <div className="text-[10px] text-slate-500 mt-0.5">
            Total Active Expenses: <strong>৳ {totalExpenses.toLocaleString('en-US')}</strong> ({vouchers.length} vouchers)
          </div>
        </div>
      </div>

      {/* RIGHT/MAIN CANVAS: Metro Grouped Colorful Tiles */}
      <div className="flex-1 flex flex-wrap gap-5 items-start content-start overflow-x-auto pb-4">
        {/* GROUP 1: SALES */}
        <div className="flex flex-col gap-2 min-w-[210px]">
          <div className="flex items-center gap-1.5 border-b-2 border-teal-600 pb-1 text-teal-800 font-bold text-sm">
            <span>Sales</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {/* New Invoice */}
            <button
              onClick={() => {
                onNavigateTab('sales');
                setTimeout(() => window.dispatchEvent(new CustomEvent('trigger-new-sale')), 50);
              }}
              className="bg-[#00a884] hover:bg-[#008f70] text-white p-2.5 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer h-24 group"
            >
              <FilePlus className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold leading-tight">New Invoice</span>
            </button>

            {/* Invoice List */}
            <button
              onClick={() => {
                onNavigateTab('sales');
                setTimeout(() => window.dispatchEvent(new CustomEvent('open-sales-invoices')), 50);
              }}
              className="bg-[#008272] hover:bg-[#006e60] text-white p-2.5 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer h-24 group"
            >
              <FileText className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold leading-tight">Invoice List</span>
            </button>

            {/* Customer Details */}
            <button
              onClick={() => onOpenEntityModal('customer_details')}
              className="bg-[#0f766e] hover:bg-[#115e59] text-white p-2.5 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer h-24 group"
            >
              <Users className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold leading-tight">Customer Details</span>
            </button>

            {/* New Booking */}
            <button
              onClick={() => onOpenEntityModal('new_booking')}
              className="bg-[#115e59] hover:bg-[#134e4a] text-white p-2.5 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer h-24 group"
            >
              <Calendar className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold leading-tight">New Booking</span>
            </button>

            {/* Customer Payments */}
            <button
              onClick={() => onOpenEntityModal('customer_payments')}
              className="bg-[#047857] hover:bg-[#065f46] text-white p-2.5 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer h-24 group"
            >
              <DollarSign className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold leading-tight">Customer Payments</span>
            </button>

            {/* Booking List */}
            <button
              onClick={() => onOpenEntityModal('booking_list')}
              className="bg-[#065f46] hover:bg-[#064e3b] text-white p-2.5 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer h-24 group"
            >
              <BookOpen className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold leading-tight">Booking List</span>
            </button>
          </div>
        </div>

        {/* GROUP 2: CUSTOMER RETURN */}
        <div className="flex flex-col gap-2 min-w-[110px]">
          <div className="flex items-center gap-1.5 border-b-2 border-teal-500 pb-1 text-teal-700 font-bold text-sm">
            <span>Customer Return</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {/* New Product Return */}
            <button
              onClick={() => onOpenEntityModal('product_return')}
              className="bg-[#0284c7] hover:bg-[#0369a1] text-white p-2.5 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer h-24 group"
            >
              <RotateCcw className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold leading-tight">New Product Return</span>
            </button>

            {/* Product Return List */}
            <button
              onClick={() => onOpenEntityModal('product_return_list')}
              className="bg-[#0369a1] hover:bg-[#075985] text-white p-2.5 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer h-24 group"
            >
              <ClipboardList className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold leading-tight">Product Return List</span>
            </button>
          </div>
        </div>

        {/* GROUP 3: PURCHASE */}
        <div className="flex flex-col gap-2 min-w-[210px]">
          <div className="flex items-center gap-1.5 border-b-2 border-green-600 pb-1 text-green-800 font-bold text-sm">
            <span>Purchase</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {/* New Purchase Memo */}
            <button
              onClick={() => {
                onNavigateTab('purchases');
                setTimeout(() => window.dispatchEvent(new CustomEvent('trigger-new-purchase')), 50);
              }}
              className="bg-[#65a30d] hover:bg-[#4d7c0f] text-white p-2.5 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer h-24 group"
            >
              <FilePlus className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold leading-tight">New Purchase Memo</span>
            </button>

            {/* Memo List */}
            <button
              onClick={() => onNavigateTab('purchases')}
              className="bg-[#4d7c0f] hover:bg-[#3f6212] text-white p-2.5 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer h-24 group"
            >
              <FileText className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold leading-tight">Memo List</span>
            </button>

            {/* Dealer Details */}
            <button
              onClick={() => onOpenEntityModal('dealer_details')}
              className="bg-[#15803d] hover:bg-[#166534] text-white p-2.5 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer h-24 group"
            >
              <Building2 className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold leading-tight">Dealer Details</span>
            </button>

            {/* Dealer Payments */}
            <button
              onClick={() => onOpenEntityModal('dealer_payments')}
              className="bg-[#166534] hover:bg-[#14532d] text-white p-2.5 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer h-24 group"
            >
              <DollarSign className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold leading-tight">Dealer Payments</span>
            </button>

            {/* New Return To Dealer */}
            <button
              onClick={() => onOpenEntityModal('return_to_dealer')}
              className="col-span-2 bg-[#14532d] hover:bg-[#052e16] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex items-center justify-center text-center gap-2 cursor-pointer h-12 group"
            >
              <Truck className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-semibold">New Return To Dealer</span>
            </button>
          </div>
        </div>

        {/* GROUP 4: MISCELLANEOUS */}
        <div className="flex flex-col gap-2 min-w-[280px]">
          <div className="flex items-center gap-1.5 border-b-2 border-blue-600 pb-1 text-blue-900 font-bold text-sm">
            <span>Miscellaneous</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {/* Ledger Transfer */}
            <button
              onClick={() => onOpenEntityModal('ledger_transfer')}
              className="bg-[#be185d] hover:bg-[#9d174d] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <Scale className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-semibold leading-tight">Ledger Transfer</span>
            </button>

            {/* Ledger Details */}
            <button
              onClick={() => onNavigateTab('reports')}
              className="bg-[#9d174d] hover:bg-[#831843] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <BookOpen className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-semibold leading-tight">Ledger Details</span>
            </button>

            {/* Receipt Archive */}
            <button
              onClick={() => onNavigateTab('reports')}
              className="bg-[#64748b] hover:bg-[#475569] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <FileText className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-semibold leading-tight">Receipt Archive</span>
            </button>

            {/* Check SMS Balance */}
            <button
              onClick={() => onOpenEntityModal('sms_balance')}
              className="bg-[#d97706] hover:bg-[#b45309] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <Phone className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-semibold leading-tight">Check SMS Balance</span>
            </button>

            {/* Current Promotion */}
            <button
              onClick={() => onOpenEntityModal('current_promotion')}
              className="bg-[#ea580c] hover:bg-[#c2410c] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <Megaphone className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-semibold leading-tight">Current Promotion</span>
            </button>

            {/* Add Expense (direct launcher for Expense Voucher modal!) */}
            <button
              onClick={onOpenNewVoucher}
              className="bg-[#eab308] hover:bg-[#ca8a04] text-slate-950 p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group ring-2 ring-amber-500/50"
            >
              <PlusCircle className="w-5 h-5 group-hover:scale-110 transition-transform text-slate-900" />
              <span className="text-[10px] font-bold leading-tight">Add Expense</span>
            </button>

            {/* Expense Details (direct launcher for Voucher List!) */}
            <button
              onClick={() => onNavigateTab('vouchers')}
              className="bg-[#f59e0b] hover:bg-[#d97706] text-slate-950 p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <ClipboardList className="w-5 h-5 group-hover:scale-110 transition-transform text-slate-900" />
              <span className="text-[10px] font-bold leading-tight">Expense Details</span>
            </button>

            {/* Manage Expense Head (Chart of Accounts) */}
            <button
              onClick={() => onNavigateTab('chartOfAccounts')}
              className="bg-[#475569] hover:bg-[#334155] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <FolderTree className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-semibold leading-tight">Manage Expense Head</span>
            </button>

            {/* Store Transfers */}
            <button
              onClick={() => onOpenEntityModal('store_transfers')}
              className="bg-[#334155] hover:bg-[#1e293b] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <Boxes className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-semibold leading-tight">Store Transfers</span>
            </button>
          </div>
        </div>

        {/* GROUP 5: SETUP */}
        <div className="flex flex-col gap-2 min-w-[280px]">
          <div className="flex items-center gap-1.5 border-b-2 border-amber-600 pb-1 text-amber-900 font-bold text-sm">
            <span>Setup</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {/* New Products */}
            <button
              onClick={() => onOpenEntityModal('setup_products')}
              className="bg-[#f97316] hover:bg-[#ea580c] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <Package className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-semibold leading-tight">New Products</span>
            </button>

            {/* Categories */}
            <button
              onClick={() => onOpenEntityModal('setup_categories')}
              className="bg-[#ea580c] hover:bg-[#c2410c] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <FolderTree className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-semibold leading-tight">Categories</span>
            </button>

            {/* Units */}
            <button
              onClick={() => onOpenEntityModal('setup_units')}
              className="bg-[#c2410c] hover:bg-[#9a3412] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <Ruler className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-semibold leading-tight">Units</span>
            </button>

            {/* Departments */}
            <button
              onClick={() => onOpenEntityModal('setup_departments')}
              className="bg-[#9a3412] hover:bg-[#7c2d12] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <Briefcase className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-semibold leading-tight">Departments</span>
            </button>

            {/* New Dealer */}
            <button
              onClick={() => onOpenEntityModal('setup_dealer')}
              className="bg-[#fb923c] hover:bg-[#f97316] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <Building2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-semibold leading-tight">New Dealer</span>
            </button>

            {/* New Customer */}
            <button
              onClick={() => onOpenEntityModal('setup_customer')}
              className="bg-[#f97316] hover:bg-[#ea580c] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <UserPlus className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-semibold leading-tight">New Customer</span>
            </button>

            {/* Warehouses */}
            <button
              onClick={() => onOpenEntityModal('setup_warehouses')}
              className="bg-[#ea580c] hover:bg-[#c2410c] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <Building2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-semibold leading-tight">Warehouses</span>
            </button>

            {/* Sync Devices */}
            <button
              onClick={() => onOpenEntityModal('admin_task')}
              className="bg-[#c2410c] hover:bg-[#9a3412] text-white p-2 rounded-sm shadow-2xs hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-1 cursor-pointer h-20 group"
            >
              <RefreshCw className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-semibold leading-tight">Sync Devices</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
