import React, { useState, useMemo } from 'react';
import { 
  CreditCard, 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  Printer, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  UserCheck, 
  FileSpreadsheet,
  Download,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { SalaryAdvance, Employee } from '../types';
import { formatTaka } from '../utils/numberToWordsBangla';

interface AdvanceEntriesViewProps {
  advances: SalaryAdvance[];
  employees: Employee[];
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  onAddAdvance: (advance: SalaryAdvance) => void;
  onUpdateAdvance: (advance: SalaryAdvance) => void;
  onDeleteAdvance: (id: string) => void;
  onSyncWithSalarySheet: () => void;
  onGoToSalarySheet: () => void;
}

export const AdvanceEntriesView: React.FC<AdvanceEntriesViewProps> = ({
  advances,
  employees,
  selectedMonth,
  setSelectedMonth,
  onAddAdvance,
  onUpdateAdvance,
  onDeleteAdvance,
  onSyncWithSalarySheet,
  onGoToSalarySheet,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Approved' | 'Pending' | 'Deducted'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAdvance, setEditingAdvance] = useState<SalaryAdvance | null>(null);

  const MONTH_NAMES = [
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december',
  ];

  const normalizeMonthKey = (raw: string): string => {
    const str = (raw || '').trim();
    if (!str) return '';
    if (/^\d{4}-\d{2}/.test(str)) return str.slice(0, 7);
    const parts = str.split(/\s+/);
    if (parts.length >= 2) {
      const mIdx = MONTH_NAMES.indexOf(parts[0].toLowerCase());
      const yr = parts.find((p) => /^\d{4}$/.test(p));
      if (mIdx >= 0 && yr) {
        return `${yr}-${String(mIdx + 1).padStart(2, '0')}`;
      }
    }
    return str.toLowerCase();
  };

  const toInputMonth = (raw: string): string => {
    const key = normalizeMonthKey(raw);
    return /^\d{4}-\d{2}$/.test(key) ? key : new Date().toISOString().slice(0, 7);
  };

  // Form State
  const [employeeId, setEmployeeId] = useState(employees[0]?.id || '');
  const [amount, setAmount] = useState<number>(0);
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [deductionMonth, setDeductionMonth] = useState<string>(() => toInputMonth(selectedMonth));
  const [reason, setReason] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'bKash' | 'Bank Transfer'>('Cash');
  const [approvedBy, setApprovedBy] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const selectedEmployee = useMemo(() => {
    return employees.find((e) => e.id === employeeId) || employees[0];
  }, [employees, employeeId]);

  const selectedMonthKey = normalizeMonthKey(selectedMonth);

  // Filtered advances (matches both "December 2026" and "2026-12" formats)
  const filteredAdvances = useMemo(() => {
    return advances.filter((adv) => {
      const matchesMonth =
        !selectedMonthKey ||
        normalizeMonthKey(adv.deductionMonth) === selectedMonthKey ||
        normalizeMonthKey(adv.month) === selectedMonthKey;
      const matchesSearch =
        adv.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        adv.advanceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (adv.reason || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All' || adv.status === statusFilter;
      return matchesMonth && matchesSearch && matchesStatus;
    });
  }, [advances, selectedMonthKey, searchTerm, statusFilter]);

  // Totals
  const totalAdvancesAmount = useMemo(() => {
    return filteredAdvances.reduce((sum, a) => sum + a.amount, 0);
  }, [filteredAdvances]);

  const totalDeducted = useMemo(() => {
    return filteredAdvances.filter((a) => a.status === 'Deducted').reduce((sum, a) => sum + a.amount, 0);
  }, [filteredAdvances]);

  const handleOpenNewModal = (preselectedEmpId?: string) => {
    setEditingAdvance(null);
    if (preselectedEmpId) {
      setEmployeeId(preselectedEmpId);
    } else if (employees.length > 0) {
      setEmployeeId(employees[0].id);
    }
    setAmount(0);
    setDate(new Date().toISOString().slice(0, 10));
    setDeductionMonth(toInputMonth(selectedMonth));
    setReason('');
    setPaymentMode('Cash');
    setApprovedBy('');
    setNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (adv: SalaryAdvance) => {
    setEditingAdvance(adv);
    setEmployeeId(adv.employeeId);
    setAmount(adv.amount);
    setDate(adv.date);
    setDeductionMonth(toInputMonth(adv.deductionMonth || selectedMonth));
    setReason(adv.reason);
    setPaymentMode(adv.paymentMode);
    setApprovedBy(adv.approvedBy);
    setNotes(adv.notes || '');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((e) => e.id === employeeId) || employees[0];
    const numericAmount = Number(amount);
    if (!emp || !numericAmount || numericAmount <= 0) return;

    const normalizedDeductionMonth = toInputMonth(deductionMonth || selectedMonth);

    if (editingAdvance) {
      onUpdateAdvance({
        ...editingAdvance,
        employeeId: emp.id,
        employeeName: emp.name,
        amount: numericAmount,
        date,
        deductionMonth: normalizedDeductionMonth,
        month: date.slice(0, 7),
        reason: reason.trim() || 'Advance',
        paymentMode,
        approvedBy: approvedBy.trim() || 'Admin',
        notes,
      });
    } else {
      const newAdv: SalaryAdvance = {
        id: `adv-${Date.now()}`,
        advanceNo: `ADV-${date.replace(/-/g, '').slice(0, 6)}-${Math.floor(100 + Math.random() * 900)}`,
        employeeId: emp.id,
        employeeName: emp.name,
        amount: numericAmount,
        date,
        deductionMonth: normalizedDeductionMonth,
        month: date.slice(0, 7),
        reason: reason.trim() || 'Advance',
        paymentMode,
        approvedBy: approvedBy.trim() || 'Admin',
        status: 'Approved',
        receiptVoucherNo: `V-ADV-${Math.floor(1000 + Math.random() * 9000)}`,
        notes,
      };
      onAddAdvance(newAdv);
    }

    setIsModalOpen(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 overflow-y-auto">
      {/* Top Banner / Metrics */}
      <div className="p-4 bg-slate-800/80 border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-rose-400" />
            <span>Employee Advance Entries &amp; Adjustments</span>
          </h2>
          <p className="text-xs text-slate-400">
            Track and deduct salary advances automatically for HR Technology
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-1.5 bg-slate-900/90 px-3 py-1.5 rounded border border-slate-700 text-xs">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Salary Month:</span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent text-white font-mono font-semibold focus:outline-hidden"
            />
          </div>

          <button
            onClick={() => handleOpenNewModal()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded shadow transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>New Advance Entry</span>
          </button>

          <button
            onClick={onSyncWithSalarySheet}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded shadow transition-all active:scale-95"
            title="Recalculate salary sheet advance deductions"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Sync to Salary Sheet</span>
          </button>

          <button
            onClick={onGoToSalarySheet}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 font-medium rounded border border-slate-600 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>View Salary Sheet</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4">
        <div className="bg-slate-800/90 border border-slate-700 p-3 rounded-md shadow-xs">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
            Total Advance This Month
          </span>
          <div className="text-xl font-bold font-mono text-rose-400 mt-1">
            ৳ {formatTaka(totalAdvancesAmount)}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            {filteredAdvances.length} advance entries recorded
          </span>
        </div>

        <div className="bg-slate-800/90 border border-slate-700 p-3 rounded-md shadow-xs">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
            Total Deducted / Adjusted
          </span>
          <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
            ৳ {formatTaka(totalDeducted)}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            Deducted from monthly pay slips
          </span>
        </div>

        <div className="bg-slate-800/90 border border-slate-700 p-3 rounded-md shadow-xs">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
            Staff Taking Advances
          </span>
          <div className="text-xl font-bold font-mono text-amber-300 mt-1">
            {new Set(filteredAdvances.map((a) => a.employeeId)).size} Staff
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            Out of {employees.length} registered employees
          </span>
        </div>

        <div className="bg-slate-800/90 border border-slate-700 p-3 rounded-md shadow-xs">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
            Average Advance Amount
          </span>
          <div className="text-xl font-bold font-mono text-cyan-400 mt-1">
            ৳ {filteredAdvances.length > 0 ? formatTaka(totalAdvancesAmount / filteredAdvances.length) : '0'}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            Per advance disbursement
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
              placeholder="Search by employee name, advance no, or purpose..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-rose-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-xs flex items-center gap-1">
            <Filter className="w-3 h-3" /> Status:
          </span>
          <div className="flex bg-slate-800 rounded border border-slate-700 p-0.5">
            {(['All', 'Approved', 'Deducted', 'Pending'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                  statusFilter === st ? 'bg-rose-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Advance List Table */}
      <div className="flex-1 px-4 pb-4 overflow-x-auto">
        <div className="border border-slate-700 rounded bg-slate-800/60 overflow-hidden shadow-xs">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-800 text-slate-300 border-b border-slate-700 uppercase font-semibold text-[10px] tracking-wider">
              <tr>
                <th className="px-3 py-2.5 text-center">Date</th>
                <th className="px-3 py-2.5">Advance No</th>
                <th className="px-3 py-2.5">Employee Name</th>
                <th className="px-3 py-2.5 text-right">Amount</th>
                <th className="px-3 py-2.5 text-center">Deduct Month</th>
                <th className="px-3 py-2.5">Reason / Purpose</th>
                <th className="px-3 py-2.5 text-center">Mode</th>
                <th className="px-3 py-2.5 text-center">Approved By</th>
                <th className="px-3 py-2.5 text-center">Status</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60">
              {filteredAdvances.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-slate-500 italic">
                    No advance entries found for {selectedMonth}. Click "New Advance Entry" to disburse an advance.
                  </td>
                </tr>
              ) : (
                filteredAdvances.map((adv) => {
                  const emp = employees.find((e) => e.id === adv.employeeId);
                  return (
                    <tr key={adv.id} className="hover:bg-slate-700/40 transition-colors">
                      <td className="px-3 py-2 text-center font-mono text-slate-300">
                        {adv.date}
                      </td>
                      <td className="px-3 py-2 font-mono font-medium text-amber-400">
                        {adv.advanceNo}
                      </td>
                      <td className="px-3 py-2">
                        <div className="font-semibold text-white">{adv.employeeName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {emp ? `${emp.empId} • ${emp.designation.split('(')[0]}` : ''}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-bold text-rose-400 text-sm">
                        ৳ {formatTaka(adv.amount)}
                      </td>
                      <td className="px-3 py-2 text-center font-mono text-slate-300">
                        <span className="bg-slate-700 px-2 py-0.5 rounded text-[11px]">
                          {adv.deductionMonth}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-slate-300 max-w-[200px] truncate" title={adv.reason}>
                        {adv.reason}
                        {adv.notes && (
                          <div className="text-[10px] text-slate-400 italic truncate">
                            {adv.notes}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                          adv.paymentMode === 'bKash' ? 'bg-pink-900/60 text-pink-300 border border-pink-700' :
                          adv.paymentMode === 'Bank Transfer' ? 'bg-blue-900/60 text-blue-300 border border-blue-700' :
                          'bg-emerald-900/60 text-emerald-300 border border-emerald-700'
                        }`}>
                          {adv.paymentMode}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-center text-slate-300 text-[11px]">
                        {adv.approvedBy}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          adv.status === 'Deducted' ? 'bg-emerald-950 text-emerald-400 border border-emerald-700' :
                          adv.status === 'Approved' ? 'bg-amber-950 text-amber-300 border border-amber-700' :
                          'bg-slate-700 text-slate-300'
                        }`}>
                          {adv.status}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditModal(adv)}
                            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700"
                            title="Edit Advance"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteAdvance(adv.id)}
                            className="p-1 rounded text-rose-400 hover:text-rose-200 hover:bg-rose-900/50"
                            title="Delete Advance"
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
      </div>

      {/* New / Edit Advance Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-2xl w-full max-w-lg overflow-hidden text-slate-100 flex flex-col">
            <div className="flex items-center justify-between p-4 bg-slate-800 border-b border-slate-700">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-rose-400" />
                <span>{editingAdvance ? 'Edit Salary Advance' : 'Disburse Salary Advance'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
              {/* Employee Selector */}
              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Select Employee *
                </label>
                <select
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-slate-100 focus:outline-hidden focus:border-rose-500 font-medium"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.empId} - {emp.name} ({emp.designation.split('(')[0].trim()}) - Basic: ৳{formatTaka(emp.basicSalary)}
                    </option>
                  ))}
                </select>
                {selectedEmployee && (
                  <div className="mt-1 text-[11px] text-slate-400 flex items-center gap-2">
                    <span>Department: <strong>{selectedEmployee.department}</strong></span>
                    <span>•</span>
                    <span>Basic: <strong>৳{formatTaka(selectedEmployee.basicSalary)}</strong></span>
                  </div>
                )}
              </div>

              {/* Amount & Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Advance Amount (৳) *
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="100"
                    required
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-slate-100 font-mono font-bold text-sm focus:outline-hidden focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Disbursement Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-slate-100 font-mono focus:outline-hidden focus:border-rose-500"
                  />
                </div>
              </div>

              {/* Deduction Month & Payment Mode */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Deduct in Salary Month *
                  </label>
                  <input
                    type="month"
                    required
                    value={deductionMonth}
                    onChange={(e) => setDeductionMonth(e.target.value)}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-slate-100 font-mono focus:outline-hidden focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Disbursement Method *
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value as any)}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-slate-100 focus:outline-hidden focus:border-rose-500"
                  >
                    <option value="Cash">Cash in Hand</option>
                    <option value="bKash">bKash Mobile Wallet</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
              </div>

              {/* Reason / Purpose */}
              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Reason / Purpose for Advance *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Urgent family medical need, village home travel expense"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-slate-100 focus:outline-hidden focus:border-rose-500"
                />
              </div>

              {/* Approved By & Notes */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Approved By *
                  </label>
                  <input
                    type="text"
                    required
                    value={approvedBy}
                    onChange={(e) => setApprovedBy(e.target.value)}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-slate-100 focus:outline-hidden focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Remarks / Receipt No
                  </label>
                  <input
                    type="text"
                    placeholder="Optional memo or voucher no"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-slate-100 focus:outline-hidden focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="bg-amber-950/40 border border-amber-700/50 p-2.5 rounded text-[11px] text-amber-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  Saving this will automatically register the deduction on <strong>{selectedEmployee?.name}</strong>'s salary sheet for <strong>{deductionMonth}</strong>.
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded shadow transition-all active:scale-95"
                >
                  {editingAdvance ? 'Update Advance' : 'Disburse & Record Advance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
