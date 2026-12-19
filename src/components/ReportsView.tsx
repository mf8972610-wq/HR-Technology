import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  PieChart, 
  Printer, 
  TrendingUp, 
  Wallet, 
  Building2, 
  FileText,
  DollarSign,
  SlidersHorizontal,
  FileSpreadsheet
} from 'lucide-react';
import { ExpenseVoucher, AccountHeadItem } from '../types';
import { MonthlyExpenseDashboard } from './MonthlyExpenseDashboard';
import { CustomReportBuilder } from './CustomReportBuilder';

interface ReportsViewProps {
  vouchers: ExpenseVoucher[];
  accountHeads: AccountHeadItem[];
  activeDatabaseName: string;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  vouchers,
  accountHeads,
  activeDatabaseName,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'custom' | 'statement'>('custom');

  const currentVouchers = useMemo(() => {
    return vouchers.filter((v) => !v.databaseName || v.databaseName === activeDatabaseName);
  }, [vouchers, activeDatabaseName]);

  const totalAmount = useMemo(() => {
    return currentVouchers.reduce((sum, v) => sum + v.amount, 0);
  }, [currentVouchers]);

  // Category breakdown
  const categoryStats = useMemo(() => {
    const map: Record<string, { total: number; count: number }> = {};
    currentVouchers.forEach((v) => {
      if (!map[v.category]) {
        map[v.category] = { total: 0, count: 0 };
      }
      map[v.category].total += v.amount;
      map[v.category].count += 1;
    });

    return Object.entries(map).map(([category, data]) => ({
      category,
      total: data.total,
      count: data.count,
      percent: totalAmount > 0 ? (data.total / totalAmount) * 100 : 0,
    }));
  }, [currentVouchers, totalAmount]);

  // Payment mode stats
  const paymentModeStats = useMemo(() => {
    const map: Record<string, number> = {
      Cash: 0,
      'Bank Transfer': 0,
      Cheque: 0,
      'bKash/MFS': 0,
    };
    currentVouchers.forEach((v) => {
      map[v.paymentMode] = (map[v.paymentMode] || 0) + v.amount;
    });
    return Object.entries(map).map(([mode, total]) => ({
      mode,
      total,
      percent: totalAmount > 0 ? (total / totalAmount) * 100 : 0,
    }));
  }, [currentVouchers, totalAmount]);

  // Top 5 Account Heads
  const topHeads = useMemo(() => {
    const map: Record<string, { total: number; count: number; category: string }> = {};
    currentVouchers.forEach((v) => {
      if (!map[v.accountHead]) {
        map[v.accountHead] = { total: 0, count: 0, category: v.category };
      }
      map[v.accountHead].total += v.amount;
      map[v.accountHead].count += 1;
    });

    return Object.entries(map)
      .map(([name, data]) => ({
        name,
        total: data.total,
        count: data.count,
        category: data.category,
        percent: totalAmount > 0 ? (data.total / totalAmount) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [currentVouchers, totalAmount]);

  return (
    <div className="flex-1 flex flex-col bg-slate-100 overflow-y-auto p-4 text-xs font-sans">
      <div className="max-w-5xl mx-auto w-full space-y-4">
        {/* Top Report Header with Sub-Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-300 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">
                Financial Reports & Intelligence
              </h2>
            </div>
            <p className="text-slate-500 text-[11px] mt-0.5">
              সমন্বিত আর্থিক ও ব্যয় বিবরণী খাতা (Financial Reports & Analytics)
            </p>
          </div>

          {/* Sub-Navigation Tabs */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setActiveSubTab('custom')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeSubTab === 'custom'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Custom Reports</span>
              <span className="bg-blue-100 text-blue-800 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider">
                Filter & Chart
              </span>
            </button>

            <button
              onClick={() => setActiveSubTab('statement')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeSubTab === 'statement'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Statement & Audit</span>
            </button>
          </div>

          <button
            onClick={() => window.print()}
            className="bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-1.5 rounded font-semibold text-xs flex items-center gap-1.5 shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>

        {/* Content based on selected sub-tab */}
        {activeSubTab === 'custom' ? (
          <CustomReportBuilder
            vouchers={vouchers}
            accountHeads={accountHeads}
            activeDatabaseName={activeDatabaseName}
          />
        ) : (
          <>
            {/* 3 Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-white rounded-lg border border-slate-300 p-4 shadow-2xs">
                <div className="flex items-center justify-between text-slate-500 text-[11px] mb-1">
                  <span>Total Debited Expenses</span>
                  <Wallet className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-xl font-bold font-mono text-emerald-700">
                  ৳ {totalAmount.toLocaleString('en-US')}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Across all 33 configured account heads</div>
              </div>

              <div className="bg-white rounded-lg border border-slate-300 p-4 shadow-2xs">
                <div className="flex items-center justify-between text-slate-500 text-[11px] mb-1">
                  <span>Total Vouchers Issued</span>
                  <FileText className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-xl font-bold font-mono text-blue-700">
                  {currentVouchers.length} Vouchers
                </div>
                <div className="text-[10px] text-slate-400 mt-1">All approved & posted in ledger</div>
              </div>

              <div className="bg-white rounded-lg border border-slate-300 p-4 shadow-2xs">
                <div className="flex items-center justify-between text-slate-500 text-[11px] mb-1">
                  <span>Highest Spending Sector</span>
                  <TrendingUp className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-sm font-bold text-slate-900 truncate">
                  {categoryStats[0]?.category || 'Factory & Production'}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  ৳ {categoryStats[0]?.total.toLocaleString('en-US') || 0} (
                  {categoryStats[0]?.percent.toFixed(0) || 0}%)
                </div>
              </div>
            </div>

            {/* Recharts Mini Dashboard: Monthly Expenses by Category for Active Database */}
            <MonthlyExpenseDashboard
              vouchers={vouchers}
              activeDatabaseName={activeDatabaseName}
            />

            {/* Category Breakdown & Payment Mode */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Category List with Bars */}
              <div className="bg-white rounded-lg border border-slate-300 p-4 shadow-2xs">
                <h3 className="font-bold text-slate-900 text-xs mb-3 flex items-center justify-between">
                  <span>Classification / Category Breakdown</span>
                  <span className="text-[10px] text-slate-400 font-normal">By Volume</span>
                </h3>

                <div className="space-y-3">
                  {categoryStats.map((item) => (
                    <div key={item.category} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-semibold text-slate-700">{item.category}</span>
                        <span className="font-mono font-bold text-slate-900">
                          ৳ {item.total.toLocaleString('en-US')} ({item.percent.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${item.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Method Distribution */}
              <div className="bg-white rounded-lg border border-slate-300 p-4 shadow-2xs">
                <h3 className="font-bold text-slate-900 text-xs mb-3 flex items-center justify-between">
                  <span>Disbursement Channels (Payment Modes)</span>
                  <span className="text-[10px] text-slate-400 font-normal">Cash vs Bank</span>
                </h3>

                <div className="space-y-3">
                  {paymentModeStats.map((item) => (
                    <div key={item.mode} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-semibold text-slate-700">{item.mode}</span>
                        <span className="font-mono font-bold text-slate-900">
                          ৳ {item.total.toLocaleString('en-US')} ({item.percent.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            item.mode === 'Cash'
                              ? 'bg-emerald-500'
                              : item.mode === 'Bank Transfer'
                              ? 'bg-blue-600'
                              : item.mode === 'Cheque'
                              ? 'bg-purple-600'
                              : 'bg-amber-500'
                          }`}
                          style={{ width: `${item.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Top 5 Spending Account Heads */}
            <div className="bg-white rounded-lg border border-slate-300 overflow-hidden shadow-2xs">
              <div className="p-3 bg-slate-50 border-b border-slate-200">
                <h3 className="font-bold text-slate-900 text-xs">
                  Top 5 High-Expenditure Heads of Account
                </h3>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 border-b border-slate-200 text-slate-600 text-[11px]">
                  <tr>
                    <th className="p-2.5 w-12 text-center">Rank</th>
                    <th className="p-2.5">Account Head</th>
                    <th className="p-2.5">Category</th>
                    <th className="p-2.5 text-center">Vouchers</th>
                    <th className="p-2.5 text-right">Total Debit (৳)</th>
                    <th className="p-2.5 text-right w-24">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topHeads.map((head, idx) => (
                    <tr key={head.name} className="hover:bg-slate-50">
                      <td className="p-2.5 text-center font-bold text-slate-500">#{idx + 1}</td>
                      <td className="p-2.5 font-bold text-slate-900">{head.name}</td>
                      <td className="p-2.5 text-slate-600">{head.category}</td>
                      <td className="p-2.5 text-center font-mono">{head.count}</td>
                      <td className="p-2.5 text-right font-mono font-bold text-slate-900">
                        ৳ {head.total.toLocaleString('en-US')}
                      </td>
                      <td className="p-2.5 text-right font-mono text-blue-700 font-semibold">
                        {head.percent.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
