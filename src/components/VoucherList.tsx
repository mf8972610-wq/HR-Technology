import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Printer, 
  Edit3, 
  Trash2, 
  ArrowUpDown, 
  CheckCircle2, 
  Clock, 
  FileText,
  Building2,
  Calendar,
  Wallet,
  X,
  RotateCcw,
  FileDown,
  FileSpreadsheet,
  CheckSquare,
  Square,
  Calculator,
  PieChart as PieChartIcon,
  Camera
} from 'lucide-react';
import { ExpenseVoucher, AccountHeadItem } from '../types';
import { exportVouchersToPdf } from '../utils/pdfExport';
import { VoucherCategorySummaryChart } from './VoucherCategorySummaryChart';
import { ReceiptImageViewerModal } from './ReceiptImageViewerModal';

interface VoucherListProps {
  vouchers: ExpenseVoucher[];
  accountHeads: AccountHeadItem[];
  selectedVoucherId: string | null;
  onSelectVoucher: (id: string) => void;
  onEditVoucher: (voucher: ExpenseVoucher) => void;
  onDeleteVoucher: (id: string) => void;
  onPrintVoucher: (voucher: ExpenseVoucher) => void;
  onAddNew: () => void;
  activeDatabaseName: string;
  onExportCsv?: () => void;
  onExportPdf?: () => void;
  onNotify?: (msg: string) => void;
  // Batch Operations
  onBatchDelete?: (ids: string[]) => void;
  onBatchPrint?: (vouchers: ExpenseVoucher[]) => void;
  selectedBatchIds?: string[];
  onSelectedBatchIdsChange?: (ids: string[]) => void;
}

export const VoucherList: React.FC<VoucherListProps> = ({
  vouchers,
  accountHeads,
  selectedVoucherId,
  onSelectVoucher,
  onEditVoucher,
  onDeleteVoucher,
  onPrintVoucher,
  onAddNew,
  activeDatabaseName,
  onExportCsv,
  onExportPdf,
  onNotify,
  onBatchDelete,
  onBatchPrint,
  selectedBatchIds,
  onSelectedBatchIdsChange,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  type SearchFilterTarget = 'all' | 'customer_paidTo' | 'referenceNo';
  const [searchTarget, setSearchTarget] = useState<SearchFilterTarget>('all');
  const [selectedHead, setSelectedHead] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedMode, setSelectedMode] = useState('ALL');
  const [sortField, setSortField] = useState<keyof ExpenseVoucher>('date');
  const [sortAsc, setSortAsc] = useState(false);

  // Date Range Picker state for issue date filtering
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [datePreset, setDatePreset] = useState('all');

  // Physical receipt photo preview modal state
  const [viewReceiptVoucher, setViewReceiptVoucher] = useState<ExpenseVoucher | null>(null);

  // Checkbox multi-selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set(selectedBatchIds || []));
  const [lastClickedIndex, setLastClickedIndex] = useState<number | null>(null);
  const headerCheckboxRef = useRef<HTMLInputElement>(null);

  // Sync external selectedBatchIds if provided
  useEffect(() => {
    if (selectedBatchIds) {
      setSelectedIds(new Set(selectedBatchIds));
    }
  }, [selectedBatchIds]);

  const updateSelectedIds = (newSet: Set<string>) => {
    setSelectedIds(newSet);
    if (onSelectedBatchIdsChange) {
      onSelectedBatchIdsChange(Array.from(newSet));
    }
  };

  // Helper to normalize any date representation to standard YYYY-MM-DD for comparison
  const normalizeVoucherDate = (dateStr: string): string => {
    if (!dateStr) return '';
    const trimmed = dateStr.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
      return trimmed.slice(0, 10);
    }
    const parts = trimmed.split(/[/.-]/);
    if (parts.length === 3 && parts[2].length === 4) {
      const d = parts[0].padStart(2, '0');
      const m = parts[1].padStart(2, '0');
      const y = parts[2];
      return `${y}-${m}-${d}`;
    }
    const d = new Date(trimmed);
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
    return trimmed;
  };

  // Quick Date Preset handler
  const handleApplyDatePreset = (preset: string) => {
    setDatePreset(preset);
    const now = new Date();
    const formatYMD = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    if (preset === 'all') {
      setStartDate('');
      setEndDate('');
      return;
    }

    if (preset === 'today') {
      const todayStr = formatYMD(now);
      setStartDate(todayStr);
      setEndDate(todayStr);
      return;
    }

    if (preset === 'yesterday') {
      const yest = new Date(now);
      yest.setDate(yest.getDate() - 1);
      const yestStr = formatYMD(yest);
      setStartDate(yestStr);
      setEndDate(yestStr);
      return;
    }

    if (preset === 'this_week') {
      const curr = new Date(now);
      const day = curr.getDay();
      const diffToMonday = curr.getDate() - (day === 0 ? 6 : day - 1);
      const monday = new Date(curr.setDate(diffToMonday));
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      setStartDate(formatYMD(monday));
      setEndDate(formatYMD(sunday));
      return;
    }

    if (preset === 'this_month') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setStartDate(formatYMD(firstDay));
      setEndDate(formatYMD(lastDay));
      return;
    }

    if (preset === 'last_month') {
      const firstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth(), 0);
      setStartDate(formatYMD(firstDay));
      setEndDate(formatYMD(lastDay));
      return;
    }

    if (preset === 'last_30_days') {
      const past = new Date(now);
      past.setDate(past.getDate() - 30);
      setStartDate(formatYMD(past));
      setEndDate(formatYMD(now));
      return;
    }

    if (preset === 'this_year') {
      const firstDay = new Date(now.getFullYear(), 0, 1);
      const lastDay = new Date(now.getFullYear(), 11, 31);
      setStartDate(formatYMD(firstDay));
      setEndDate(formatYMD(lastDay));
      return;
    }
  };

  const handleStartDateChange = (val: string) => {
    setStartDate(val);
    setDatePreset('custom');
  };

  const handleEndDateChange = (val: string) => {
    setEndDate(val);
    setDatePreset('custom');
  };

  const handleClearDateRange = () => {
    setStartDate('');
    setEndDate('');
    setDatePreset('all');
  };

  // Filter vouchers by database, search (customer name, reference number, paid-to, voucher no, remarks), issue date range, and dropdowns in real-time
  const filteredVouchers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return vouchers
      .filter((v) => {
        const matchesDb = !v.databaseName || v.databaseName === activeDatabaseName;

        // Search filtering: customer name, reference number, or paid-to fields
        let matchesSearch = true;
        if (query) {
          const paidToVal = (v.paidTo || '').toLowerCase();
          const customerVal = (v.customerName || (v as any).customer || '').toLowerCase();
          const refVal = (v.referenceNo || '').toLowerCase();
          const vchNoVal = (v.voucherNo || '').toLowerCase();
          const remarksVal = (v.remarks || '').toLowerCase();

          const matchesCustomerOrPaidTo = paidToVal.includes(query) || customerVal.includes(query);
          const matchesRef = refVal.includes(query);
          const matchesVchNo = vchNoVal.includes(query);
          const matchesRemarks = remarksVal.includes(query);

          if (searchTarget === 'customer_paidTo') {
            matchesSearch = matchesCustomerOrPaidTo;
          } else if (searchTarget === 'referenceNo') {
            matchesSearch = matchesRef;
          } else {
            // 'all': customer name, reference number, paid-to fields, voucher number, or remarks
            matchesSearch = matchesCustomerOrPaidTo || matchesRef || matchesVchNo || matchesRemarks;
          }
        }

        const matchesHead = selectedHead === 'ALL' || v.accountHead === selectedHead;
        const matchesCategory = selectedCategory === 'ALL' || v.category === selectedCategory;
        const matchesMode = selectedMode === 'ALL' || v.paymentMode === selectedMode;

        // Date range filtering on voucher issue date
        let matchesDateRange = true;
        if (startDate || endDate) {
          const vDate = normalizeVoucherDate(v.date);
          if (vDate) {
            if (startDate && vDate < startDate) {
              matchesDateRange = false;
            }
            if (endDate && vDate > endDate) {
              matchesDateRange = false;
            }
          }
        }

        return matchesDb && matchesSearch && matchesHead && matchesCategory && matchesMode && matchesDateRange;
      })
      .sort((a, b) => {
        let valA = a[sortField] ?? '';
        let valB = b[sortField] ?? '';

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortAsc ? valA - valB : valB - valA;
        }
        return sortAsc
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
  }, [vouchers, activeDatabaseName, searchTerm, searchTarget, selectedHead, selectedCategory, selectedMode, startDate, endDate, sortField, sortAsc]);

  // Totals calculations
  const totalAmount = useMemo(() => {
    return filteredVouchers.reduce((sum, v) => sum + v.amount, 0);
  }, [filteredVouchers]);

  const cashTotal = useMemo(() => {
    return filteredVouchers
      .filter((v) => v.paymentMode === 'Cash')
      .reduce((sum, v) => sum + v.amount, 0);
  }, [filteredVouchers]);

  const bankTotal = useMemo(() => {
    return filteredVouchers
      .filter((v) => v.paymentMode === 'Bank Transfer' || v.paymentMode === 'Cheque')
      .reduce((sum, v) => sum + v.amount, 0);
  }, [filteredVouchers]);

  const avgAmount = useMemo(() => {
    return filteredVouchers.length > 0 ? Math.round(totalAmount / filteredVouchers.length) : 0;
  }, [filteredVouchers, totalAmount]);

  const totalDbVouchers = useMemo(() => {
    return vouchers.filter((v) => !v.databaseName || v.databaseName === activeDatabaseName).length;
  }, [vouchers, activeDatabaseName]);

  // Vouchers matching current search, database, date range, account head, and payment mode (for category distribution pie chart)
  const categoryChartVouchers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return vouchers.filter((v) => {
      const matchesDb = !v.databaseName || v.databaseName === activeDatabaseName;

      let matchesSearch = true;
      if (query) {
        const paidToVal = (v.paidTo || '').toLowerCase();
        const customerVal = (v.customerName || (v as any).customer || '').toLowerCase();
        const refVal = (v.referenceNo || '').toLowerCase();
        const vchNoVal = (v.voucherNo || '').toLowerCase();
        const remarksVal = (v.remarks || '').toLowerCase();

        const matchesCustomerOrPaidTo = paidToVal.includes(query) || customerVal.includes(query);
        const matchesRef = refVal.includes(query);
        const matchesVchNo = vchNoVal.includes(query);
        const matchesRemarks = remarksVal.includes(query);

        if (searchTarget === 'customer_paidTo') {
          matchesSearch = matchesCustomerOrPaidTo;
        } else if (searchTarget === 'referenceNo') {
          matchesSearch = matchesRef;
        } else {
          matchesSearch = matchesCustomerOrPaidTo || matchesRef || matchesVchNo || matchesRemarks;
        }
      }

      const matchesHead = selectedHead === 'ALL' || v.accountHead === selectedHead;
      const matchesMode = selectedMode === 'ALL' || v.paymentMode === selectedMode;

      let matchesDateRange = true;
      if (startDate || endDate) {
        const vDate = normalizeVoucherDate(v.date);
        if (vDate) {
          if (startDate && vDate < startDate) {
            matchesDateRange = false;
          }
          if (endDate && vDate > endDate) {
            matchesDateRange = false;
          }
        }
      }

      return matchesDb && matchesSearch && matchesHead && matchesMode && matchesDateRange;
    });
  }, [vouchers, activeDatabaseName, searchTerm, searchTarget, selectedHead, selectedMode, startDate, endDate]);

  const categoryChartTotalAmount = useMemo(() => {
    return categoryChartVouchers.reduce((sum, v) => sum + v.amount, 0);
  }, [categoryChartVouchers]);

  const isFiltered = useMemo(() => {
    return (
      searchTerm.trim() !== '' ||
      selectedHead !== 'ALL' ||
      selectedCategory !== 'ALL' ||
      selectedMode !== 'ALL' ||
      startDate !== '' ||
      endDate !== ''
    );
  }, [searchTerm, selectedHead, selectedCategory, selectedMode, startDate, endDate]);

  const handleSort = (field: keyof ExpenseVoucher) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
  };

  // Multi-selection calculations
  const isAllSelected = filteredVouchers.length > 0 && filteredVouchers.every((v) => selectedIds.has(v.id));
  const isSomeSelected = filteredVouchers.some((v) => selectedIds.has(v.id)) && !isAllSelected;

  useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = isSomeSelected;
    }
  }, [isSomeSelected]);

  // Selected vouchers list and total calculation
  const selectedVouchersList = useMemo(() => {
    return vouchers.filter((v) => selectedIds.has(v.id));
  }, [vouchers, selectedIds]);

  const selectedTotalAmount = useMemo(() => {
    return selectedVouchersList.reduce((sum, v) => sum + v.amount, 0);
  }, [selectedVouchersList]);

  // Toggle select all filtered vouchers
  const handleToggleSelectAll = () => {
    const next = new Set<string>(selectedIds);
    if (isAllSelected) {
      filteredVouchers.forEach((v) => next.delete(v.id));
    } else {
      filteredVouchers.forEach((v) => next.add(v.id));
    }
    updateSelectedIds(next);
  };

  // Toggle single row with Shift+Click range support
  const handleToggleRow = (id: string, index: number, event: React.MouseEvent<HTMLInputElement>) => {
    event.stopPropagation();
    const next = new Set<string>(selectedIds);

    if (event.shiftKey && lastClickedIndex !== null) {
      const start = Math.min(lastClickedIndex, index);
      const end = Math.max(lastClickedIndex, index);
      const shouldSelect = !selectedIds.has(id);
      for (let i = start; i <= end; i++) {
        const item = filteredVouchers[i];
        if (item) {
          if (shouldSelect) next.add(item.id);
          else next.delete(item.id);
        }
      }
    } else {
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      setLastClickedIndex(index);
    }

    updateSelectedIds(next);
  };

  // Clear all selections
  const handleClearSelection = () => {
    updateSelectedIds(new Set<string>());
    setLastClickedIndex(null);
  };

  // Batch Operation: Delete Selected
  const handleBatchDelete = () => {
    if (selectedIds.size === 0) return;
    const count = selectedIds.size;
    const ids = Array.from(selectedIds);

    if (onBatchDelete) {
      onBatchDelete(ids);
      handleClearSelection();
      return;
    }

    // Fallback confirmation and per-item delete
    // Removed window.confirm because it is blocked in sandboxed iframes
    ids.forEach((id) => onDeleteVoucher(id));
    handleClearSelection();
    if (onNotify) {
      onNotify(`Deleted ${count} voucher${count > 1 ? 's' : ''}.`);
    }
  };

  // Batch Operation: Print Selected
  const handleBatchPrint = () => {
    if (selectedVouchersList.length === 0) return;

    if (onBatchPrint) {
      onBatchPrint(selectedVouchersList);
      return;
    }

    // Fallback if only 1 voucher selected
    if (selectedVouchersList.length === 1) {
      onPrintVoucher(selectedVouchersList[0]);
    } else {
      exportVouchersToPdf({
        vouchers: selectedVouchersList,
        databaseName: activeDatabaseName,
        filterInfo: {
          searchTerm: `Batch Selection (${selectedVouchersList.length} items)`,
        },
      });
      if (onNotify) {
        onNotify(`Prepared print PDF for ${selectedVouchersList.length} selected vouchers.`);
      }
    }
  };

  // Batch Operation: Export Selected to PDF
  const handleBatchExportPdf = () => {
    if (selectedVouchersList.length === 0) return;
    const success = exportVouchersToPdf({
      vouchers: selectedVouchersList,
      databaseName: activeDatabaseName,
      filterInfo: {
        searchTerm: `Selected Vouchers (${selectedVouchersList.length} records)`,
      },
    });
    if (success && onNotify) {
      onNotify(`Exported ${selectedVouchersList.length} selected vouchers to PDF.`);
    }
  };

  // Batch Operation: Export Selected to CSV
  const handleBatchExportCsv = () => {
    if (selectedVouchersList.length === 0) return;

    const headers = [
      'Voucher No',
      'Date',
      'Account Head',
      'Category',
      'Paid To',
      'Payment Mode',
      'Amount',
      'Remarks',
      'Reference No',
      'Approved By',
      'Database',
    ];

    const rows = selectedVouchersList.map((v) => [
      `"${v.voucherNo}"`,
      `"${v.date}"`,
      `"${v.accountHead}"`,
      `"${v.category}"`,
      `"${v.paidTo}"`,
      `"${v.paymentMode}"`,
      v.amount,
      `"${(v.remarks || '').replace(/"/g, '""')}"`,
      `"${v.referenceNo || ''}"`,
      `"${v.approvedBy}"`,
      `"${v.databaseName}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Selected_Vouchers_${selectedVouchersList.length}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (onNotify) {
      onNotify(`Exported ${selectedVouchersList.length} selected vouchers to CSV.`);
    }
  };

  // Export filtered vouchers to print-ready PDF document
  const handleExportPdf = () => {
    if (filteredVouchers.length === 0) {
      alert('No vouchers available to export.');
      return;
    }
    const dateRangeStr =
      startDate && endDate
        ? `${startDate} to ${endDate}`
        : startDate
        ? `From ${startDate}`
        : endDate
        ? `Until ${endDate}`
        : undefined;

    const success = exportVouchersToPdf({
      vouchers: filteredVouchers,
      databaseName: activeDatabaseName,
      filterInfo: {
        searchTerm: searchTerm.trim() || undefined,
        accountHead: selectedHead !== 'ALL' ? selectedHead : undefined,
        paymentMode: selectedMode !== 'ALL' ? selectedMode : undefined,
        dateRange: dateRangeStr,
      },
    });
    if (success && onNotify) {
      onNotify(`Exported ${filteredVouchers.length} vouchers to print-ready PDF.`);
    }
  };

  // Export filtered vouchers to CSV spreadsheet
  const handleExportCsvInternal = () => {
    if (onExportCsv) {
      onExportCsv();
      return;
    }
    if (filteredVouchers.length === 0) {
      alert('No vouchers available to export.');
      return;
    }

    const headers = [
      'Voucher No',
      'Date',
      'Account Head',
      'Category',
      'Paid To',
      'Payment Mode',
      'Amount',
      'Remarks',
      'Reference No',
      'Approved By',
      'Database',
    ];

    const rows = filteredVouchers.map((v) => [
      `"${v.voucherNo}"`,
      `"${v.date}"`,
      `"${v.accountHead}"`,
      `"${v.category}"`,
      `"${v.paidTo}"`,
      `"${v.paymentMode}"`,
      v.amount,
      `"${(v.remarks || '').replace(/"/g, '""')}"`,
      `"${v.referenceNo || ''}"`,
      `"${v.approvedBy}"`,
      `"${v.databaseName}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Expense_Vouchers_${activeDatabaseName}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (onNotify) {
      onNotify(`Exported ${filteredVouchers.length} vouchers to CSV.`);
    }
  };

  // Helper to highlight matching text in search results
  const renderHighlightedText = (text: string | undefined, query: string) => {
    if (!text) return null;
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return <span>{text}</span>;

    const parts = text.split(new RegExp(`(${trimmedQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === trimmedQuery.toLowerCase() ? (
            <mark key={i} className="bg-amber-200 text-slate-900 rounded-2xs px-0.5 font-semibold">
              {part}
            </mark>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  };

  return (
    <div id="voucher-list-container" className="flex-1 flex flex-col bg-white overflow-hidden text-xs">
      {/* DevExpress Grid Filter & Global Search Bar */}
      <div id="voucher-grid-toolbar" className="bg-slate-100 border-b border-slate-300 p-2 flex flex-wrap items-center justify-between gap-2 select-none">
        <div className="flex items-center flex-wrap gap-2 flex-1 min-w-[320px]">
          {/* Global Search box: Customer Name, Reference Number, or Paid-To */}
          <div id="global-voucher-search-wrapper" className="relative flex-1 max-w-md group flex items-center">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-2.5 top-2 text-slate-400 group-focus-within:text-blue-600 transition-colors pointer-events-none" />
              <input
                id="global-voucher-search-input"
                type="text"
                placeholder={
                  searchTarget === 'customer_paidTo'
                    ? 'Search by Customer / Paid-To name...'
                    : searchTarget === 'referenceNo'
                    ? 'Search by Reference No (e.g. INV-102)...'
                    : 'Search by Customer, Ref No, or Paid-To...'
                }
                aria-label="Filter vouchers by customer name, reference number, or paid-to"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    handleClearSearch();
                  }
                }}
                className="w-full bg-white hover:bg-slate-50 border border-slate-300 hover:border-blue-400 rounded-l-sm pl-8 pr-8 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 shadow-2xs transition-all"
              />
              {searchTerm && (
                <button
                  id="clear-global-search-btn"
                  type="button"
                  onClick={handleClearSearch}
                  title="Clear search (Esc)"
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1.5 text-slate-400 hover:text-rose-600 p-0.5 rounded-sm hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Target Field Filter Selector */}
            <select
              id="voucher-search-field-target-select"
              value={searchTarget}
              onChange={(e) => setSearchTarget(e.target.value as SearchFilterTarget)}
              title="Filter scope: All Fields, Customer / Paid-To, or Reference Number"
              className="bg-slate-100 hover:bg-slate-200 border border-l-0 border-slate-300 rounded-r-sm px-2 py-1.5 text-[11px] font-medium text-slate-700 focus:outline-none focus:border-blue-600 cursor-pointer h-[29px]"
            >
              <option value="all">All Fields</option>
              <option value="customer_paidTo">Customer / Paid-To</option>
              <option value="referenceNo">Reference No</option>
            </select>
          </div>

          {/* Real-time search indicator badge */}
          {searchTerm.trim() && (
            <div
              id="search-match-count-badge"
              className="hidden md:flex items-center gap-1 px-2 py-1 rounded bg-blue-50 border border-blue-200 text-[11px] text-blue-700 font-medium whitespace-nowrap"
            >
              <span>{filteredVouchers.length} matching</span>
            </div>
          )}

          {/* Account Head Filter (33 Heads) */}
          <select
            id="filter-account-head-select"
            value={selectedHead}
            onChange={(e) => setSelectedHead(e.target.value)}
            className="bg-white border border-slate-300 rounded px-2 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs max-w-[190px]"
          >
            <option value="ALL">All Account Heads (সকল খাত)</option>
            {accountHeads.map((head) => (
              <option key={head.id} value={head.name}>
                {head.name}
              </option>
            ))}
          </select>

          {/* Payment Mode Filter */}
          <select
            id="filter-payment-mode-select"
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value)}
            className="bg-white border border-slate-300 rounded px-2 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs"
          >
            <option value="ALL">All Modes</option>
            <option value="Cash">Cash (নগদ)</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Cheque">Cheque (চেক)</option>
            <option value="bKash/MFS">bKash/MFS</option>
          </select>

          {/* Date Range Picker (Start Date & End Date) */}
          <div
            id="voucher-date-range-filter-picker"
            className="flex items-center bg-white border border-slate-300 rounded px-2 py-0.5 shadow-2xs gap-1.5 h-[29px]"
            title="Filter vouchers by issue date range"
          >
            <div className="flex items-center gap-1 text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="text-[11px] font-medium text-slate-700 whitespace-nowrap">Date:</span>
            </div>

            <div className="flex items-center gap-1">
              <input
                id="voucher-filter-start-date"
                type="date"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                title="Start Date (Issue Date from)"
                aria-label="Filter vouchers from start date"
                className="bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 focus:border-blue-500 rounded px-1.5 py-0.5 text-xs text-slate-700 font-mono focus:outline-none cursor-pointer h-[23px]"
              />
              <span className="text-slate-400 text-[11px] font-medium select-none">to</span>
              <input
                id="voucher-filter-end-date"
                type="date"
                value={endDate}
                onChange={(e) => handleEndDateChange(e.target.value)}
                title="End Date (Issue Date to)"
                aria-label="Filter vouchers up to end date"
                min={startDate || undefined}
                className="bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 focus:border-blue-500 rounded px-1.5 py-0.5 text-xs text-slate-700 font-mono focus:outline-none cursor-pointer h-[23px]"
              />
            </div>

            {/* Quick Preset Selector */}
            <select
              id="voucher-date-preset-select"
              value={datePreset}
              onChange={(e) => handleApplyDatePreset(e.target.value)}
              title="Quick date range presets"
              aria-label="Quick date range presets"
              className="bg-transparent border-l border-slate-200 text-[11px] font-medium text-slate-600 hover:text-blue-700 focus:outline-none cursor-pointer py-0.5 pl-1.5 pr-0.5"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="this_week">This Week</option>
              <option value="this_month">This Month</option>
              <option value="last_month">Last Month</option>
              <option value="last_30_days">Last 30 Days</option>
              <option value="this_year">This Year</option>
              {datePreset === 'custom' && <option value="custom">Custom</option>}
            </select>

            {/* Clear date filter button */}
            {(startDate || endDate) && (
              <button
                id="clear-voucher-date-range-btn"
                type="button"
                onClick={handleClearDateRange}
                title="Clear date range filter"
                aria-label="Clear date range filter"
                className="text-slate-400 hover:text-rose-600 p-0.5 rounded hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Action buttons, export tools & active DB tag */}
        <div className="flex items-center gap-2">
          <div className="text-[11px] text-slate-500 hidden xl:inline">
            Showing <strong className="text-slate-800">{filteredVouchers.length}</strong> vouchers
          </div>

          {/* Export Actions: PDF & CSV */}
          <div className="flex items-center gap-1.5 border-l border-slate-300 pl-2">
            <button
              id="export-vouchers-pdf-btn"
              onClick={handleExportPdf}
              className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 hover:text-rose-700 px-2.5 py-1.5 rounded font-medium shadow-2xs flex items-center gap-1.5 transition-colors group cursor-pointer"
              title="Export displayed vouchers as print-ready PDF document"
            >
              <FileDown className="w-3.5 h-3.5 text-rose-600 group-hover:scale-110 transition-transform" />
              <span className="font-semibold">Export to PDF</span>
            </button>

            <button
              id="export-vouchers-csv-btn"
              onClick={handleExportCsvInternal}
              className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 hover:text-emerald-700 px-2.5 py-1.5 rounded font-medium shadow-2xs flex items-center gap-1.5 transition-colors group cursor-pointer"
              title="Export vouchers to CSV spreadsheet"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Export</span>
              <span>CSV</span>
            </button>
          </div>

          <button
            id="create-new-voucher-btn"
            onClick={onAddNew}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded font-medium shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>+ New Voucher</span>
          </button>
        </div>
      </div>

      {/* Batch Operations Bar (DevExpress multi-selection action ribbon) */}
      {selectedIds.size > 0 && (
        <div
          id="batch-operations-bar"
          className="bg-slate-900 text-white px-3 py-1.5 flex flex-wrap items-center justify-between gap-3 shadow-md select-none border-b border-blue-500/40"
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="bg-blue-600 text-white font-bold px-2 py-0.5 rounded text-[11px] font-mono shadow-xs">
                {selectedIds.size}
              </span>
              <span className="font-semibold text-xs text-white">
                {selectedIds.size === 1 ? '1 Voucher Selected' : `${selectedIds.size} Vouchers Selected`}
              </span>
            </div>
            <span className="text-slate-600">|</span>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-300">Selected Amount:</span>
              <span className="font-mono font-bold text-emerald-400 text-xs">
                ৳ {selectedTotalAmount.toLocaleString('en-US')}.00
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Batch Print Selected */}
            <button
              id="batch-print-selected-btn"
              onClick={handleBatchPrint}
              className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              title="Print all selected vouchers"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Selected ({selectedIds.size})</span>
            </button>

            {/* Batch Delete Selected */}
            <button
              id="batch-delete-selected-btn"
              onClick={handleBatchDelete}
              className="bg-rose-600 hover:bg-rose-500 text-white px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              title="Delete all selected vouchers"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected ({selectedIds.size})</span>
            </button>

            {/* Batch Export PDF Statement */}
            <button
              id="batch-export-pdf-btn"
              onClick={handleBatchExportPdf}
              className="bg-slate-800 hover:bg-slate-700 text-slate-100 hover:text-white px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer"
              title="Export selected vouchers as PDF Statement"
            >
              <FileDown className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">PDF Statement</span>
            </button>

            {/* Batch Export CSV */}
            <button
              id="batch-export-csv-btn"
              onClick={handleBatchExportCsv}
              className="bg-slate-800 hover:bg-slate-700 text-slate-100 hover:text-white px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer"
              title="Export selected vouchers as CSV"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">CSV</span>
            </button>

            {/* Clear Selection */}
            <button
              id="batch-clear-selection-btn"
              onClick={handleClearSelection}
              className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors cursor-pointer"
              title="Deselect all (Clear selection)"
              aria-label="Clear batch selection"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Filtered Vouchers Summary Bar */}
      <div
        id="voucher-filter-summary-bar"
        className="bg-slate-100/90 border-b border-slate-300 px-3 py-1.5 flex flex-wrap items-center justify-between text-xs text-slate-700 select-none shadow-2xs gap-2 shrink-0"
      >
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Summary Label & Icon */}
          <div className="flex items-center gap-1.5 font-semibold text-slate-800">
            <Calculator className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
              Summary:
            </span>
          </div>

          {/* Filtered Count Badge */}
          <div
            id="summary-filtered-count-badge"
            className="flex items-center gap-1.5 bg-white border border-slate-300 px-2 py-0.5 rounded shadow-2xs"
            title="Total number of vouchers matching the current search and filters"
          >
            <span className="text-slate-500 text-[11px]">Filtered Count:</span>
            <span id="summary-filtered-count" className="font-bold text-slate-900 font-mono">
              {filteredVouchers.length}
            </span>
            {isFiltered && (
              <span className="text-[10px] text-slate-400 font-normal">
                of {totalDbVouchers}
              </span>
            )}
            <span className="text-[10px] text-slate-500">vouchers</span>
          </div>

          {/* Total Sum Badge */}
          <div
            id="summary-filtered-total-amount-badge"
            className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 rounded shadow-2xs text-emerald-950"
            title="Sum total amount of all currently filtered vouchers"
          >
            <span className="text-emerald-800 text-[11px] font-semibold">Total Sum:</span>
            <span
              id="summary-filtered-total-amount"
              className="font-bold font-mono text-xs text-emerald-700"
            >
              ৳ {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          {/* Breakdown Chips: Cash & Bank/Cheque */}
          <div className="hidden md:flex items-center gap-1.5 text-[11px]">
            <span
              className="flex items-center gap-1 bg-white border border-slate-200 px-2 py-0.5 rounded shadow-2xs"
              title="Total Cash spent in filtered set"
            >
              <span className="text-slate-400 text-[10px]">Cash:</span>
              <span className="font-semibold text-slate-800 font-mono">
                ৳ {cashTotal.toLocaleString('en-US')}
              </span>
            </span>

            <span
              className="flex items-center gap-1 bg-white border border-slate-200 px-2 py-0.5 rounded shadow-2xs"
              title="Total Bank Transfer & Cheque spent in filtered set"
            >
              <span className="text-slate-400 text-[10px]">Bank/Cheque:</span>
              <span className="font-semibold text-slate-800 font-mono">
                ৳ {bankTotal.toLocaleString('en-US')}
              </span>
            </span>

            {filteredVouchers.length > 0 && (
              <span
                className="hidden xl:flex items-center gap-1 bg-white border border-slate-200 px-2 py-0.5 rounded shadow-2xs"
                title="Average amount per voucher"
              >
                <span className="text-slate-400 text-[10px]">Avg/Voucher:</span>
                <span className="font-semibold text-slate-800 font-mono">
                  ৳ {avgAmount.toLocaleString('en-US')}
                </span>
              </span>
            )}

            {/* Quick button to toggle category pie chart summary */}
            <button
              id="summary-toggle-category-chart-btn"
              type="button"
              onClick={() => {
                const btn = document.getElementById('toggle-category-chart-btn');
                if (btn) btn.click();
              }}
              className="hidden sm:flex items-center gap-1 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 hover:text-blue-700 px-2 py-0.5 rounded shadow-2xs text-[11px] font-medium cursor-pointer transition-colors"
              title="Toggle Expense Category Distribution Pie Chart"
            >
              <PieChartIcon className="w-3 h-3 text-blue-600" />
              <span>Category Pie Chart</span>
            </button>
          </div>
        </div>

        {/* Right Status / Filter Reset Indicator */}
        <div className="flex items-center gap-2">
          {/* Active Category Filter Badge */}
          {selectedCategory !== 'ALL' && (
            <div
              id="active-category-filter-badge"
              className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 text-blue-800 px-2 py-0.5 rounded shadow-2xs text-[11px]"
              title="Active Category Filter"
            >
              <PieChartIcon className="w-3 h-3 text-blue-600" />
              <span>Category: <strong>{selectedCategory}</strong></span>
              <button
                id="summary-clear-category-btn"
                type="button"
                onClick={() => setSelectedCategory('ALL')}
                className="text-blue-400 hover:text-rose-600 ml-0.5 cursor-pointer"
                title="Clear Category filter"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {(startDate || endDate) && (
            <div
              id="active-date-range-badge"
              className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 text-blue-800 px-2 py-0.5 rounded shadow-2xs text-[11px] font-mono"
              title="Active Issue Date Filter"
            >
              <Calendar className="w-3 h-3 text-blue-600" />
              <span>
                {startDate && endDate
                  ? `${startDate} ~ ${endDate}`
                  : startDate
                  ? `From ${startDate}`
                  : `Up to ${endDate}`}
              </span>
              <button
                id="summary-clear-date-range-btn"
                onClick={handleClearDateRange}
                className="text-blue-400 hover:text-rose-600 ml-0.5 cursor-pointer"
                title="Clear Date Range filter"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {isFiltered ? (
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-amber-800 bg-amber-100/70 border border-amber-300 px-2 py-0.5 rounded flex items-center gap-1 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span>Filters Active</span>
              </span>
              <button
                id="reset-active-filters-btn"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedHead('ALL');
                  setSelectedCategory('ALL');
                  setSelectedMode('ALL');
                  setStartDate('');
                  setEndDate('');
                  setDatePreset('all');
                }}
                className="text-[11px] text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1 cursor-pointer font-medium"
                title="Reset all filters and search query"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <span className="text-[10px] text-slate-400 hidden sm:inline">
              সকল ভাউচার প্রদর্শিত হচ্ছে (All vouchers displayed)
            </span>
          )}
        </div>
      </div>

      {/* Summary Chart Component: Distribution of Expenses by Category (Pie Chart) */}
      <VoucherCategorySummaryChart
        vouchers={categoryChartVouchers}
        totalAmount={categoryChartTotalAmount}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        activeDatabaseName={activeDatabaseName}
        isFiltered={isFiltered}
      />

      {/* DevExpress Grid Table View */}
      <div className="flex-1 overflow-auto bg-slate-50">
        <table className="w-full border-collapse text-left text-slate-800">
          <thead className="sticky top-0 bg-gradient-to-b from-slate-100 to-slate-200 border-b border-slate-300 text-slate-700 font-semibold text-[11px] select-none shadow-2xs z-10">
            <tr>
              <th className="p-2 border-r border-slate-300 w-9 text-center">
                <input
                  ref={headerCheckboxRef}
                  type="checkbox"
                  id="select-all-vouchers-checkbox"
                  checked={isAllSelected}
                  onChange={handleToggleSelectAll}
                  aria-label="Select all displayed vouchers"
                  title={isAllSelected ? "Deselect all displayed vouchers" : "Select all displayed vouchers"}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
              </th>
              <th className="p-2 border-r border-slate-300 w-10 text-center">#</th>
              <th
                onClick={() => handleSort('voucherNo')}
                className="p-2 border-r border-slate-300 cursor-pointer hover:bg-slate-200"
              >
                <div className="flex items-center gap-1">
                  <span>Voucher No</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort('date')}
                className="p-2 border-r border-slate-300 cursor-pointer hover:bg-slate-200 w-28"
              >
                <div className="flex items-center gap-1">
                  <span>Date</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort('accountHead')}
                className="p-2 border-r border-slate-300 cursor-pointer hover:bg-slate-200"
              >
                <div className="flex items-center gap-1">
                  <span>Account Head (খরচের খাত)</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort('paidTo')}
                className="p-2 border-r border-slate-300 cursor-pointer hover:bg-slate-200"
              >
                <div className="flex items-center gap-1">
                  <span>Paid To / Payee</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort('paymentMode')}
                className="p-2 border-r border-slate-300 cursor-pointer hover:bg-slate-200 w-24"
              >
                <div className="flex items-center gap-1">
                  <span>Mode</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort('amount')}
                className="p-2 border-r border-slate-300 text-right cursor-pointer hover:bg-slate-200 w-28"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Amount (৳)</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="p-2 border-r border-slate-300">Remarks / Particulars</th>
              <th className="p-2 border-r border-slate-300 w-20 text-center">Status</th>
              <th className="p-2 text-center w-24">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 bg-white">
            {filteredVouchers.length === 0 ? (
              <tr>
                <td colSpan={11} className="p-8 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FileText className="w-8 h-8 text-slate-300" />
                    <p className="text-sm font-medium text-slate-600">
                      {searchTerm.trim() ? 'No vouchers match your search' : 'No vouchers found'}
                    </p>
                    <p className="text-xs text-slate-400 max-w-sm">
                      {searchTerm.trim() ? (
                        <>
                          No results found matching &ldquo;<span className="font-semibold text-slate-600">{searchTerm}</span>&rdquo; in {
                            searchTarget === 'customer_paidTo'
                              ? 'Customer / Paid-To'
                              : searchTarget === 'referenceNo'
                              ? 'Reference Number'
                              : 'Customer, Reference No, or Paid-To'
                          }.
                        </>
                      ) : (startDate || endDate) ? (
                        <>
                          No vouchers found issued between{' '}
                          <span className="font-semibold text-slate-600">
                            {startDate || 'any start date'}
                          </span>{' '}
                          and{' '}
                          <span className="font-semibold text-slate-600">
                            {endDate || 'any end date'}
                          </span>.
                        </>
                      ) : (
                        'Try adjusting your filters or create a new expense voucher.'
                      )}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      {searchTerm.trim() && (
                        <button
                          id="empty-state-clear-search-btn"
                          onClick={handleClearSearch}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer"
                        >
                          Clear Search
                        </button>
                      )}
                      {(startDate || endDate) && (
                        <button
                          id="empty-state-clear-date-btn"
                          onClick={handleClearDateRange}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer"
                        >
                          Clear Date Filter
                        </button>
                      )}
                      <button
                        onClick={onAddNew}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 font-medium transition-colors cursor-pointer"
                      >
                        + Create Voucher
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              filteredVouchers.map((voucher, index) => {
                const isSelected = selectedVoucherId === voucher.id;
                const isChecked = selectedIds.has(voucher.id);
                return (
                  <tr
                    key={voucher.id}
                    id={`voucher-row-${voucher.id}`}
                    onClick={() => onSelectVoucher(voucher.id)}
                    className={`cursor-pointer transition-colors ${
                      isChecked
                        ? isSelected
                          ? 'bg-blue-100/90 text-slate-900 font-medium border-l-4 border-l-blue-600'
                          : 'bg-blue-50/80 hover:bg-blue-100/70 text-slate-900 border-l-4 border-l-blue-500 font-medium'
                        : isSelected
                        ? 'bg-amber-100/70 text-slate-900 font-medium border-l-4 border-l-amber-500'
                        : index % 2 === 0
                        ? 'bg-white hover:bg-slate-50'
                        : 'bg-slate-50/60 hover:bg-slate-100/80'
                    }`}
                  >
                    <td className="p-2 border-r border-slate-200 text-center w-9" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        id={`voucher-checkbox-${voucher.id}`}
                        checked={isChecked}
                        onClick={(e) => handleToggleRow(voucher.id, index, e)}
                        onChange={() => {}}
                        aria-label={`Select voucher ${voucher.voucherNo}`}
                        className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="p-2 border-r border-slate-200 text-center text-slate-400 font-mono text-[10px]">
                      {index + 1}
                    </td>
                    <td className="p-2 border-r border-slate-200 font-mono font-semibold text-blue-700">
                      {renderHighlightedText(voucher.voucherNo, searchTerm)}
                    </td>
                    <td className="p-2 border-r border-slate-200 text-slate-600 font-mono">
                      {voucher.date}
                    </td>
                    <td className="p-2 border-r border-slate-200">
                      <div className="font-medium text-slate-900">{voucher.accountHead}</div>
                      <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                        {voucher.category}
                      </span>
                    </td>
                    <td className="p-2 border-r border-slate-200 text-slate-700 font-medium">
                      {renderHighlightedText(voucher.paidTo || voucher.customerName, searchTerm)}
                      {voucher.customerName && voucher.customerName !== voucher.paidTo && (
                        <div className="text-[10px] text-slate-500 font-normal mt-0.5 flex items-center gap-1">
                          <span className="text-slate-400">Cust:</span>
                          {renderHighlightedText(voucher.customerName, searchTerm)}
                        </div>
                      )}
                    </td>
                    <td className="p-2 border-r border-slate-200">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-medium ${
                          voucher.paymentMode === 'Cash'
                            ? 'bg-emerald-100 text-emerald-800'
                            : voucher.paymentMode === 'Bank Transfer'
                            ? 'bg-blue-100 text-blue-800'
                            : voucher.paymentMode === 'Cheque'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {voucher.paymentMode}
                      </span>
                    </td>
                    <td className="p-2 border-r border-slate-200 text-right font-mono font-bold text-slate-900">
                      ৳ {voucher.amount.toLocaleString('en-US')}
                    </td>
                    <td className="p-2 border-r border-slate-200 text-slate-600 truncate max-w-xs" title={voucher.remarks}>
                      {voucher.receiptImage && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewReceiptVoucher(voucher);
                          }}
                          className="mr-1.5 inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded text-[10px] font-semibold cursor-pointer shadow-2xs transition-colors align-middle"
                          title="Click to view attached physical receipt photo"
                        >
                          <Camera className="w-3 h-3 text-blue-600 shrink-0" />
                          <span>Receipt</span>
                        </button>
                      )}
                      {renderHighlightedText(voucher.remarks, searchTerm)}
                      {voucher.referenceNo && (
                        <span
                          className="text-[10px] text-slate-600 ml-1.5 font-mono bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 inline-flex items-center gap-0.5"
                          title={`Reference / Invoice: ${voucher.referenceNo}`}
                        >
                          <span className="text-slate-400 font-sans">Ref:</span>
                          {renderHighlightedText(voucher.referenceNo, searchTerm)}
                        </span>
                      )}
                    </td>
                    <td className="p-2 border-r border-slate-200 text-center">
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        Approved
                      </span>
                    </td>
                    <td className="p-2 text-center" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => onPrintVoucher(voucher)}
                          title="Print Debit Voucher"
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded border border-transparent hover:border-blue-200"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onEditVoucher(voucher)}
                          title="Edit Voucher"
                          className="p-1 text-amber-600 hover:bg-amber-50 rounded border border-transparent hover:border-amber-200"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteVoucher(voucher.id)}
                          title="Delete Voucher"
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded border border-transparent hover:border-rose-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* DevExpress Grid Summary Footer */}
      <div className="bg-slate-200 border-t border-slate-300 px-3 py-1.5 flex flex-wrap items-center justify-between text-xs font-semibold text-slate-800 select-none shadow-inner">
        <div className="flex items-center gap-4">
          <span className="text-slate-600">
            Total Records: <strong className="text-slate-900">{filteredVouchers.length}</strong>
          </span>
          {selectedIds.size > 0 && (
            <>
              <span className="text-slate-400">|</span>
              <span className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-900 px-2 py-0.5 rounded border border-blue-300 font-medium">
                <CheckSquare className="w-3 h-3 text-blue-700" />
                Selected: <strong className="font-mono">{selectedIds.size}</strong> (৳ {selectedTotalAmount.toLocaleString('en-US')})
              </span>
            </>
          )}
          <span className="text-slate-400">|</span>
          <span className="text-emerald-800">
            Cash Spent: <strong className="font-mono">৳ {cashTotal.toLocaleString('en-US')}</strong>
          </span>
          <span className="text-slate-400">|</span>
          <span className="text-blue-800">
            Bank/Cheque Spent: <strong className="font-mono">৳ {bankTotal.toLocaleString('en-US')}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 px-3 py-1 rounded border border-slate-300">
          <span className="text-slate-600 uppercase tracking-wider text-[10px]">Net Grand Total:</span>
          <span className="text-sm font-mono font-bold text-emerald-700">
            ৳ {totalAmount.toLocaleString('en-US')}
          </span>
        </div>
      </div>

      {/* Full-resolution Receipt Image Lightbox from Voucher List */}
      <ReceiptImageViewerModal
        isOpen={Boolean(viewReceiptVoucher)}
        onClose={() => setViewReceiptVoucher(null)}
        imageUrl={viewReceiptVoucher?.receiptImage || null}
        voucherNo={viewReceiptVoucher?.voucherNo}
        payee={viewReceiptVoucher?.paidTo}
      />
    </div>
  );
};
