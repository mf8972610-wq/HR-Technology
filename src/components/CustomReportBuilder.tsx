import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Columns3,
  BarChart3,
  PieChart as PieIcon,
  TrendingUp,
  Download,
  Printer,
  RotateCcw,
  Search,
  CheckSquare,
  Square,
  ArrowUpDown,
  Filter,
  DollarSign,
  Layers,
  ChevronDown,
  FileSpreadsheet
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { ExpenseVoucher, AccountHeadItem } from '../types';

interface CustomReportBuilderProps {
  vouchers: ExpenseVoucher[];
  accountHeads: AccountHeadItem[];
  activeDatabaseName: string;
}

export type ReportColumnId =
  | 'voucherNo'
  | 'date'
  | 'accountHead'
  | 'category'
  | 'paidTo'
  | 'paymentMode'
  | 'referenceNo'
  | 'amount'
  | 'status'
  | 'approvedBy'
  | 'remarks';

interface ColumnDef {
  id: ReportColumnId;
  label: string;
  defaultVisible: boolean;
  align?: 'left' | 'center' | 'right';
  format?: (val: any, row: ExpenseVoucher) => React.ReactNode;
}

const AVAILABLE_COLUMNS: ColumnDef[] = [
  { id: 'voucherNo', label: 'Voucher #', defaultVisible: true, align: 'left' },
  { id: 'date', label: 'Date', defaultVisible: true, align: 'center' },
  { id: 'accountHead', label: 'Account Head', defaultVisible: true, align: 'left' },
  { id: 'category', label: 'Category', defaultVisible: true, align: 'left' },
  { id: 'paidTo', label: 'Paid To / Vendor', defaultVisible: true, align: 'left' },
  { id: 'paymentMode', label: 'Payment Mode', defaultVisible: true, align: 'center' },
  { id: 'referenceNo', label: 'Ref / Cheque #', defaultVisible: false, align: 'left' },
  {
    id: 'amount',
    label: 'Debit Amount (৳)',
    defaultVisible: true,
    align: 'right',
    format: (val: number) => `৳ ${Number(val).toLocaleString('en-US')}`,
  },
  { id: 'status', label: 'Status', defaultVisible: true, align: 'center' },
  { id: 'approvedBy', label: 'Approved By', defaultVisible: false, align: 'left' },
  { id: 'remarks', label: 'Narration / Remarks', defaultVisible: false, align: 'left' },
];

const CHART_PALETTE = [
  '#2563eb', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#8b5cf6', // Purple
  '#06b6d4', // Cyan
  '#ec4899', // Pink
  '#f97316', // Orange
  '#14b8a6', // Teal
  '#6366f1', // Indigo
  '#64748b', // Slate
];

export const CustomReportBuilder: React.FC<CustomReportBuilderProps> = ({
  vouchers,
  accountHeads,
  activeDatabaseName,
}) => {
  // 1. Database filtered vouchers
  const dbVouchers = useMemo(() => {
    return vouchers.filter(
      (v) => !v.databaseName || v.databaseName === activeDatabaseName
    );
  }, [vouchers, activeDatabaseName]);

  // Determine min and max dates from database vouchers
  const { minDate, maxDate } = useMemo(() => {
    if (dbVouchers.length === 0) {
      const today = new Date().toISOString().slice(0, 10);
      return { minDate: today, maxDate: today };
    }
    const dates = dbVouchers.map((v) => v.date).filter(Boolean).sort();
    return {
      minDate: dates[0] || '2026-01-01',
      maxDate: dates[dates.length - 1] || new Date().toISOString().slice(0, 10),
    };
  }, [dbVouchers]);

  // 2. Date Range States
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [datePreset, setDatePreset] = useState<string>('all');

  // 3. Column Selection State
  const [selectedColumns, setSelectedColumns] = useState<ReportColumnId[]>([
    'voucherNo',
    'date',
    'accountHead',
    'category',
    'paidTo',
    'paymentMode',
    'amount',
    'status',
  ]);

  // 4. Visualization & Grouping Configuration
  const [chartType, setChartType] = useState<'bar' | 'horizontal-bar' | 'area' | 'pie'>('bar');
  const [groupBy, setGroupBy] = useState<'category' | 'accountHead' | 'paymentMode' | 'date' | 'paidTo'>('category');
  const [metric, setMetric] = useState<'total' | 'count' | 'avg'>('total');

  // 5. Search filter within dataset
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<ReportColumnId>('date');
  const [sortAsc, setSortAsc] = useState(false);

  // Quick Date Preset Handlers
  const handlePresetSelect = (preset: string) => {
    setDatePreset(preset);
    const now = new Date();

    if (preset === 'all') {
      setStartDate('');
      setEndDate('');
    } else if (preset === 'this-month') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setStartDate(start.toISOString().slice(0, 10));
      setEndDate(end.toISOString().slice(0, 10));
    } else if (preset === 'last-month') {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0);
      setStartDate(start.toISOString().slice(0, 10));
      setEndDate(end.toISOString().slice(0, 10));
    } else if (preset === 'ytd') {
      const start = new Date(now.getFullYear(), 0, 1);
      setStartDate(start.toISOString().slice(0, 10));
      setEndDate(now.toISOString().slice(0, 10));
    } else if (preset === 'last-30') {
      const start = new Date();
      start.setDate(now.getDate() - 30);
      setStartDate(start.toISOString().slice(0, 10));
      setEndDate(now.toISOString().slice(0, 10));
    } else if (preset === 'last-90') {
      const start = new Date();
      start.setDate(now.getDate() - 90);
      setStartDate(start.toISOString().slice(0, 10));
      setEndDate(now.toISOString().slice(0, 10));
    }
  };

  // Toggle single column visibility
  const toggleColumn = (colId: ReportColumnId) => {
    setSelectedColumns((prev) => {
      if (prev.includes(colId)) {
        if (prev.length === 1) return prev; // Keep at least one column
        return prev.filter((id) => id !== colId);
      } else {
        return [...prev, colId];
      }
    });
  };

  const selectAllColumns = () => {
    setSelectedColumns(AVAILABLE_COLUMNS.map((c) => c.id));
  };

  const resetDefaultColumns = () => {
    setSelectedColumns(
      AVAILABLE_COLUMNS.filter((c) => c.defaultVisible).map((c) => c.id)
    );
  };

  // 6. Filtered Dataset by Date Range & Search Query
  const filteredVouchers = useMemo(() => {
    return dbVouchers.filter((v) => {
      // Date range check
      if (startDate && v.date < startDate) return false;
      if (endDate && v.date > endDate) return false;

      // Text search check
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          v.voucherNo.toLowerCase().includes(q) ||
          v.accountHead.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q) ||
          v.paidTo.toLowerCase().includes(q) ||
          v.paymentMode.toLowerCase().includes(q) ||
          (v.remarks && v.remarks.toLowerCase().includes(q)) ||
          (v.referenceNo && v.referenceNo.toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    });
  }, [dbVouchers, startDate, endDate, searchQuery]);

  // Sorted Dataset for Table
  const sortedVouchers = useMemo(() => {
    return [...filteredVouchers].sort((a, b) => {
      let valA: any = a[sortField as keyof ExpenseVoucher] ?? '';
      let valB: any = b[sortField as keyof ExpenseVoucher] ?? '';

      if (sortField === 'amount') {
        return sortAsc ? Number(valA) - Number(valB) : Number(valB) - Number(valA);
      }
      if (sortField === 'date') {
        return sortAsc
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      }
      return sortAsc
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [filteredVouchers, sortField, sortAsc]);

  // Summary Metrics of the Filtered Set
  const summaryMetrics = useMemo(() => {
    const count = filteredVouchers.length;
    const totalAmount = filteredVouchers.reduce((acc, v) => acc + v.amount, 0);
    const avgAmount = count > 0 ? totalAmount / count : 0;

    return {
      count,
      totalAmount,
      avgAmount,
    };
  }, [filteredVouchers]);

  // 7. Aggregation for the Data Visualization Chart
  const chartData = useMemo(() => {
    if (filteredVouchers.length === 0) return [];

    const map: Record<string, { total: number; count: number }> = {};

    filteredVouchers.forEach((v) => {
      let key = 'Other';
      if (groupBy === 'category') key = v.category || 'Unclassified';
      else if (groupBy === 'accountHead') key = v.accountHead || 'Unassigned';
      else if (groupBy === 'paymentMode') key = v.paymentMode || 'Cash';
      else if (groupBy === 'paidTo') key = v.paidTo || 'General';
      else if (groupBy === 'date') {
        // Format to month or date
        key = v.date ? v.date.slice(0, 7) : 'Unknown'; // YYYY-MM
      }

      if (!map[key]) {
        map[key] = { total: 0, count: 0 };
      }
      map[key].total += v.amount;
      map[key].count += 1;
    });

    let list = Object.entries(map).map(([name, data]) => {
      let value = data.total;
      if (metric === 'count') value = data.count;
      if (metric === 'avg') value = Math.round(data.total / data.count);

      return {
        name,
        value,
        total: data.total,
        count: data.count,
        avg: Math.round(data.total / data.count),
      };
    });

    // If grouping by date, sort chronologically; otherwise sort descending by value
    if (groupBy === 'date') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => b.value - a.value);
    }

    // Limit top 12 items to maintain clean visualization
    return list.slice(0, 12);
  }, [filteredVouchers, groupBy, metric]);

  // CSV Export Functionality
  const handleExportCsv = () => {
    if (sortedVouchers.length === 0) return;

    const visibleDefs = AVAILABLE_COLUMNS.filter((col) =>
      selectedColumns.includes(col.id)
    );

    // CSV Header row
    const headers = visibleDefs.map((col) => `"${col.label.replace(/"/g, '""')}"`).join(',');

    // CSV Data rows
    const rows = sortedVouchers.map((row) => {
      return visibleDefs
        .map((col) => {
          const val = row[col.id as keyof ExpenseVoucher] ?? '';
          return `"${String(val).replace(/"/g, '""')}"`;
        })
        .join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.setAttribute(
      'download',
      `Custom_Expense_Report_${activeDatabaseName}_${dateStamp}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSort = (field: ReportColumnId) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. FILTER & CONFIGURATION CONTROL PANEL */}
      <div className="bg-white rounded-lg border border-slate-300 p-4 shadow-2xs space-y-4">
        {/* Title Bar & Quick Stats */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <Filter className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Custom Expense Report Generator
              </h3>
              <p className="text-[11px] text-slate-500">
                Filter by specific date span, customize visible table columns, and visualize aggregate financial distributions.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setStartDate('');
                setEndDate('');
                setDatePreset('all');
                setSearchQuery('');
                resetDefaultColumns();
              }}
              className="px-2.5 py-1.5 rounded border border-slate-300 text-slate-600 hover:bg-slate-50 text-xs flex items-center gap-1 transition-colors"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>

            <button
              onClick={handleExportCsv}
              disabled={filteredVouchers.length === 0}
              className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print View</span>
            </button>
          </div>
        </div>

        {/* Date Range Selection & Presets */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
          {/* Date Picker Inputs */}
          <div className="lg:col-span-6 space-y-1.5">
            <label className="text-slate-700 font-semibold text-[11px] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>Date Range Selection:</span>
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <span className="text-[10px] text-slate-400 block mb-0.5">From Date:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setDatePreset('custom');
                  }}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white text-slate-800"
                />
              </div>

              <span className="text-slate-400 mt-4 text-xs font-semibold">to</span>

              <div className="flex-1">
                <span className="text-[10px] text-slate-400 block mb-0.5">To Date:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setDatePreset('custom');
                  }}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white text-slate-800"
                />
              </div>
            </div>

            {/* Quick Preset Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[10px] text-slate-400 mr-1">Presets:</span>
              {[
                { id: 'all', label: 'All Time' },
                { id: 'this-month', label: 'This Month' },
                { id: 'last-month', label: 'Last Month' },
                { id: 'ytd', label: 'YTD' },
                { id: 'last-30', label: 'Last 30 Days' },
                { id: 'last-90', label: 'Last 90 Days' },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => handlePresetSelect(p.id)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    datePreset === p.id
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Search & Record Count Status */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-2">
            <div>
              <label className="text-slate-700 font-semibold text-[11px] flex items-center gap-1.5 mb-1.5">
                <Search className="w-3.5 h-3.5 text-blue-600" />
                <span>Search in Selected Dataset:</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Filter by voucher #, account head, vendor, or keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* In-scope status badge */}
            <div className="bg-slate-50 border border-slate-200 rounded p-2 text-[11px] flex items-center justify-between text-slate-600">
              <div>
                <span>Matching Records: </span>
                <strong className="text-blue-700 font-mono text-xs">{filteredVouchers.length}</strong>
                <span className="text-slate-400"> of {dbVouchers.length} vouchers</span>
              </div>
              <div>
                <span>Status: </span>
                <strong className="text-emerald-700">সক্রিয় (Active)</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Column Selection Toolbar */}
        <div className="pt-2 border-t border-slate-200 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-slate-800 font-semibold text-[11px]">
              <Columns3 className="w-3.5 h-3.5 text-amber-600" />
              <span>Visible Columns in Custom Report ({selectedColumns.length}/{AVAILABLE_COLUMNS.length}):</span>
            </div>

            <div className="flex items-center gap-1.5 text-[10px]">
              <button
                onClick={selectAllColumns}
                className="text-blue-600 hover:underline font-medium"
              >
                Select All
              </button>
              <span className="text-slate-300">|</span>
              <button
                onClick={resetDefaultColumns}
                className="text-blue-600 hover:underline font-medium"
              >
                Reset Default
              </button>
              <span className="text-slate-300">|</span>
              <button
                onClick={() => setSelectedColumns(['voucherNo', 'date', 'accountHead', 'amount'])}
                className="text-blue-600 hover:underline font-medium"
              >
                Minimal
              </button>
            </div>
          </div>

          {/* Interactive Column Checkbox Badges */}
          <div className="flex flex-wrap gap-1.5">
            {AVAILABLE_COLUMNS.map((col) => {
              const isSelected = selectedColumns.includes(col.id);
              return (
                <button
                  key={col.id}
                  onClick={() => toggleColumn(col.id)}
                  type="button"
                  className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all border ${
                    isSelected
                      ? 'bg-blue-50 border-blue-400 text-blue-900 shadow-2xs'
                      : 'bg-slate-100/80 border-slate-200 text-slate-500 hover:bg-slate-200/60'
                  }`}
                >
                  {isSelected ? (
                    <CheckSquare className="w-3.5 h-3.5 text-blue-600" />
                  ) : (
                    <Square className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>{col.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. SUMMARY METRICS TILES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-slate-300 p-3.5 shadow-2xs">
          <span className="text-[11px] text-slate-500 block">Total Expenditure</span>
          <div className="text-xl font-bold font-mono text-emerald-700 mt-0.5">
            ৳ {summaryMetrics.totalAmount.toLocaleString('en-US')}
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">In selected date filter</span>
        </div>

        <div className="bg-white rounded-lg border border-slate-300 p-3.5 shadow-2xs">
          <span className="text-[11px] text-slate-500 block">Voucher Count</span>
          <div className="text-xl font-bold font-mono text-blue-700 mt-0.5">
            {summaryMetrics.count} <span className="text-xs font-normal text-slate-500">vouchers</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">
            {dbVouchers.length > 0
              ? `${((summaryMetrics.count / dbVouchers.length) * 100).toFixed(1)}% of all entries`
              : '0%'}
          </span>
        </div>

        <div className="bg-white rounded-lg border border-slate-300 p-3.5 shadow-2xs">
          <span className="text-[11px] text-slate-500 block">Average Per Voucher</span>
          <div className="text-xl font-bold font-mono text-purple-700 mt-0.5">
            ৳ {Math.round(summaryMetrics.avgAmount).toLocaleString('en-US')}
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Mean disbursement size</span>
        </div>

        <div className="bg-white rounded-lg border border-slate-300 p-3.5 shadow-2xs">
          <span className="text-[11px] text-slate-500 block">Date Range Span</span>
          <div className="text-xs font-bold text-slate-800 mt-1 font-mono truncate">
            {startDate || minDate}
          </div>
          <div className="text-xs font-bold text-slate-800 font-mono truncate">
            to {endDate || maxDate}
          </div>
        </div>
      </div>

      {/* 3. DATA VISUALIZATION CHART SECTION */}
      <div className="bg-white rounded-lg border border-slate-300 p-4 shadow-2xs space-y-3">
        {/* Chart Customization Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <h4 className="font-bold text-slate-900 text-xs">
              Summary Data Visualization
            </h4>
            <span className="bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.2 rounded font-semibold font-mono">
              Recharts
            </span>
          </div>

          {/* Interactive Chart Options: Grouping, Chart Type & Metric */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {/* Group By Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 text-[11px]">Group By:</span>
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value as any)}
                className="px-2 py-1 border border-slate-300 rounded text-xs bg-slate-50 font-medium text-slate-800 focus:outline-hidden"
              >
                <option value="category">Category</option>
                <option value="accountHead">Account Head</option>
                <option value="paymentMode">Payment Mode</option>
                <option value="paidTo">Vendor / Paid To</option>
                <option value="date">Month Timeline</option>
              </select>
            </div>

            {/* Metric Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 text-[11px]">Metric:</span>
              <select
                value={metric}
                onChange={(e) => setMetric(e.target.value as any)}
                className="px-2 py-1 border border-slate-300 rounded text-xs bg-slate-50 font-medium text-slate-800 focus:outline-hidden"
              >
                <option value="total">Total Debit (৳)</option>
                <option value="count">Voucher Count</option>
                <option value="avg">Average Amount (৳)</option>
              </select>
            </div>

            {/* Chart Type Selector */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded border border-slate-200">
              <button
                onClick={() => setChartType('bar')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                  chartType === 'bar'
                    ? 'bg-white shadow-2xs text-blue-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Vertical Column Chart"
              >
                Bar
              </button>
              <button
                onClick={() => setChartType('horizontal-bar')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                  chartType === 'horizontal-bar'
                    ? 'bg-white shadow-2xs text-blue-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Horizontal Bar Chart"
              >
                H-Bar
              </button>
              <button
                onClick={() => setChartType('area')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                  chartType === 'area'
                    ? 'bg-white shadow-2xs text-blue-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Area Trend Chart"
              >
                Area
              </button>
              <button
                onClick={() => setChartType('pie')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                  chartType === 'pie'
                    ? 'bg-white shadow-2xs text-blue-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Donut / Pie Chart"
              >
                Pie
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Chart Display */}
        {chartData.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400 bg-slate-50/70 rounded border border-dashed border-slate-200">
            <BarChart3 className="w-8 h-8 mb-1.5 opacity-40" />
            <p className="font-semibold text-xs text-slate-600">No data found in selected date range</p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Adjust your start/end dates or clear the search filter to visualize expenses.
            </p>
          </div>
        ) : (
          <div className="w-full h-72 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart data={chartData} margin={{ top: 10, right: 15, left: 10, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: '#475569' }}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                    height={40}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#475569' }}
                    tickFormatter={(val) =>
                      metric === 'count' ? `${val}` : `৳${(val / 1000).toFixed(0)}k`
                    }
                  />
                  <Tooltip
                    formatter={(val: any) => [
                      metric === 'count'
                        ? `${Number(val)} Vouchers`
                        : `৳ ${Number(val).toLocaleString('en-US')}`,
                      metric === 'count' ? 'Count' : 'Debit Amount',
                    ]}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      color: '#f8fafc',
                      borderRadius: 6,
                      fontSize: 11,
                      border: 'none',
                    }}
                  />
                  <Bar
                    dataKey="value"
                    fill="#2563eb"
                    radius={[4, 4, 0, 0]}
                    name={metric === 'count' ? 'Voucher Count' : 'Debit (৳)'}
                  >
                    {chartData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_PALETTE[index % CHART_PALETTE.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              ) : chartType === 'horizontal-bar' ? (
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 5, right: 25, left: 50, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 10, fill: '#475569' }}
                    tickFormatter={(val) =>
                      metric === 'count' ? `${val}` : `৳${(val / 1000).toFixed(0)}k`
                    }
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fontSize: 10, fill: '#1e293b' }}
                    width={110}
                  />
                  <Tooltip
                    formatter={(val: any) => [
                      metric === 'count'
                        ? `${Number(val)} Vouchers`
                        : `৳ ${Number(val).toLocaleString('en-US')}`,
                      metric === 'count' ? 'Count' : 'Debit Amount',
                    ]}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      color: '#f8fafc',
                      borderRadius: 6,
                      fontSize: 11,
                      border: 'none',
                    }}
                  />
                  <Bar
                    dataKey="value"
                    fill="#3b82f6"
                    radius={[0, 4, 4, 0]}
                    name={metric === 'count' ? 'Voucher Count' : 'Debit (৳)'}
                  >
                    {chartData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_PALETTE[index % CHART_PALETTE.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              ) : chartType === 'area' ? (
                <AreaChart data={chartData} margin={{ top: 10, right: 15, left: 10, bottom: 25 }}>
                  <defs>
                    <linearGradient id="customAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: '#475569' }}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                    height={40}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#475569' }}
                    tickFormatter={(val) =>
                      metric === 'count' ? `${val}` : `৳${(val / 1000).toFixed(0)}k`
                    }
                  />
                  <Tooltip
                    formatter={(val: any) => [
                      metric === 'count'
                        ? `${Number(val)} Vouchers`
                        : `৳ ${Number(val).toLocaleString('en-US')}`,
                      metric === 'count' ? 'Count' : 'Debit Amount',
                    ]}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      color: '#f8fafc',
                      borderRadius: 6,
                      fontSize: 11,
                      border: 'none',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#customAreaGrad)"
                    name={metric === 'count' ? 'Voucher Count' : 'Debit (৳)'}
                  />
                </AreaChart>
              ) : (
                <PieChart>
                  <Tooltip
                    formatter={(val: any) => [
                      metric === 'count'
                        ? `${Number(val)} Vouchers`
                        : `৳ ${Number(val).toLocaleString('en-US')}`,
                      metric === 'count' ? 'Count' : 'Debit Amount',
                    ]}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      color: '#f8fafc',
                      borderRadius: 6,
                      fontSize: 11,
                      border: 'none',
                    }}
                  />
                  <Legend
                    layout="horizontal"
                    verticalAlign="bottom"
                    align="center"
                    wrapperStyle={{ fontSize: 10, paddingTop: 10 }}
                  />
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="45%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_PALETTE[index % CHART_PALETTE.length]}
                      />
                    ))}
                  </Pie>
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 4. CUSTOM FILTERED DATASET TABLE WITH SELECTED COLUMNS */}
      <div className="bg-white rounded-lg border border-slate-300 overflow-hidden shadow-2xs">
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <h4 className="font-bold text-slate-900 text-xs">
              Filtered Records Data Sheet ({sortedVouchers.length} rows)
            </h4>
          </div>

          <span className="text-[11px] text-slate-500">
            Click column headers to sort ascending / descending
          </span>
        </div>

        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 text-[11px] sticky top-0 z-10 shadow-xs">
              <tr>
                <th className="p-2.5 w-10 text-center font-bold text-slate-500">#</th>
                {AVAILABLE_COLUMNS.filter((col) => selectedColumns.includes(col.id)).map(
                  (col) => {
                    const isSorted = sortField === col.id;
                    return (
                      <th
                        key={col.id}
                        onClick={() => handleSort(col.id)}
                        className={`p-2.5 font-bold cursor-pointer hover:bg-slate-200/70 select-none transition-colors ${
                          col.align === 'right'
                            ? 'text-right'
                            : col.align === 'center'
                            ? 'text-center'
                            : 'text-left'
                        }`}
                      >
                        <div
                          className={`inline-flex items-center gap-1 ${
                            col.align === 'right'
                              ? 'justify-end'
                              : col.align === 'center'
                              ? 'justify-center'
                              : 'justify-start'
                          }`}
                        >
                          <span>{col.label}</span>
                          <ArrowUpDown
                            className={`w-3 h-3 ${
                              isSorted ? 'text-blue-600' : 'text-slate-400 opacity-60'
                            }`}
                          />
                        </div>
                      </th>
                    );
                  }
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {sortedVouchers.length === 0 ? (
                <tr>
                  <td
                    colSpan={selectedColumns.length + 1}
                    className="p-8 text-center text-slate-400"
                  >
                    No vouchers match the configured date range or search terms.
                  </td>
                </tr>
              ) : (
                sortedVouchers.map((row, idx) => (
                  <tr key={row.id || idx} className="hover:bg-blue-50/40 transition-colors">
                    <td className="p-2.5 text-center font-mono text-[10px] text-slate-400">
                      {idx + 1}
                    </td>
                    {AVAILABLE_COLUMNS.filter((col) => selectedColumns.includes(col.id)).map(
                      (col) => {
                        const rawVal = row[col.id as keyof ExpenseVoucher];
                        return (
                          <td
                            key={col.id}
                            className={`p-2.5 text-xs ${
                              col.align === 'right'
                                ? 'text-right font-mono font-bold text-slate-900'
                                : col.align === 'center'
                                ? 'text-center font-mono'
                                : 'text-left text-slate-800'
                            }`}
                          >
                            {col.format ? (
                              col.format(rawVal, row)
                            ) : col.id === 'voucherNo' ? (
                              <span className="font-mono font-bold text-blue-700">
                                {rawVal}
                              </span>
                            ) : col.id === 'status' ? (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                {rawVal || 'Approved'}
                              </span>
                            ) : col.id === 'paymentMode' ? (
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                                  rawVal === 'Cash'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : rawVal === 'Bank Transfer'
                                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                    : rawVal === 'Cheque'
                                    ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {rawVal}
                              </span>
                            ) : (
                              String(rawVal ?? '-')
                            )}
                          </td>
                        );
                      }
                    )}
                  </tr>
                ))
              )}
            </tbody>

            {/* Total Footer Row if Amount is included */}
            {selectedColumns.includes('amount') && sortedVouchers.length > 0 && (
              <tfoot className="bg-slate-100 border-t-2 border-slate-300 font-bold text-slate-900 sticky bottom-0">
                <tr>
                  <td className="p-2.5 text-center text-[10px] text-slate-500">Σ</td>
                  {AVAILABLE_COLUMNS.filter((col) => selectedColumns.includes(col.id)).map(
                    (col, idx) => {
                      if (col.id === 'amount') {
                        return (
                          <td key={col.id} className="p-2.5 text-right font-mono text-emerald-800 text-xs">
                            ৳ {summaryMetrics.totalAmount.toLocaleString('en-US')}
                          </td>
                        );
                      }
                      if (idx === 0) {
                        return (
                          <td key={col.id} className="p-2.5 text-xs text-slate-700">
                            Total Filtered ({sortedVouchers.length} items)
                          </td>
                        );
                      }
                      return <td key={col.id} className="p-2.5"></td>;
                    }
                  )}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};
