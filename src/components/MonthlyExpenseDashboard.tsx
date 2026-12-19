import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  PieChart as PieChartIcon, 
  Layers, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight, 
  Filter,
  DollarSign,
  Activity,
  Maximize2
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
import { ExpenseVoucher } from '../types';

interface MonthlyExpenseDashboardProps {
  vouchers: ExpenseVoucher[];
  activeDatabaseName: string;
}

// Color palette for expense categories matching DevExpress business palette
const CATEGORY_COLORS: Record<string, string> = {
  'Factory & Production': '#2563eb', // Blue
  'Utilities & IT': '#0284c7',       // Sky
  'Fleet & Transport': '#f59e0b',    // Amber
  'Administrative': '#8b5cf6',       // Purple
  'Staff Welfare': '#10b981',        // Emerald
  'Raw Material & Sourcing': '#059669', // Teal
  'Commercial & Logistics': '#6366f1', // Indigo
  'Financial & Statutory': '#d97706', // Ochre
};

const FALLBACK_COLORS = [
  '#ec4899', // Pink
  '#14b8a6', // Teal
  '#f97316', // Orange
  '#64748b', // Slate
  '#84cc16', // Lime
];

function getCategoryColor(category: string, index: number): string {
  if (CATEGORY_COLORS[category]) {
    return CATEGORY_COLORS[category];
  }
  return FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  if (isNaN(year) || isNaN(month)) return monthKey;
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export const MonthlyExpenseDashboard: React.FC<MonthlyExpenseDashboardProps> = ({
  vouchers,
  activeDatabaseName,
}) => {
  const [chartMode, setChartMode] = useState<'stacked' | 'grouped' | 'area' | 'donut'>('stacked');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');
  const [timeRange, setTimeRange] = useState<'all' | '3m' | '6m'>('all');

  // Filter vouchers for active database
  const activeVouchers = useMemo(() => {
    return vouchers.filter((v) => !v.databaseName || v.databaseName === activeDatabaseName);
  }, [vouchers, activeDatabaseName]);

  // Discover all distinct categories in active vouchers
  const distinctCategories = useMemo(() => {
    const set = new Set<string>();
    activeVouchers.forEach((v) => {
      if (v.category) set.add(v.category);
    });
    return Array.from(set).sort();
  }, [activeVouchers]);

  // Aggregate monthly data grouped by month key (YYYY-MM)
  const monthlyAggregates = useMemo(() => {
    const monthMap: Record<string, {
      monthKey: string;
      monthName: string;
      total: number;
      count: number;
      categoryTotals: Record<string, number>;
    }> = {};

    activeVouchers.forEach((v) => {
      if (!v.date) return;
      const monthKey = v.date.substring(0, 7); // "YYYY-MM"
      if (!monthMap[monthKey]) {
        monthMap[monthKey] = {
          monthKey,
          monthName: formatMonthLabel(monthKey),
          total: 0,
          count: 0,
          categoryTotals: {},
        };
      }
      monthMap[monthKey].total += v.amount;
      monthMap[monthKey].count += 1;
      monthMap[monthKey].categoryTotals[v.category] =
        (monthMap[monthKey].categoryTotals[v.category] || 0) + v.amount;
    });

    // Sort chronologically
    let sortedKeys = Object.keys(monthMap).sort();

    // Apply time range filter
    if (timeRange === '3m' && sortedKeys.length > 3) {
      sortedKeys = sortedKeys.slice(-3);
    } else if (timeRange === '6m' && sortedKeys.length > 6) {
      sortedKeys = sortedKeys.slice(-6);
    }

    return sortedKeys.map((key, idx, arr) => {
      const entry = monthMap[key];
      const prevKey = idx > 0 ? arr[idx - 1] : null;
      const prevTotal = prevKey ? monthMap[prevKey].total : null;
      let momPercentChange: number | null = null;
      if (prevTotal && prevTotal > 0) {
        momPercentChange = ((entry.total - prevTotal) / prevTotal) * 100;
      }

      // Flatten category keys into object for Recharts
      const rechartsRow: Record<string, any> = {
        monthKey: entry.monthKey,
        monthName: entry.monthName,
        total: entry.total,
        count: entry.count,
        momChange: momPercentChange,
      };

      distinctCategories.forEach((cat) => {
        rechartsRow[cat] = entry.categoryTotals[cat] || 0;
      });

      return rechartsRow;
    });
  }, [activeVouchers, distinctCategories, timeRange]);

  // Overall totals across selected dataset
  const overallMetrics = useMemo(() => {
    const totalSpend = monthlyAggregates.reduce((acc, m) => acc + (m.total || 0), 0);
    const monthCount = monthlyAggregates.length || 1;
    const monthlyAverage = totalSpend / monthCount;

    let peakMonth = { monthName: 'N/A', total: 0 };
    monthlyAggregates.forEach((m) => {
      if (m.total > peakMonth.total) {
        peakMonth = { monthName: m.monthName, total: m.total };
      }
    });

    // Category distribution overall for active database
    const catTotals: Record<string, number> = {};
    activeVouchers.forEach((v) => {
      catTotals[v.category] = (catTotals[v.category] || 0) + v.amount;
    });

    const categoryPieData = Object.entries(catTotals)
      .map(([name, value]) => ({
        name,
        value,
        percentage: totalSpend > 0 ? (value / totalSpend) * 100 : 0,
      }))
      .sort((a, b) => b.value - a.value);

    return {
      totalSpend,
      monthlyAverage,
      peakMonth,
      categoryPieData,
      topCategory: categoryPieData[0] || { name: 'None', value: 0, percentage: 0 },
    };
  }, [monthlyAggregates, activeVouchers]);

  // Custom Recharts Tooltip formatted in Bengali Taka
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const monthRow = monthlyAggregates.find((m) => m.monthName === label);
      const totalMonthAmount = monthRow?.total || 0;

      return (
        <div className="bg-slate-900 text-white rounded-lg shadow-xl border border-slate-700 p-3 text-xs max-w-xs z-50">
          <div className="border-b border-slate-700 pb-1.5 mb-2 flex items-center justify-between">
            <span className="font-bold text-slate-100">{label}</span>
            <span className="font-mono text-emerald-400 font-semibold">
              ৳ {totalMonthAmount.toLocaleString('en-US')}
            </span>
          </div>

          <div className="space-y-1.5">
            {payload
              .filter((entry: any) => entry.value > 0)
              .sort((a: any, b: any) => b.value - a.value)
              .map((entry: any, index: number) => {
                const percent = totalMonthAmount > 0 ? (entry.value / totalMonthAmount) * 100 : 0;
                return (
                  <div key={`tooltip-item-${index}`} className="flex items-center justify-between gap-4 text-[11px]">
                    <div className="flex items-center gap-1.5 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className="text-slate-300 truncate">{entry.name}:</span>
                    </div>
                    <div className="font-mono font-medium text-slate-100 shrink-0 text-right">
                      ৳ {Number(entry.value).toLocaleString('en-US')}
                      <span className="text-slate-400 text-[10px] ml-1">({percent.toFixed(0)}%)</span>
                    </div>
                  </div>
                );
              })}
          </div>

          {monthRow?.momChange !== null && monthRow?.momChange !== undefined && (
            <div className="mt-2 pt-1.5 border-t border-slate-700 text-[10px] flex items-center justify-between text-slate-400">
              <span>vs Previous Month:</span>
              <span className={`font-semibold ${monthRow.momChange >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {monthRow.momChange >= 0 ? `+${monthRow.momChange.toFixed(1)}%` : `${monthRow.momChange.toFixed(1)}%`}
              </span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  // Categories to render on the chart (filtered or all)
  const categoriesToRender = useMemo(() => {
    if (selectedCategoryFilter === 'ALL') {
      return distinctCategories;
    }
    return distinctCategories.filter((c) => c === selectedCategoryFilter);
  }, [distinctCategories, selectedCategoryFilter]);

  return (
    <div className="bg-white rounded-lg border border-slate-300 shadow-sm overflow-hidden mb-4">
      {/* Mini Dashboard Header */}
      <div className="p-3 bg-gradient-to-r from-slate-50 via-slate-100 to-blue-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-600 text-white rounded shadow-2xs">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <span>Monthly Expenses by Category</span>
            </h3>
            <p className="text-[10px] text-slate-500">
              Interactive Recharts analytics for database ledger disbursements
            </p>
          </div>
        </div>

        {/* Dashboard View & Filter Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Category Filter Dropdown */}
          <div className="flex items-center gap-1 bg-white border border-slate-300 rounded px-2 py-1 shadow-2xs">
            <Filter className="w-3 h-3 text-slate-500" />
            <select
              id="chart-category-filter-select"
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="text-xs bg-transparent text-slate-700 font-medium focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Categories ({distinctCategories.length})</option>
              {distinctCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Time Range Filter */}
          <div className="flex items-center bg-slate-200 p-0.5 rounded text-[11px] font-medium text-slate-700">
            <button
              onClick={() => setTimeRange('all')}
              className={`px-2 py-1 rounded transition-colors ${
                timeRange === 'all' ? 'bg-white text-blue-700 shadow-2xs font-bold' : 'hover:text-slate-900'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setTimeRange('6m')}
              className={`px-2 py-1 rounded transition-colors ${
                timeRange === '6m' ? 'bg-white text-blue-700 shadow-2xs font-bold' : 'hover:text-slate-900'
              }`}
            >
              6 Mos
            </button>
            <button
              onClick={() => setTimeRange('3m')}
              className={`px-2 py-1 rounded transition-colors ${
                timeRange === '3m' ? 'bg-white text-blue-700 shadow-2xs font-bold' : 'hover:text-slate-900'
              }`}
            >
              3 Mos
            </button>
          </div>

          {/* Chart Type Toggle Tabs */}
          <div className="flex items-center bg-slate-200 p-0.5 rounded text-[11px] font-medium text-slate-700">
            <button
              id="chart-mode-stacked-btn"
              onClick={() => setChartMode('stacked')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition-all ${
                chartMode === 'stacked'
                  ? 'bg-blue-600 text-white shadow-2xs font-bold'
                  : 'hover:text-slate-900'
              }`}
              title="Stacked Category Bar Chart"
            >
              <Layers className="w-3 h-3" />
              <span>Stacked</span>
            </button>

            <button
              id="chart-mode-grouped-btn"
              onClick={() => setChartMode('grouped')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition-all ${
                chartMode === 'grouped'
                  ? 'bg-blue-600 text-white shadow-2xs font-bold'
                  : 'hover:text-slate-900'
              }`}
              title="Grouped Side-by-Side Bar Chart"
            >
              <BarChart3 className="w-3 h-3" />
              <span>Grouped</span>
            </button>

            <button
              id="chart-mode-area-btn"
              onClick={() => setChartMode('area')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition-all ${
                chartMode === 'area'
                  ? 'bg-blue-600 text-white shadow-2xs font-bold'
                  : 'hover:text-slate-900'
              }`}
              title="Continuous Monthly Expense Trend"
            >
              <TrendingUp className="w-3 h-3" />
              <span>Trend</span>
            </button>

            <button
              id="chart-mode-donut-btn"
              onClick={() => setChartMode('donut')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition-all ${
                chartMode === 'donut'
                  ? 'bg-blue-600 text-white shadow-2xs font-bold'
                  : 'hover:text-slate-900'
              }`}
              title="Category Share Donut Chart"
            >
              <PieChartIcon className="w-3 h-3" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mini KPI Highlights Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-slate-200 border-b border-slate-200 bg-slate-50/70 text-slate-700 text-xs">
        <div className="p-2.5 px-3">
          <div className="text-[10px] text-slate-500 font-medium">Recorded Active Spend</div>
          <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
            ৳ {overallMetrics.totalSpend.toLocaleString('en-US')}
          </div>
        </div>

        <div className="p-2.5 px-3">
          <div className="text-[10px] text-slate-500 font-medium">Monthly Average</div>
          <div className="text-sm font-bold font-mono text-blue-700 mt-0.5">
            ৳ {Math.round(overallMetrics.monthlyAverage).toLocaleString('en-US')}
          </div>
        </div>

        <div className="p-2.5 px-3">
          <div className="text-[10px] text-slate-500 font-medium">Peak Expenditure Month</div>
          <div className="text-sm font-bold text-slate-900 truncate mt-0.5">
            {overallMetrics.peakMonth.monthName}
            <span className="text-[10px] font-mono text-slate-500 font-normal ml-1">
              (৳ {overallMetrics.peakMonth.total.toLocaleString('en-US')})
            </span>
          </div>
        </div>

        <div className="p-2.5 px-3">
          <div className="text-[10px] text-slate-500 font-medium">Dominant Category</div>
          <div className="text-sm font-bold text-slate-900 truncate mt-0.5 flex items-center justify-between">
            <span className="truncate">{overallMetrics.topCategory.name}</span>
            <span className="text-[10px] font-mono text-emerald-700 font-semibold ml-1">
              {overallMetrics.topCategory.percentage.toFixed(0)}%
            </span>
          </div>
        </div>
      </div>

      {/* Chart Canvas Area */}
      <div className="p-4 bg-white">
        {monthlyAggregates.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400">
            <BarChart3 className="w-10 h-10 mb-2 opacity-40 text-slate-400" />
            <p className="text-xs font-medium">No vouchers found in active database to visualize.</p>
          </div>
        ) : chartMode === 'donut' ? (
          /* Donut / Pie View */
          <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-4 py-2">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={overallMetrics.categoryPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {overallMetrics.categoryPieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={getCategoryColor(entry.name, index)}
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [`৳ ${val.toLocaleString('en-US')}`, 'Amount']}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '8px',
                      color: '#ffffff',
                      fontSize: '11px',
                      border: 'none',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Donut Legend Breakdown */}
            <div className="space-y-2 pr-2">
              <h4 className="font-semibold text-slate-800 text-[11px] uppercase tracking-wider text-slate-500 mb-2">
                Category Contribution Summary
              </h4>
              <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
                {overallMetrics.categoryPieData.map((item, idx) => (
                  <div key={item.name} className="py-1.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 truncate pr-2">
                      <span
                        className="w-3 h-3 rounded-xs shrink-0"
                        style={{ backgroundColor: getCategoryColor(item.name, idx) }}
                      />
                      <span className="font-medium text-slate-700 truncate">{item.name}</span>
                    </div>
                    <div className="font-mono text-right shrink-0">
                      <span className="font-bold text-slate-900">৳ {item.value.toLocaleString('en-US')}</span>
                      <span className="text-[10px] text-blue-700 font-semibold ml-1.5">
                        ({item.percentage.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : chartMode === 'area' ? (
          /* Continuous Area Trend View */
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyAggregates} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                  </linearGradient>
                  {categoriesToRender.map((cat, idx) => (
                    <linearGradient key={`grad-${cat}`} id={`grad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={getCategoryColor(cat, idx)} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={getCategoryColor(cat, idx)} stopOpacity={0.0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="monthName"
                  tick={{ fill: '#475569', fontSize: 11 }}
                  tickLine={{ stroke: '#cbd5e1' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                />
                <YAxis
                  tick={{ fill: '#475569', fontSize: 11 }}
                  tickFormatter={(val) => `৳${(val / 1000).toFixed(0)}k`}
                  tickLine={{ stroke: '#cbd5e1' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }}
                  iconType="circle"
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Monthly Total Spend"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorTotal)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          /* Stacked or Grouped Bar Chart View */
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyAggregates}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="monthName"
                  tick={{ fill: '#475569', fontSize: 11 }}
                  tickLine={{ stroke: '#cbd5e1' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                />
                <YAxis
                  tick={{ fill: '#475569', fontSize: 11 }}
                  tickFormatter={(val) => `৳${(val / 1000).toFixed(0)}k`}
                  tickLine={{ stroke: '#cbd5e1' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }}
                  iconType="rect"
                />

                {categoriesToRender.map((cat, idx) => (
                  <Bar
                    key={cat}
                    dataKey={cat}
                    name={cat}
                    stackId={chartMode === 'stacked' ? 'monthlyStack' : undefined}
                    fill={getCategoryColor(cat, idx)}
                    radius={chartMode === 'stacked' ? [0, 0, 0, 0] : [3, 3, 0, 0]}
                    maxBarSize={55}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Monthly Breakdown Matrix Data Table */}
      <div className="border-t border-slate-200 bg-slate-50/50 p-3">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-bold text-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
            Monthly Expense Ledger Matrix
          </h4>
          <span className="text-[10px] text-slate-400">Values in Bangladeshi Taka (৳)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-200/70 text-slate-700 text-[10px] font-semibold uppercase border-b border-slate-300">
                <th className="p-2 border-r border-slate-300">Month</th>
                {distinctCategories.map((cat) => (
                  <th key={`head-${cat}`} className="p-2 border-r border-slate-300 text-right">
                    {cat}
                  </th>
                ))}
                <th className="p-2 border-r border-slate-300 text-right">Total Debit</th>
                <th className="p-2 text-center w-20">MoM Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {monthlyAggregates.map((m, idx) => (
                <tr key={m.monthKey} className="hover:bg-blue-50/40 transition-colors">
                  <td className="p-2 border-r border-slate-200 font-bold text-slate-900 whitespace-nowrap">
                    {m.monthName}
                  </td>
                  {distinctCategories.map((cat) => {
                    const amount = m[cat] || 0;
                    return (
                      <td
                        key={`cell-${m.monthKey}-${cat}`}
                        className={`p-2 border-r border-slate-200 text-right font-mono ${
                          amount > 0 ? 'text-slate-800' : 'text-slate-300'
                        }`}
                      >
                        {amount > 0 ? `৳ ${amount.toLocaleString('en-US')}` : '—'}
                      </td>
                    );
                  })}
                  <td className="p-2 border-r border-slate-200 text-right font-mono font-bold text-slate-900 bg-slate-50/50">
                    ৳ {m.total.toLocaleString('en-US')}
                  </td>
                  <td className="p-2 text-center">
                    {m.momChange !== null && m.momChange !== undefined ? (
                      <span
                        className={`inline-flex items-center gap-0.5 text-[10px] font-bold font-mono px-1.5 py-0.5 rounded ${
                          m.momChange >= 0
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {m.momChange >= 0 ? (
                          <ArrowUpRight className="w-3 h-3" />
                        ) : (
                          <ArrowDownRight className="w-3 h-3" />
                        )}
                        {Math.abs(m.momChange).toFixed(1)}%
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300 text-xs">
                <td className="p-2 border-r border-slate-300">Total All Months</td>
                {distinctCategories.map((cat) => {
                  const catSum = monthlyAggregates.reduce((sum, m) => sum + (m[cat] || 0), 0);
                  return (
                    <td key={`foot-${cat}`} className="p-2 border-r border-slate-300 text-right font-mono">
                      ৳ {catSum.toLocaleString('en-US')}
                    </td>
                  );
                })}
                <td className="p-2 border-r border-slate-300 text-right font-mono text-blue-800 text-sm">
                  ৳ {overallMetrics.totalSpend.toLocaleString('en-US')}
                </td>
                <td className="p-2 text-center text-slate-500 text-[10px] font-normal">
                  {monthlyAggregates.length} mos
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
