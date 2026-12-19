import React, { useState, useMemo } from 'react';
import { 
  BookOpen, 
  Search, 
  Plus, 
  TrendingUp, 
  CheckCircle, 
  AlertTriangle,
  FolderKanban,
  FileSpreadsheet
} from 'lucide-react';
import { AccountHeadItem, ExpenseVoucher } from '../types';

interface ChartOfAccountsViewProps {
  accountHeads: AccountHeadItem[];
  vouchers: ExpenseVoucher[];
  activeDatabaseName: string;
  onAddHead: (head: AccountHeadItem) => void;
}

export const ChartOfAccountsView: React.FC<ChartOfAccountsViewProps> = ({
  accountHeads,
  vouchers,
  activeDatabaseName,
  onAddHead,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newHeadName, setNewHeadName] = useState('');
  const [newCategory, setNewCategory] = useState<AccountHeadItem['category']>('Administrative');
  const [newBudget, setNewBudget] = useState(25000);
  const [newDesc, setNewDesc] = useState('');

  // Calculate spent per head for the active database
  const headsWithStats = useMemo(() => {
    return accountHeads.map((head) => {
      const matchingVouchers = vouchers.filter(
        (v) =>
          (!v.databaseName || v.databaseName === activeDatabaseName || v.databaseName === 'MainDatabase') &&
          v.accountHead === head.name
      );
      const totalSpent = matchingVouchers.reduce((sum, v) => sum + v.amount, 0);
      const voucherCount = matchingVouchers.length;
      const budgetUsagePercent = head.monthlyBudget > 0 ? (totalSpent / head.monthlyBudget) * 100 : 0;

      return {
        ...head,
        totalSpent,
        voucherCount,
        budgetUsagePercent,
      };
    });
  }, [accountHeads, vouchers, activeDatabaseName]);

  const filteredHeads = useMemo(() => {
    return headsWithStats.filter((h) => {
      const matchesSearch =
        h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'ALL' || h.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [headsWithStats, searchTerm, selectedCategory]);

  const totalMonthlyBudget = useMemo(() => {
    return accountHeads.reduce((sum, h) => sum + h.monthlyBudget, 0);
  }, [accountHeads]);

  const totalActualSpent = useMemo(() => {
    return filteredHeads.reduce((sum, h) => sum + h.totalSpent, 0);
  }, [filteredHeads]);

  const handleSaveNewHead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHeadName.trim()) return;

    const newCode = `ACC-${(accountHeads.length + 1).toString().padStart(2, '0')}`;
    const newHead: AccountHeadItem = {
      id: `head-${Date.now()}`,
      code: newCode,
      name: newHeadName.trim(),
      category: newCategory,
      monthlyBudget: Number(newBudget),
      description: newDesc.trim() || 'Custom user added expense head',
    };

    onAddHead(newHead);
    setIsAddingNew(false);
    setNewHeadName('');
    setNewDesc('');
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden text-xs">
      {/* Top Filter & Action Bar */}
      <div className="bg-slate-100 border-b border-slate-300 p-2.5 flex flex-wrap items-center justify-between gap-2 select-none">
        <div className="flex items-center gap-2 flex-1 min-w-[280px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search 33 account heads, codes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-2xs"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs"
          >
            <option value="ALL">All Categories ({accountHeads.length} Heads)</option>
            <option value="Factory & Production">Factory & Production</option>
            <option value="Fleet & Transport">Fleet & Transport</option>
            <option value="Utilities & IT">Utilities & IT</option>
            <option value="Staff Welfare">Staff Welfare</option>
            <option value="Administrative">Administrative</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddingNew(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded font-medium shadow-2xs flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Account Head</span>
          </button>
        </div>
      </div>

      {/* New Head Form (Collapsible) */}
      {isAddingNew && (
        <form
          onSubmit={handleSaveNewHead}
          className="bg-blue-50/80 border-b border-blue-200 p-3 flex flex-wrap items-end gap-3 animate-in fade-in"
        >
          <div>
            <label className="block text-[10px] font-semibold text-blue-900 mb-0.5">
              Account Head Name *
            </label>
            <input
              type="text"
              required
              value={newHeadName}
              onChange={(e) => setNewHeadName(e.target.value)}
              className="bg-white border border-blue-300 rounded px-2.5 py-1 text-xs text-slate-800 focus:outline-none"
              placeholder="e.g. Export Packing Materials"
            />
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-blue-900 mb-0.5">Category *</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as AccountHeadItem['category'])}
              className="bg-white border border-blue-300 rounded px-2 py-1 text-xs text-slate-800 focus:outline-none"
            >
              <option value="Administrative">Administrative</option>
              <option value="Factory & Production">Factory & Production</option>
              <option value="Fleet & Transport">Fleet & Transport</option>
              <option value="Staff Welfare">Staff Welfare</option>
              <option value="Utilities & IT">Utilities & IT</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-blue-900 mb-0.5">
              Monthly Budget (৳)
            </label>
            <input
              type="number"
              value={newBudget}
              onChange={(e) => setNewBudget(Number(e.target.value))}
              className="bg-white border border-blue-300 rounded px-2.5 py-1 text-xs text-slate-800 focus:outline-none w-28"
            />
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-[10px] font-semibold text-blue-900 mb-0.5">
              Description / Notes
            </label>
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full bg-white border border-blue-300 rounded px-2.5 py-1 text-xs text-slate-800 focus:outline-none"
              placeholder="Operational purpose of this ledger account..."
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded font-semibold text-xs"
            >
              Save Head
            </button>
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-1 rounded text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Accounts Grid Table */}
      <div className="flex-1 overflow-auto bg-slate-50">
        <table className="w-full border-collapse text-left text-slate-800">
          <thead className="sticky top-0 bg-gradient-to-b from-slate-100 to-slate-200 border-b border-slate-300 text-slate-700 font-semibold text-[11px] select-none shadow-2xs z-10">
            <tr>
              <th className="p-2 border-r border-slate-300 w-16 text-center">Code</th>
              <th className="p-2 border-r border-slate-300">Account Head Name (খাতের নাম)</th>
              <th className="p-2 border-r border-slate-300 w-36">Category Group</th>
              <th className="p-2 border-r border-slate-300 text-right w-28">Monthly Budget</th>
              <th className="p-2 border-r border-slate-300 text-right w-28">Actual Spent (৳)</th>
              <th className="p-2 border-r border-slate-300 w-36 text-center">Budget Utilization</th>
              <th className="p-2 border-r border-slate-300 w-16 text-center">Vouchers</th>
              <th className="p-2">Description & Usage</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 bg-white">
            {filteredHeads.map((head, index) => {
              const isOverBudget = head.budgetUsagePercent > 100;
              return (
                <tr
                  key={head.id}
                  className={`hover:bg-slate-50 transition-colors ${
                    index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
                  }`}
                >
                  <td className="p-2 border-r border-slate-200 font-mono text-[11px] font-semibold text-slate-600 text-center">
                    {head.code}
                  </td>
                  <td className="p-2 border-r border-slate-200 font-bold text-slate-900">
                    {head.name}
                  </td>
                  <td className="p-2 border-r border-slate-200">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium ${
                        head.category === 'Factory & Production'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : head.category === 'Fleet & Transport'
                          ? 'bg-purple-100 text-purple-800 border border-purple-200'
                          : head.category === 'Utilities & IT'
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : head.category === 'Staff Welfare'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-100 text-slate-800 border border-slate-200'
                      }`}
                    >
                      {head.category}
                    </span>
                  </td>
                  <td className="p-2 border-r border-slate-200 text-right font-mono text-slate-700">
                    ৳ {head.monthlyBudget.toLocaleString('en-US')}
                  </td>
                  <td className="p-2 border-r border-slate-200 text-right font-mono font-bold text-slate-900">
                    ৳ {head.totalSpent.toLocaleString('en-US')}
                  </td>
                  <td className="p-2 border-r border-slate-200">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isOverBudget
                              ? 'bg-rose-500'
                              : head.budgetUsagePercent > 75
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(head.budgetUsagePercent, 100)}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono font-medium w-10 text-right text-slate-600">
                        {head.budgetUsagePercent.toFixed(0)}%
                      </span>
                    </div>
                  </td>
                  <td className="p-2 border-r border-slate-200 text-center font-mono text-slate-600 font-medium">
                    {head.voucherCount}
                  </td>
                  <td className="p-2 text-slate-500 text-[11px] truncate max-w-xs" title={head.description}>
                    {head.description}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Summary Footer */}
      <div className="bg-slate-200 border-t border-slate-300 px-3 py-2 flex flex-wrap items-center justify-between text-xs font-semibold text-slate-800">
        <div className="flex items-center gap-4">
          <span>
            Total Chart of Accounts: <strong>{filteredHeads.length} Heads</strong>
          </span>
          <span className="text-slate-400">|</span>
          <span>
            Total Assigned Monthly Budget:{' '}
            <strong className="font-mono text-slate-900">
              ৳ {totalMonthlyBudget.toLocaleString('en-US')}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 px-3 py-1 rounded border border-slate-300">
          <span className="text-slate-600 text-[10px] uppercase">মোট ব্যয় (Total Spent):</span>
          <span className="font-mono font-bold text-emerald-700 text-sm">
            ৳ {totalActualSpent.toLocaleString('en-US')}
          </span>
        </div>
      </div>
    </div>
  );
};
