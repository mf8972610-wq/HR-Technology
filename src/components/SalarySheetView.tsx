import React, { useState, useMemo, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Printer, 
  Download, 
  Plus, 
  Calendar, 
  DollarSign, 
  Users, 
  CheckCircle2, 
  AlertCircle, 
  CreditCard, 
  Search, 
  Eye, 
  Clock, 
  Building2,
  RefreshCw,
  Sparkles,
  SlidersHorizontal,
  ShieldCheck
} from 'lucide-react';
import { SalarySheetEntry, CompanyProfile, SalaryAdvance, Employee } from '../types';
import { formatTaka, toBengaliDigits } from '../utils/numberToWordsBangla';
import { triggerSalarySheetPrintPreview } from '../utils/salaryPrintPreview';

interface SalarySheetViewProps {
  salaryEntries: SalarySheetEntry[];
  companyProfile: CompanyProfile;
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  onUpdateEntry: (entry: SalarySheetEntry) => void;
  onOpenPrintSheet: () => void;
  onOpenPayslip: (entry: SalarySheetEntry) => void;
  onOpenNewAdvance: () => void;
  onOpenEmployeeManager: () => void;
  onDisburseSalaries: () => void;
  onRecalculateSheet: () => void;
}

export const SalarySheetView: React.FC<SalarySheetViewProps> = ({
  salaryEntries,
  companyProfile,
  selectedMonth,
  setSelectedMonth,
  onUpdateEntry,
  onOpenPrintSheet,
  onOpenPayslip,
  onOpenNewAdvance,
  onOpenEmployeeManager,
  onDisburseSalaries,
  onRecalculateSheet,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Unpaid'>('All');
  const [isEditingEntry, setIsEditingEntry] = useState<SalarySheetEntry | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [forceLandscape, setForceLandscape] = useState(true);

  // Programmatically inject CSS rule to force browser print engine into landscape orientation for wide salary sheets
  useEffect(() => {
    const styleElementId = 'salary-sheet-force-landscape-rule';
    let styleTag = document.getElementById(styleElementId) as HTMLStyleElement | null;

    if (forceLandscape) {
      if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = styleElementId;
        styleTag.setAttribute('data-injected-by', 'SalarySheetView');
        document.head.appendChild(styleTag);
      }
      styleTag.textContent = `
        @media print {
          @page {
            size: landscape !important;
            orientation: landscape !important;
            margin: 5mm 5mm 16mm 5mm !important;
          }
          html, body, #root, #root > div {
            orientation: landscape !important;
            background: #ffffff !important;
            color: #0f172a !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            overflow: visible !important;
          }
          /* Centered flexbox transformation for #printable-voucher in forced landscape mode */
          #printable-voucher {
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: flex-start !important;
            position: absolute !important;
            left: 0 !important;
            right: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            min-width: 100% !important;
            margin: 0 auto !important;
            padding: 4mm 6mm 16mm 6mm !important;
            box-sizing: border-box !important;
            overflow: visible !important;
            font-variant-numeric: tabular-nums !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #printable-voucher > * {
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
            align-self: center !important;
          }
          #printable-voucher table {
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 auto !important;
            align-self: center !important;
            table-layout: auto !important;
            box-sizing: border-box !important;
          }
          #printable-voucher th,
          #printable-voucher td {
            font-size: 8px !important;
            padding: 2.5px 3.5px !important;
            line-height: 1.2 !important;
          }
        }
      `;
    } else {
      if (styleTag && styleTag.parentNode) {
        styleTag.parentNode.removeChild(styleTag);
      }
    }

    return () => {
      const existingTag = document.getElementById(styleElementId);
      if (existingTag && existingTag.parentNode) {
        existingTag.parentNode.removeChild(existingTag);
      }
    };
  }, [forceLandscape]);

  // Export current salary sheet entries to CSV
  const handleExportCSV = () => {
    const entriesToExport = filteredEntries.length > 0 ? filteredEntries : salaryEntries;

    if (entriesToExport.length === 0) {
      return;
    }

    const headers = [
      'SL',
      'Employee Code',
      'Employee Name',
      'Designation',
      'Department',
      'Month',
      'Basic Salary (BDT)',
      'House Rent (BDT)',
      'Food Allowance (BDT)',
      'Conveyance (BDT)',
      'Total Allowance (BDT)',
      'Working Days In Month',
      'Duty Days',
      'Absent Days',
      'Absent Deduction (BDT)',
      'Overtime Hours',
      'Overtime Hourly Rate (BDT)',
      'Overtime Amount (BDT)',
      'Bonus (BDT)',
      'Gross Payable (BDT)',
      'Advance Deduction (BDT)',
      'Other Deductions (BDT)',
      'Total Deductions (BDT)',
      'Net Payable (BDT)',
      'Payment Status',
      'Payment Mode',
      'Disbursement Date',
      'Voucher No',
      'Remarks',
    ];

    const escapeCSV = (val: string | number | undefined | null) => {
      if (val === undefined || val === null) return '""';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return `"${str}"`;
    };

    const dataRows = entriesToExport.map((row, idx) => [
      idx + 1,
      row.empCode || '',
      row.employeeName || '',
      row.designation || '',
      row.department || '',
      row.month || selectedMonth,
      row.basicSalary ?? 0,
      row.houseRent ?? 0,
      row.foodAllowance ?? 0,
      row.conveyance ?? 0,
      row.totalAllowance ?? 0,
      row.workingDaysInMonth ?? 30,
      row.dutyDays ?? 0,
      row.absentDays ?? 0,
      row.absentDeduction ?? 0,
      row.overtimeHours ?? 0,
      row.overtimeHourlyRate ?? 0,
      row.overtimeAmount ?? 0,
      row.bonusAmount ?? 0,
      row.grossPayable ?? 0,
      row.advanceDeduction ?? 0,
      row.otherDeductions ?? 0,
      row.totalDeductions ?? 0,
      row.netPayable ?? 0,
      row.paymentStatus || 'Unpaid',
      row.paymentMode || 'Cash',
      row.paymentDate || '',
      row.voucherNo || '',
      row.remarks || '',
    ]);

    // Summary total row
    const totalRow = [
      'TOTAL',
      '',
      `${entriesToExport.length} Employees`,
      '',
      '',
      selectedMonth,
      entriesToExport.reduce((sum, r) => sum + (r.basicSalary || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.houseRent || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.foodAllowance || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.conveyance || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.totalAllowance || 0), 0),
      '',
      entriesToExport.reduce((sum, r) => sum + (r.dutyDays || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.absentDays || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.absentDeduction || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.overtimeHours || 0), 0),
      '',
      entriesToExport.reduce((sum, r) => sum + (r.overtimeAmount || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.bonusAmount || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.grossPayable || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.advanceDeduction || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.otherDeductions || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.totalDeductions || 0), 0),
      entriesToExport.reduce((sum, r) => sum + (r.netPayable || 0), 0),
      `${entriesToExport.filter((r) => r.paymentStatus === 'Paid').length} Paid`,
      '',
      '',
      '',
      `Generated by ${companyProfile.name || 'Payroll Manager'} on ${new Date().toLocaleDateString()}`,
    ];

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...dataRows.map((r) => r.map(escapeCSV).join(',')),
      totalRow.map(escapeCSV).join(','),
    ].join('\r\n');

    const cleanCompany = (companyProfile.name || 'Payroll').replace(/[^a-zA-Z0-9]/g, '_');
    const cleanMonth = (selectedMonth || 'Current_Month').replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = `${cleanCompany}_Salary_Sheet_${cleanMonth}.csv`;

    // Prepend UTF-8 BOM so Excel and other spreadsheet apps open Bangla and special characters correctly
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2500);
  };

  // Filtered list
  const filteredEntries = useMemo(() => {
    return salaryEntries.filter((row) => {
      const matchesSearch = 
        row.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.empCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.designation.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept = departmentFilter === 'All' || row.department === departmentFilter;
      const matchesStatus = statusFilter === 'All' || row.paymentStatus === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [salaryEntries, searchTerm, departmentFilter, statusFilter]);

  // Unique departments
  const departments = useMemo(() => {
    return ['All', ...Array.from(new Set(salaryEntries.map((e) => e.department)))];
  }, [salaryEntries]);

  // Aggregate totals
  const totals = useMemo(() => {
    return filteredEntries.reduce(
      (acc, r) => ({
        staffCount: acc.staffCount + 1,
        basic: acc.basic + (r.basicSalary || 0),
        allowances: acc.allowances + (r.totalAllowance || 0),
        overtimeHours: acc.overtimeHours + (r.overtimeHours || 0),
        overtimeAmount: acc.overtimeAmount + (r.overtimeAmount || 0),
        bonus: acc.bonus + (r.bonusAmount || 0),
        gross: acc.gross + (r.grossPayable || 0),
        advance: acc.advance + (r.advanceDeduction || 0),
        absentDeduction: acc.absentDeduction + (r.absentDeduction || 0),
        totalDeductions: acc.totalDeductions + (r.totalDeductions || 0),
        netPayable: acc.netPayable + (r.netPayable || 0),
        paidCount: acc.paidCount + (r.paymentStatus === 'Paid' ? 1 : 0),
      }),
      {
        staffCount: 0,
        basic: 0,
        allowances: 0,
        overtimeHours: 0,
        overtimeAmount: 0,
        bonus: 0,
        gross: 0,
        advance: 0,
        absentDeduction: 0,
        totalDeductions: 0,
        netPayable: 0,
        paidCount: 0,
      }
    );
  }, [filteredEntries]);

  const handleQuickStatusToggle = (row: SalarySheetEntry) => {
    const nextStatus = row.paymentStatus === 'Paid' ? 'Unpaid' : 'Paid';
    onUpdateEntry({
      ...row,
      paymentStatus: nextStatus,
      paymentDate: nextStatus === 'Paid' ? new Date().toISOString().slice(0, 10) : undefined,
    });
  };

  const handleOpenPrintPreview = () => {
    triggerSalarySheetPrintPreview({
      month: selectedMonth,
      companyName: companyProfile.name,
      paperSize: 'A4',
      orientation: forceLandscape ? 'landscape' : 'portrait',
      showLegalFooter: true,
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 overflow-y-auto">
      {/* Top Banner */}
      <div className="p-4 bg-slate-800/90 border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-slate-950 font-black shadow-md shadow-amber-500/20 shrink-0">
            <Building2 className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span>{companyProfile.name}</span>
              <span className="bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded font-mono border border-amber-500/30">
                SALARY SHEET HUB
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              {companyProfile.bengaliName} • Monthly Payroll, Wages, Overtime &amp; Advance Adjustment
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2 text-xs">
          {/* Month Selector */}
          <div className="flex items-center gap-1.5 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-700 text-xs">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Month:</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent text-white font-mono font-semibold focus:outline-hidden cursor-pointer"
            >
              <option value="June 2026" className="bg-slate-800 text-white">June 2026</option>
              <option value="May 2026" className="bg-slate-800 text-white">May 2026</option>
              <option value="July 2026" className="bg-slate-800 text-white">July 2026</option>
              <option value="August 2026" className="bg-slate-800 text-white">August 2026</option>
              <option value="September 2026" className="bg-slate-800 text-white">September 2026</option>
            </select>
          </div>

          {/* Force Landscape Mode Toggle (Programmatically injects CSS rule) */}
          <button
            type="button"
            onClick={() => setForceLandscape(!forceLandscape)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-95 cursor-pointer border whitespace-nowrap ${
              forceLandscape
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/60 shadow-xs shadow-amber-500/10'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-700'
            }`}
            title={
              forceLandscape
                ? 'Force Landscape: ON (Programmatically injecting @page { size: landscape !important } into document head)'
                : 'Force Landscape: OFF (Click to inject landscape CSS rule for wide salary sheets)'
            }
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
            <span>Force Landscape:</span>
            <span
              className={`font-mono text-[10px] px-1.5 py-0.5 rounded font-bold ${
                forceLandscape
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-700 text-slate-300'
              }`}
            >
              {forceLandscape ? 'ON' : 'OFF'}
            </span>
          </button>

          {/* Print Preview Window Trigger (Displays ONLY #printable-voucher) */}
          <button
            type="button"
            onClick={handleOpenPrintPreview}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            title="Open Print Preview Window for current month's salary sheet (#printable-voucher only)"
          >
            <Eye className="w-4 h-4" />
            <span>Print Preview</span>
          </button>

          {/* Quick Print Button */}
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/40 font-semibold rounded-lg shadow-xs transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            title="Direct print of wide salary sheet in forced landscape orientation"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Quick Print</span>
          </button>

          {/* Print Matching Salary Sheet */}
          <button
            onClick={onOpenPrintSheet}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg shadow-md transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            title="Open matching custom print-styled salary sheet"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Matching Print Sheet</span>
          </button>

          {/* Download CSV for External Payroll */}
          <button
            onClick={handleExportCSV}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-bold rounded-lg shadow-md transition-all active:scale-95 cursor-pointer border ${
              downloadSuccess
                ? 'bg-emerald-600 border-emerald-400 text-white shadow-emerald-500/20'
                : 'bg-emerald-700 hover:bg-emerald-600 border-emerald-500/50 text-white shadow-emerald-950/40'
            }`}
            title="Download CSV for external payroll software"
          >
            {downloadSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-200 animate-pulse" />
                <span>Downloaded!</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 text-emerald-100" />
                <span>Download CSV</span>
              </>
            )}
          </button>

          {/* New Advance Entry */}
          <button
            onClick={onOpenNewAdvance}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-lg shadow transition-all active:scale-95 cursor-pointer"
            title="Record salary advance for staff"
          >
            <CreditCard className="w-4 h-4" />
            <span>+ Advance Entry</span>
          </button>

          {/* Disburse Batch */}
          <button
            onClick={onDisburseSalaries}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg shadow transition-all active:scale-95 cursor-pointer"
            title="Disburse / Mark all paid"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Disburse All</span>
          </button>

          {/* Refresh/Recalculate */}
          <button
            onClick={onRecalculateSheet}
            className="p-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors cursor-pointer"
            title="Recalculate salary & advances"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 p-4">
        {/* Total Net Payable */}
        <div className="bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-xl shadow-xs col-span-2 md:col-span-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Net Payroll Commitment
          </span>
          <div className="text-xl font-black font-mono text-emerald-400 mt-1">
            ৳ {formatTaka(totals.netPayable)}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            {totals.staffCount} staff total on payroll
          </span>
        </div>

        {/* Basic Total */}
        <div className="bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Total Basic Salary
          </span>
          <div className="text-xl font-bold font-mono text-blue-400 mt-1">
            ৳ {formatTaka(totals.basic)}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            Allowances: ৳{formatTaka(totals.allowances)}
          </span>
        </div>

        {/* Overtime Total */}
        <div className="bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Overtime Wages (ও/টি)
          </span>
          <div className="text-xl font-bold font-mono text-amber-300 mt-1">
            ৳ {formatTaka(totals.overtimeAmount)}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            {totals.overtimeHours} total overtime hours
          </span>
        </div>

        {/* Advances Deducted */}
        <div className="bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Advances Deducted (অগ্রিম)
          </span>
          <div className="text-xl font-bold font-mono text-rose-400 mt-1">
            -৳ {formatTaka(totals.advance)}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            Auto deducted from advance log
          </span>
        </div>

        {/* Paid Status */}
        <div className="bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-xl shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Disbursement Status
          </span>
          <div className="text-xl font-bold font-mono text-cyan-400 mt-1">
            {totals.paidCount} / {totals.staffCount}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            {totals.staffCount - totals.paidCount} staff awaiting payment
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
              placeholder="Search by employee name, ID or designation..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-amber-500"
            />
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {/* Department Filter */}
          <div className="flex items-center gap-1.5 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700">
            <span className="text-slate-400 text-[11px]">Dept:</span>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="bg-transparent text-white font-medium focus:outline-hidden text-xs cursor-pointer"
            >
              {departments.map((d) => (
                <option key={d} value={d} className="bg-slate-800 text-white">
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Status Filter */}
          <div className="flex bg-slate-800 rounded-lg border border-slate-700 p-0.5">
            {(['All', 'Paid', 'Unpaid'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                  statusFilter === st ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Export CSV Button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-400 hover:text-emerald-300 border border-emerald-500/40 rounded-lg text-[11px] font-semibold transition-all active:scale-95 cursor-pointer shadow-xs"
            title="Export current salary table to CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV ({filteredEntries.length})</span>
          </button>
        </div>
      </div>

      {/* Salary Table Container */}
      <div className="flex-1 px-4 pb-4 overflow-x-auto">
        <div className="border border-slate-700 rounded-lg bg-slate-800/60 overflow-hidden shadow-xs">
          <table className="w-full text-xs text-left tabular-nums">
            <thead className="bg-slate-800 text-slate-300 border-b border-slate-700 uppercase font-semibold text-[10px] tracking-wider">
              <tr>
                <th className="px-3 py-2.5 text-center">ID</th>
                <th className="px-3 py-2.5">Employee &amp; Role</th>
                <th className="px-3 py-2.5 text-right">Basic (৳)</th>
                <th className="px-3 py-2.5 text-right">Allowances</th>
                <th className="px-3 py-2.5 text-center">Duty Days</th>
                <th className="px-3 py-2.5 text-right">O/T (Hrs / ৳)</th>
                <th className="px-3 py-2.5 text-right">Gross (৳)</th>
                <th className="px-3 py-2.5 text-right text-rose-400 bg-rose-950/20">Advance (৳)</th>
                <th className="px-3 py-2.5 text-right text-rose-400 bg-rose-950/20">Other Ded.</th>
                <th className="px-3 py-2.5 text-right text-emerald-400 bg-emerald-950/20 font-bold">Net Pay (৳)</th>
                <th className="px-3 py-2.5 text-center">Mode</th>
                <th className="px-3 py-2.5 text-center">Status</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={13} className="px-4 py-8 text-center text-slate-500 italic">
                    No salary records match the filter.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-700/40 transition-colors">
                    {/* ID */}
                    <td className="px-3 py-2 text-center font-mono font-bold text-amber-400">
                      <div className="flex items-center justify-center gap-1.5">
                        {row.rowColor && (
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/20 shrink-0"
                            style={{ backgroundColor: row.rowColor }}
                            title={`Row Color: ${row.rowColor}`}
                          />
                        )}
                        <span>{row.empCode}</span>
                      </div>
                    </td>

                    {/* Employee & Role */}
                    <td className="px-3 py-2">
                      <div className="font-semibold text-white">{row.employeeName}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[180px]">
                        {row.designation}
                      </div>
                    </td>

                    {/* Basic */}
                    <td className="px-3 py-2 text-right font-mono font-medium text-slate-200">
                      ৳ {formatTaka(row.basicSalary)}
                    </td>

                    {/* Allowances */}
                    <td className="px-3 py-2 text-right font-mono text-slate-300">
                      ৳ {formatTaka(row.totalAllowance)}
                    </td>

                    {/* Duty Days */}
                    <td className="px-3 py-2 text-center font-mono text-[11px]">
                      <span className="font-bold text-white">{row.dutyDays}</span>
                      <span className="text-slate-500">/{row.workingDaysInMonth}</span>
                      {row.absentDays > 0 && (
                        <span className="text-[9px] text-rose-400 block">(-{row.absentDays}d)</span>
                      )}
                    </td>

                    {/* Overtime */}
                    <td className="px-3 py-2 text-right font-mono">
                      {row.overtimeHours > 0 ? (
                        <div>
                          <span className="text-slate-200">{row.overtimeHours}h</span>
                          <span className="text-[10px] text-emerald-400 block font-semibold">
                            +৳{formatTaka(row.overtimeAmount)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>

                    {/* Gross */}
                    <td className="px-3 py-2 text-right font-mono font-bold text-white bg-slate-800/40">
                      ৳ {formatTaka(row.grossPayable)}
                    </td>

                    {/* Advance */}
                    <td className="px-3 py-2 text-right font-mono font-semibold text-rose-400 bg-rose-950/10">
                      {row.advanceDeduction > 0 ? (
                        `-৳${formatTaka(row.advanceDeduction)}`
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>

                    {/* Other Ded */}
                    <td className="px-3 py-2 text-right font-mono text-rose-400 bg-rose-950/10">
                      {row.absentDeduction + row.otherDeductions > 0 ? (
                        `-৳${formatTaka(row.absentDeduction + row.otherDeductions)}`
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>

                    {/* Net Pay */}
                    <td className="px-3 py-2 text-right font-mono font-black text-emerald-400 text-sm bg-emerald-950/20">
                      ৳ {formatTaka(row.netPayable)}
                    </td>

                    {/* Mode */}
                    <td className="px-3 py-2 text-center">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                        row.paymentMode === 'bKash' ? 'bg-pink-900/60 text-pink-300' :
                        row.paymentMode === 'Bank Transfer' ? 'bg-blue-900/60 text-blue-300' :
                        'bg-slate-700 text-slate-300'
                      }`}>
                        {row.paymentMode}
                      </span>
                    </td>

                    {/* Status Toggle */}
                    <td className="px-3 py-2 text-center">
                      <button
                        onClick={() => handleQuickStatusToggle(row)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                          row.paymentStatus === 'Paid'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-700'
                            : 'bg-amber-950 text-amber-300 border border-amber-700'
                        }`}
                      >
                        {row.paymentStatus}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-3 py-2 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onOpenPayslip(row)}
                          className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px] font-semibold rounded transition-colors cursor-pointer flex items-center gap-1"
                          title="View / Print Employee Pay Slip"
                        >
                          <Eye className="w-3 h-3 text-blue-400" />
                          <span>Slip</span>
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

      {/* Print-Only #printable-voucher Container (Flexbox Centered, Forced Landscape Compatible) */}
      <div
        id="printable-voucher"
        data-orientation={forceLandscape ? 'landscape' : 'portrait'}
        className="hidden print:flex flex-col items-center w-full bg-white text-slate-900 p-4 font-sans text-xs"
      >
        {/* Company Header Block */}
        <div className="w-full border-b-2 border-slate-800 pb-3 mb-3 text-center">
          <div className="flex items-center justify-between">
            {/* Left Brand Badge */}
            <div className="w-14 h-14 rounded border-2 border-slate-800 flex flex-col items-center justify-center p-1 bg-amber-50">
              <span className="text-[10px] font-black text-amber-700 tracking-tighter">INTER</span>
              <span className="text-[11px] font-extrabold text-slate-900">THAI</span>
              <span className="text-[7.5px] font-semibold text-slate-600">ALUMINIUM</span>
            </div>

            {/* Center Company Title */}
            <div className="flex-1 px-4">
              <h1 className="text-xl font-black tracking-wider text-slate-900 uppercase font-serif">
                {companyProfile.name}
              </h1>
              <h2 className="text-sm font-bold text-slate-700">
                {companyProfile.bengaliName}
              </h2>
              <p className="text-[10px] text-slate-600 italic font-medium">
                {companyProfile.tagline}
              </p>
              <p className="text-[9px] text-slate-500">
                {companyProfile.address} | Phone: {companyProfile.phone}
              </p>
            </div>

            {/* Right Document Seal */}
            <div className="w-14 h-14 rounded-full border-2 border-dashed border-emerald-700 flex flex-col items-center justify-center p-1 bg-emerald-50 text-[8.5px] font-bold text-emerald-800 uppercase tracking-tighter text-center leading-tight">
              <span>OFFICIAL</span>
              <span className="text-[9.5px] font-black">PAYROLL</span>
              <span>SEAL</span>
            </div>
          </div>

          {/* Title Ribbon */}
          <div className="mt-2 bg-slate-900 text-white py-1 px-3 rounded flex items-center justify-between text-[11px] font-semibold">
            <span>MONTHLY SALARY &amp; WAGES DISBURSEMENT SHEET</span>
            <span className="bg-amber-400 text-slate-950 px-2 py-0.5 rounded text-[10px] font-bold">
              PERIOD: {selectedMonth}
            </span>
            <span>TOTAL STAFF: {filteredEntries.length}</span>
          </div>
        </div>

        {/* 14-Column Wide Salary Sheet Table (Centered) */}
        <table className="w-full border-collapse border border-slate-800 text-[8px] my-1 self-center">
          <thead>
            <tr className="bg-slate-100 text-slate-900 font-bold border-b border-slate-800">
              <th className="border border-slate-700 p-1 text-center w-6">SL</th>
              <th className="border border-slate-700 p-1 text-left">Code &amp; Name</th>
              <th className="border border-slate-700 p-1 text-left">Designation</th>
              <th className="border border-slate-700 p-1 text-right">Basic (৳)</th>
              <th className="border border-slate-700 p-1 text-right">Allowances</th>
              <th className="border border-slate-700 p-1 text-center">Duty/Total</th>
              <th className="border border-slate-700 p-1 text-center">O/T (Hrs)</th>
              <th className="border border-slate-700 p-1 text-right">O/T Pay (৳)</th>
              <th className="border border-slate-700 p-1 text-right">Bonus (৳)</th>
              <th className="border border-slate-700 p-1 text-right font-bold">Gross (৳)</th>
              <th className="border border-slate-700 p-1 text-right text-rose-800">Adv Ded.</th>
              <th className="border border-slate-700 p-1 text-right text-rose-800">Other Ded.</th>
              <th className="border border-slate-700 p-1 text-right font-black bg-slate-200">Net Pay (৳)</th>
              <th className="border border-slate-700 p-1 text-center w-24">Pay Mode &amp; Sign</th>
            </tr>
          </thead>
          <tbody>
            {filteredEntries.map((row, idx) => (
              <tr key={row.id} className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                <td className="border border-slate-400 p-1 text-center font-mono">{idx + 1}</td>
                <td className="border border-slate-400 p-1 text-left">
                  <div className="font-bold text-slate-900">{row.employeeName}</div>
                  <div className="text-[7px] text-slate-500 font-mono">{row.empCode}</div>
                </td>
                <td className="border border-slate-400 p-1 text-left text-slate-700">{row.designation}</td>
                <td className="border border-slate-400 p-1 text-right font-mono">{formatTaka(row.basicSalary)}</td>
                <td className="border border-slate-400 p-1 text-right font-mono">{formatTaka(row.totalAllowance)}</td>
                <td className="border border-slate-400 p-1 text-center font-mono">
                  {row.dutyDays}/{row.workingDaysInMonth}
                </td>
                <td className="border border-slate-400 p-1 text-center font-mono">{row.overtimeHours > 0 ? `${row.overtimeHours}h` : '-'}</td>
                <td className="border border-slate-400 p-1 text-right font-mono">{row.overtimeAmount > 0 ? formatTaka(row.overtimeAmount) : '-'}</td>
                <td className="border border-slate-400 p-1 text-right font-mono">{row.bonusAmount > 0 ? formatTaka(row.bonusAmount) : '-'}</td>
                <td className="border border-slate-400 p-1 text-right font-mono font-bold">{formatTaka(row.grossPayable)}</td>
                <td className="border border-slate-400 p-1 text-right font-mono text-rose-700">
                  {row.advanceDeduction > 0 ? `-${formatTaka(row.advanceDeduction)}` : '-'}
                </td>
                <td className="border border-slate-400 p-1 text-right font-mono text-rose-700">
                  {(row.absentDeduction + row.otherDeductions) > 0 ? `-${formatTaka(row.absentDeduction + row.otherDeductions)}` : '-'}
                </td>
                <td className="border border-slate-400 p-1 text-right font-mono font-black bg-slate-100 text-slate-900">
                  {formatTaka(row.netPayable)}
                </td>
                <td className="border border-slate-400 p-1 text-center">
                  <div className="text-[7px] font-semibold text-slate-600">{row.paymentMode}</div>
                  <div className="border-b border-dotted border-slate-400 h-3 w-16 mx-auto mt-0.5" />
                </td>
              </tr>
            ))}
            {/* Grand Totals Row */}
            <tr className="bg-slate-200 text-slate-950 font-black border-t-2 border-slate-800">
              <td colSpan={3} className="border border-slate-700 p-1 text-center uppercase tracking-wider">
                GRAND TOTAL ({filteredEntries.length} STAFF)
              </td>
              <td className="border border-slate-700 p-1 text-right font-mono">{formatTaka(totals.basic)}</td>
              <td className="border border-slate-700 p-1 text-right font-mono">{formatTaka(totals.allowances)}</td>
              <td className="border border-slate-700 p-1 text-center font-mono">-</td>
              <td className="border border-slate-700 p-1 text-center font-mono">{totals.overtimeHours}h</td>
              <td className="border border-slate-700 p-1 text-right font-mono">{formatTaka(totals.overtimeAmount)}</td>
              <td className="border border-slate-700 p-1 text-right font-mono">{formatTaka(totals.bonus)}</td>
              <td className="border border-slate-700 p-1 text-right font-mono font-black">{formatTaka(totals.gross)}</td>
              <td className="border border-slate-700 p-1 text-right font-mono text-rose-800">-{formatTaka(totals.advance)}</td>
              <td className="border border-slate-700 p-1 text-right font-mono text-rose-800">-{formatTaka(totals.totalDeductions - totals.advance)}</td>
              <td className="border border-slate-700 p-1 text-right font-mono font-black text-sm bg-amber-100">
                ৳ {formatTaka(totals.netPayable)}
              </td>
              <td className="border border-slate-700 p-1 text-center text-[7.5px] font-bold text-emerald-800">
                {totals.paidCount}/{totals.staffCount} Paid
              </td>
            </tr>
          </tbody>
        </table>

        {/* Signatures Section */}
        <div data-signatures-footer="true" className="w-full grid grid-cols-4 gap-4 mt-6 pt-3 border-t border-slate-400 text-center text-[8px] text-slate-700 self-center">
          <div>
            <div className="h-6 border-b border-slate-400 mb-1" />
            <div className="font-bold text-slate-900 uppercase">Prepared By</div>
            <div className="text-[7px] text-slate-500">Payroll Officer</div>
          </div>
          <div>
            <div className="h-6 border-b border-slate-400 mb-1" />
            <div className="font-bold text-slate-900 uppercase">Checked By</div>
            <div className="text-[7px] text-slate-500">Internal Auditor</div>
          </div>
          <div>
            <div className="h-6 border-b border-slate-400 mb-1" />
            <div className="font-bold text-slate-900 uppercase">Accounts Officer</div>
            <div className="text-[7px] text-slate-500">Finance &amp; Accounts</div>
          </div>
          <div>
            <div className="h-6 border-b border-slate-400 mb-1" />
            <div className="font-bold text-slate-900 uppercase">Managing Director</div>
            <div className="text-[7px] text-slate-500">{companyProfile.name}</div>
          </div>
        </div>

        {/* Print-Only Legal Warranty & Business Branding Disclaimer Footer */}
        <footer
          data-print-footer="true"
          className="print-only-footer-disclaimer w-full mt-6 pt-2 border-t-2 border-slate-800 text-left"
        >
          {/* Business Branding Ribbon */}
          <div className="flex items-center justify-between pb-1 mb-1 border-b border-slate-400 text-[7px] leading-tight">
            <div className="flex items-center gap-1.5 font-bold text-slate-900">
              <span className="uppercase text-amber-900 font-black">{companyProfile.name}</span>
              <span className="text-slate-400">|</span>
              <span className="text-slate-700">{companyProfile.bengaliName}</span>
              <span className="text-slate-400">|</span>
              <span className="text-slate-600 font-medium">Architectural Aluminium &amp; Structural Glazing Specialists</span>
            </div>
            <div className="font-mono text-[6.5px] text-slate-500">
              HQ: {companyProfile.address} • Hotline: {companyProfile.phone}
            </div>
          </div>

          {/* Legal Warranty Terms Grid */}
          <div className="grid grid-cols-4 gap-2 text-[5.8px] leading-snug text-slate-600">
            <div className="border-r border-slate-300 pr-1.5">
              <div className="font-bold text-slate-900 uppercase text-[6.5px] mb-0.5">Aluminium Framing Warranty</div>
              <p><strong>10-Year Structural Guarantee:</strong> Architectural-grade anodized and powder-coated aluminium frames are warranted against corrosion, delamination, peeling, and alloy degradation under standard environmental conditions.</p>
            </div>
            <div className="border-r border-slate-300 pr-1.5">
              <div className="font-bold text-slate-900 uppercase text-[6.5px] mb-0.5">Glass &amp; Glazing Terms</div>
              <p><strong>2-Year Glazing Warranty:</strong> Tempered, laminated, reflective, and double-glazed units guaranteed against manufacturing seal failure, fogging, and mirror desilvering. Collisions and thermal shock excluded.</p>
            </div>
            <div className="border-r border-slate-300 pr-1.5">
              <div className="font-bold text-slate-900 uppercase text-[6.5px] mb-0.5">Hardware &amp; Installation</div>
              <p><strong>1-Year Replacement:</strong> Operational fittings carry 1-year replacement warranty. Weatherproofing structural silicones comply with ASTM C1184 benchmarks.</p>
            </div>
            <div>
              <div className="font-bold text-slate-900 uppercase text-[6.5px] mb-0.5">Commercial Notice</div>
              <p><strong>Statutory Notice:</strong> Official computer-generated record of {companyProfile.name}. Strictly proprietary. Any unauthorized alteration is legally prohibited.</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
