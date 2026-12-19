import React from 'react';
import { 
  PlusCircle, 
  RefreshCw, 
  Printer, 
  FileSpreadsheet, 
  FileDown,
  HardDriveDownload, 
  Database, 
  BookOpen, 
  BarChart3, 
  Trash2, 
  Search,
  Filter,
  Layers,
  Sliders,
  FileCode2
} from 'lucide-react';
import { ActiveTab } from '../types';

interface RibbonBarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onNewVoucher: () => void;
  onRefresh: () => void;
  onPrintSelected?: () => void;
  onExportCsv: () => void;
  onExportPdf?: () => void;
  onOpenBackupModal: () => void;
  onOpenDbManager: () => void;
  onOpenProgramSettings?: () => void;
  onOpenModelEditor?: () => void;
  hasSelectedRow: boolean;
  hasVouchers?: boolean;
  selectedCount?: number;
  onDeleteSelected?: () => void;
}

export const RibbonBar: React.FC<RibbonBarProps> = ({
  activeTab,
  setActiveTab,
  onNewVoucher,
  onRefresh,
  onPrintSelected,
  onExportCsv,
  onExportPdf,
  onOpenBackupModal,
  onOpenDbManager,
  onOpenProgramSettings,
  onOpenModelEditor,
  hasSelectedRow,
  hasVouchers = false,
  selectedCount = 0,
  onDeleteSelected,
}) => {
  return (
    <div className="bg-slate-100 border-b border-slate-300 shadow-xs select-none">
      {/* Ribbon Tabs Header */}
      <div className="flex items-center gap-0 border-b border-[#e2e8f0] bg-[#f0f4f8] text-[13px] px-0 pt-0 font-sans">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center px-6 py-1.5 border-x border-[#e2e8f0] transition-colors ${
            activeTab === 'dashboard'
              ? 'bg-white border-t-2 border-t-[#d97706] text-[#783f04]'
              : 'border-t-2 border-t-transparent text-[#475569] hover:bg-[#e2e8f0]/50'
          }`}
        >
          <span className="font-medium">Dashboard</span>
          <span className="text-[12px]">(ড্যাশবোর্ড)</span>
        </button>

        <button
          onClick={() => setActiveTab('sales')}
          className={`flex flex-col items-center justify-center px-6 py-1.5 border-r border-[#e2e8f0] transition-colors ${
            activeTab === 'sales'
              ? 'bg-white border-t-2 border-t-[#d97706] text-[#783f04]'
              : 'border-t-2 border-t-transparent text-[#475569] hover:bg-[#e2e8f0]/50'
          }`}
        >
          <span className="font-medium">Sales</span>
          <span className="text-[12px]">(বিক্রয়)</span>
        </button>

        <button
          onClick={() => setActiveTab('purchases')}
          className={`flex flex-col items-center justify-center px-6 py-1.5 border-r border-[#e2e8f0] transition-colors ${
            activeTab === 'purchases'
              ? 'bg-white border-t-2 border-t-[#d97706] text-[#783f04]'
              : 'border-t-2 border-t-transparent text-[#475569] hover:bg-[#e2e8f0]/50'
          }`}
        >
          <span className="font-medium">Purchase</span>
          <span className="text-[12px]">(ক্রয়)</span>
        </button>

        <button
          onClick={() => setActiveTab('vouchers')}
          className={`flex flex-col items-center justify-center px-6 py-1.5 border-r border-[#e2e8f0] transition-colors ${
            activeTab === 'vouchers'
              ? 'bg-white border-t-2 border-t-[#d97706] text-[#783f04]'
              : 'border-t-2 border-t-transparent text-[#475569] hover:bg-[#e2e8f0]/50'
          }`}
        >
          <span className="font-medium">Expense</span>
          <span className="text-[12px]">(খরচ)</span>
        </button>

        <button
          onClick={() => setActiveTab('chartOfAccounts')}
          className={`flex flex-col items-center justify-center px-6 py-1.5 border-r border-[#e2e8f0] transition-colors ${
            activeTab === 'chartOfAccounts'
              ? 'bg-white border-t-2 border-t-[#d97706] text-[#783f04]'
              : 'border-t-2 border-t-transparent text-[#475569] hover:bg-[#e2e8f0]/50'
          }`}
        >
          <span className="font-medium">Chart of Accounts</span>
          <span className="text-[12px]">(৩৩টি খাত)</span>
        </button>

        <button
          onClick={() => setActiveTab('sqlBackup')}
          className={`flex flex-col items-center justify-center px-6 py-1.5 border-r border-[#e2e8f0] transition-colors ${
            activeTab === 'sqlBackup'
              ? 'bg-white border-t-2 border-t-[#d97706] text-[#783f04]'
              : 'border-t-2 border-t-transparent text-[#475569] hover:bg-[#e2e8f0]/50'
          }`}
        >
          <span className="font-medium">PowerShell SQL</span>
          <span className="text-[12px]">Backup & DB</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`flex flex-col items-center justify-center px-6 py-1.5 transition-colors ${
            activeTab === 'reports'
              ? 'bg-white border-t-2 border-t-[#d97706] text-[#783f04]'
              : 'border-t-2 border-t-transparent text-[#475569] hover:bg-[#e2e8f0]/50'
          }`}
        >
          <span className="font-medium">Financial Reports &</span>
          <span className="text-[12px]">Analytics</span>
        </button>
      </div>

      {/* Ribbon Action Toolbar */}
      <div className="flex items-stretch gap-2 p-1.5 overflow-x-auto text-xs bg-gradient-to-b from-slate-50 to-slate-100 min-h-[72px]">
        {/* Actions Group: Primary Action */}
        <div className="flex items-center gap-1 border-r border-slate-300 pr-2">
          {activeTab === 'vouchers' && (
            <button
              onClick={onNewVoucher}
              className="flex flex-col items-center justify-center px-3 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 rounded shadow-2xs hover:shadow transition-all group"
              title="Create New Expense Voucher (Ctrl+N)"
            >
              <PlusCircle className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform mb-0.5" />
              <span className="font-semibold text-[11px]">New Voucher</span>
              <span className="text-[9px] text-emerald-600/80">নতুন ভাউচার</span>
            </button>
          )}

          {activeTab === 'sales' && (
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('trigger-new-sale'))}
              className="flex flex-col items-center justify-center px-3 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 rounded shadow-2xs hover:shadow transition-all group"
              title="Create New Sales Invoice"
            >
              <PlusCircle className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform mb-0.5" />
              <span className="font-semibold text-[11px]">New Invoice</span>
              <span className="text-[9px] text-emerald-600/80">নতুন সেলস</span>
            </button>
          )}

          {activeTab === 'purchases' && (
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('trigger-new-purchase'))}
              className="flex flex-col items-center justify-center px-3 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 rounded shadow-2xs hover:shadow transition-all group"
              title="Create New Purchase Order"
            >
              <PlusCircle className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform mb-0.5" />
              <span className="font-semibold text-[11px]">New PO</span>
              <span className="text-[9px] text-emerald-600/80">নতুন ক্রয়</span>
            </button>
          )}

          {(activeTab === 'dashboard' || activeTab === 'reports' || activeTab === 'chartOfAccounts' || activeTab === 'sqlBackup') && (
            <button
              onClick={onRefresh}
              className="flex flex-col items-center justify-center px-3 py-1 bg-slate-50 hover:bg-slate-200 border border-slate-300 text-slate-800 rounded shadow-2xs hover:shadow transition-all group"
              title="Refresh Dashboard Data"
            >
              <RefreshCw className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform mb-0.5" />
              <span className="font-semibold text-[11px]">Refresh</span>
              <span className="text-[9px] text-slate-500">রিফ্রেশ</span>
            </button>
          )}

          {activeTab === 'vouchers' && (
            <button
              onClick={onRefresh}
              className="flex flex-col items-center justify-center px-2.5 py-1 hover:bg-slate-200 border border-transparent hover:border-slate-300 text-slate-700 rounded transition-all"
              title="Refresh Data (F5)"
            >
              <RefreshCw className="w-4 h-4 text-blue-600 mb-0.5" />
              <span className="text-[11px] font-medium">Refresh</span>
              <span className="text-[9px] text-slate-500">রিফ্রেশ</span>
            </button>
          )}

          {onDeleteSelected && activeTab === 'vouchers' && (
            <button
              onClick={onDeleteSelected}
              disabled={!hasSelectedRow}
              className={`flex flex-col items-center justify-center px-2.5 py-1 rounded transition-all border ${
                hasSelectedRow
                  ? 'hover:bg-rose-50 border-rose-300 text-rose-700 shadow-2xs cursor-pointer'
                  : 'opacity-40 cursor-not-allowed border-transparent text-slate-400'
              }`}
              title={selectedCount > 1 ? `Delete ${selectedCount} Selected Vouchers` : "Delete Selected Voucher"}
            >
              <Trash2 className="w-4 h-4 mb-0.5 text-rose-500" />
              <span className="text-[11px] font-medium">
                {selectedCount > 1 ? `Delete (${selectedCount})` : 'Delete'}
              </span>
              <span className="text-[9px] text-slate-500">মুছে ফেলুন</span>
            </button>
          )}
        </div>

        {/* Actions Group: Print & Export (Only for Vouchers/Reports) */}
        {(activeTab === 'vouchers' || activeTab === 'reports') && (
          <div className="flex items-center gap-1 border-r border-slate-300 pr-2">
            <button
              id="ribbon-print-voucher-btn"
              onClick={onPrintSelected}
              disabled={!hasSelectedRow && !hasVouchers && activeTab === 'vouchers'}
              className={`flex flex-col items-center justify-center px-3 py-1 rounded transition-all border ${
                (hasSelectedRow || hasVouchers || activeTab === 'reports')
                  ? 'hover:bg-blue-50 border-blue-300 text-blue-800 shadow-2xs cursor-pointer'
                  : 'opacity-40 cursor-not-allowed border-transparent text-slate-400'
              }`}
              title={
                selectedCount > 1
                  ? `Print ${selectedCount} Selected Vouchers (Ctrl+P)`
                  : hasSelectedRow
                  ? 'Print Selected Voucher (Ctrl+P)'
                  : 'Print Most Recent Voucher (Ctrl+P)'
              }
            >
              <Printer className="w-5 h-5 text-blue-600 mb-0.5" />
              <span className="font-semibold text-[11px]">
                {selectedCount > 1 ? `Print (${selectedCount})` : 'Print'}
              </span>
              <span className="text-[9px] text-slate-500">প্রিন্ট কপি</span>
            </button>

            {onExportPdf && (
              <button
                id="ribbon-export-pdf-btn"
                onClick={onExportPdf}
                className="flex flex-col items-center justify-center px-2.5 py-1 hover:bg-rose-50 border border-transparent hover:border-rose-200 text-slate-700 hover:text-rose-800 rounded transition-all cursor-pointer group"
                title="Export as PDF"
              >
                <FileDown className="w-4 h-4 text-rose-600 group-hover:scale-110 transition-transform mb-0.5" />
                <span className="text-[11px] font-semibold text-rose-800">Export PDF</span>
                <span className="text-[9px] text-slate-500">পিডিএফ কপি</span>
              </button>
            )}

            <button
              id="ribbon-export-csv-btn"
              onClick={onExportCsv}
              className="flex flex-col items-center justify-center px-2.5 py-1 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 text-slate-700 hover:text-emerald-800 rounded transition-all cursor-pointer group"
              title="Export to Excel"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform mb-0.5" />
              <span className="text-[11px] font-medium">Export CSV</span>
              <span className="text-[9px] text-slate-500">এক্সেল এক্সপোর্ট</span>
            </button>
          </div>
        )}

        {/* Actions Group: SQL Server & PowerShell Backup */}
        <div className="flex items-center gap-1 border-r border-slate-300 pr-2">
          <button
            onClick={onOpenBackupModal}
            className="flex flex-col items-center justify-center px-3 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 rounded shadow-2xs hover:shadow transition-all group"
            title="Run PowerShell SQL Server Backup Script"
          >
            <HardDriveDownload className="w-5 h-5 text-amber-700 group-hover:scale-110 transition-transform mb-0.5" />
            <span className="font-semibold text-[11px]">SQL Backup</span>
            <span className="text-[9px] text-amber-700/80">অটো ব্যাকআপ</span>
          </button>

          <button
            onClick={onOpenDbManager}
            className="flex flex-col items-center justify-center px-2.5 py-1 hover:bg-slate-200 border border-transparent hover:border-slate-300 text-slate-700 rounded transition-all"
            title="Switch Database / Connection Strings from App.config"
          >
            <Database className="w-4 h-4 text-indigo-600 mb-0.5" />
            <span className="text-[11px] font-medium">Switch DB</span>
            <span className="text-[9px] text-slate-500">ডাটাবেস পরিবর্তন</span>
          </button>

          {onOpenProgramSettings && (
            <button
              onClick={onOpenProgramSettings}
              className="flex flex-col items-center justify-center px-2.5 py-1 hover:bg-amber-100/70 border border-transparent hover:border-amber-300 text-slate-700 rounded transition-all"
              title="Open Program Settings (FMS / SMS / Report / DB)"
            >
              <Sliders className="w-4 h-4 text-amber-600 mb-0.5" />
              <span className="text-[11px] font-medium">Settings</span>
              <span className="text-[9px] text-slate-500">প্রোগ্রাম সেটিংস</span>
            </button>
          )}

          {onOpenModelEditor && (
            <button
              onClick={onOpenModelEditor}
              className="flex flex-col items-center justify-center px-2.5 py-1 hover:bg-blue-100/70 border border-transparent hover:border-blue-300 text-slate-700 rounded transition-all"
              title="DevExpress XAF Model Editor (Ctrl+Shift+F1)"
            >
              <FileCode2 className="w-4 h-4 text-blue-600 mb-0.5" />
              <span className="text-[11px] font-medium">Model</span>
              <span className="text-[9px] text-slate-500">মডেল এডিটর</span>
            </button>
          )}
        </div>

        {/* Actions Group: Navigation Quick Shortcuts */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('chartOfAccounts')}
            className={`flex flex-col items-center justify-center px-2.5 py-1 rounded transition-all ${
              activeTab === 'chartOfAccounts' ? 'bg-blue-100 border border-blue-300 text-blue-900 font-semibold' : 'hover:bg-slate-200 text-slate-700'
            }`}
          >
            <BookOpen className="w-4 h-4 text-purple-600 mb-0.5" />
            <span className="text-[11px]">33 Heads</span>
            <span className="text-[9px] text-slate-500">৩৩টি খাত</span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`flex flex-col items-center justify-center px-2.5 py-1 rounded transition-all ${
              activeTab === 'reports' ? 'bg-blue-100 border border-blue-300 text-blue-900 font-semibold' : 'hover:bg-slate-200 text-slate-700'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-cyan-700 mb-0.5" />
            <span className="text-[11px]">Reports</span>
            <span className="text-[9px] text-slate-500">রিপোর্ট</span>
          </button>
        </div>
      </div>
    </div>
  );
};
