import React, { useState, useMemo } from 'react';
import { 
  PieChart as PieChartIcon, 
  ChevronDown, 
  ChevronUp, 
  TrendingUp, 
  FolderKanban, 
  X,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { ExpenseVoucher } from '../types';

interface VoucherCategorySummaryChartProps {
  vouchers: ExpenseVoucher[];
  totalAmount: number;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
  activeDatabaseName?: string;
  isFiltered?: boolean;
}

// Enterprise category color mapping consistent across ERP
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

const PALETTE_FALLBACK = [
  '#0284c7', // Sky
  '#2563eb', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#f97316', // Orange
  '#64748b', // Slate
];

function getCategoryColor(category: string, index: number): string {
  if (CATEGORY_COLORS[category]) {
    return CATEGORY_COLORS[category];
  }
  return PALETTE_FALLBACK[index % PALETTE_FALLBACK.length];
}

interface CategorySliceData {
  name: string;
  value: number;
  count: number;
  percent: number;
  color: string;
}

export const VoucherCategorySummaryChart: React.FC<VoucherCategorySummaryChartProps> = ({
  vouchers,
  totalAmount,
  selectedCategory = 'ALL',
  onSelectCategory,
  activeDatabaseName = 'Active DB',
  isFiltered = false,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('astgd_voucher_category_chart_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const toggleExpand = () => {
    setIsExpanded((prev) => {
      const next = !prev;
      localStorage.setItem('astgd_voucher_category_chart_expanded', String(next));
      return next;
    });
  };

  // Group vouchers by category
  const categoryData = useMemo<CategorySliceData[]>(() => {
    if (!vouchers || vouchers.length === 0 || totalAmount <= 0) {
      return [];
    }

    const map: Record<string, { total: number; count: number }> = {};
    vouchers.forEach((v) => {
      const cat = (v.category || 'Uncategorized').trim();
      if (!map[cat]) {
        map[cat] = { total: 0, count: 0 };
      }
      map[cat].total += v.amount;
      map[cat].count += 1;
    });

    const entries = Object.entries(map);
    // Sort descending by total amount
    entries.sort((a, b) => b[1].total - a[1].total);

    return entries.map(([category, info], index) => ({
      name: category,
      value: info.total,
      count: info.count,
      percent: (info.total / totalAmount) * 100,
      color: getCategoryColor(category, index),
    }));
  }, [vouchers, totalAmount]);

  const topCategory = categoryData.length > 0 ? categoryData[0] : null;

  // Custom Tooltip Component for Recharts
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data: CategorySliceData = payload[0].payload;
      return (
        <div className="bg-slate-900/95 text-white border border-slate-700 rounded p-2.5 shadow-xl text-xs z-50 backdrop-blur-xs min-w-[200px]">
          <div className="flex items-center gap-1.5 font-bold mb-1.5 pb-1 border-b border-slate-700">
            <span
              className="w-2.5 h-2.5 rounded-2xs inline-block"
              style={{ backgroundColor: data.color }}
            />
            <span className="text-white truncate">{data.name}</span>
          </div>
          <div className="space-y-1 text-slate-300 font-mono text-[11px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-400">Amount:</span>
              <span className="font-semibold text-emerald-400">
                ৳ {data.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-400">Distribution:</span>
              <span className="font-semibold text-blue-300">
                {data.percent.toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-400">Voucher Count:</span>
              <span className="font-semibold text-white">
                {data.count} {data.count === 1 ? 'voucher' : 'vouchers'}
              </span>
            </div>
          </div>
          {onSelectCategory && (
            <div className="mt-2 pt-1 border-t border-slate-800 text-[10px] text-blue-400 flex items-center gap-1">
              <span>Click slice to filter category</span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div
      id="voucher-category-summary-chart-container"
      className="bg-white border-b border-slate-300 shadow-2xs select-none shrink-0 transition-all duration-200"
    >
      {/* Header bar with controls */}
      <div className="bg-slate-50 border-b border-slate-200 px-3 py-1.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 font-semibold text-slate-800">
            <PieChartIcon className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-[11px] font-bold text-slate-800 tracking-tight">
              Expense Distribution by Category
            </span>
            <span className="text-[10px] text-slate-400 hidden sm:inline font-normal">
              (Expense ratio by account head)
            </span>
          </div>

          {/* Scope indicator */}
          <div className="text-[11px] text-slate-500 hidden md:flex items-center gap-1.5 pl-2 border-l border-slate-200">
            <span>
              {categoryData.length} {categoryData.length === 1 ? 'Category' : 'Categories'}
            </span>
            {topCategory && (
              <>
                <span className="text-slate-300">·</span>
                <span>
                  Top: <strong className="text-slate-700">{topCategory.name}</strong> ({topCategory.percent.toFixed(0)}%)
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Active category filter pill */}
          {selectedCategory && selectedCategory !== 'ALL' && (
            <div className="flex items-center gap-1 text-[11px] bg-blue-50 border border-blue-200 text-blue-800 px-2 py-0.5 rounded">
              <span className="text-slate-500">Filter:</span>
              <strong className="font-semibold">{selectedCategory}</strong>
              {onSelectCategory && (
                <button
                  type="button"
                  onClick={() => onSelectCategory('ALL')}
                  title="Clear category filter"
                  className="ml-0.5 text-blue-400 hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {/* Expand / Collapse toggle button */}
          <button
            id="toggle-category-chart-btn"
            type="button"
            onClick={toggleExpand}
            className="flex items-center gap-1 text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 px-2 py-0.5 rounded text-[11px] font-medium shadow-2xs transition-colors cursor-pointer"
            title={isExpanded ? 'Collapse Category Pie Chart' : 'Expand Category Pie Chart'}
          >
            <span>{isExpanded ? 'Hide Chart' : 'Show Chart'}</span>
            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Expanded Chart Body */}
      {isExpanded && (
        <div className="p-3 bg-white">
          {categoryData.length === 0 ? (
            <div className="py-6 flex flex-col items-center justify-center text-slate-400 text-xs gap-1.5">
              <Layers className="w-6 h-6 text-slate-300" />
              <p className="font-medium text-slate-500">No expense records found for category distribution</p>
              <p className="text-[11px] text-slate-400">
                {isFiltered ? 'Try clearing or widening your active filters' : 'Create an expense voucher to view distribution'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              {/* Left Column: Recharts Pie / Donut Chart */}
              <div className="lg:col-span-5 xl:col-span-4 flex items-center justify-center relative min-w-0">
                <div className="w-full h-[180px] max-w-[280px] relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={46}
                        outerRadius={78}
                        paddingAngle={2}
                        dataKey="value"
                        cursor={onSelectCategory ? 'pointer' : 'default'}
                        onClick={(entry: any) => {
                          if (onSelectCategory && entry && entry.name) {
                            onSelectCategory(selectedCategory === entry.name ? 'ALL' : entry.name);
                          }
                        }}
                        onMouseEnter={(_, index) => setActiveIndex(index)}
                        onMouseLeave={() => setActiveIndex(null)}
                      >
                        {categoryData.map((entry, index) => {
                          const isCategorySelected = selectedCategory === entry.name;
                          const isHovered = activeIndex === index;
                          return (
                            <Cell
                              key={`cell-${entry.name}`}
                              fill={entry.color}
                              stroke={isCategorySelected || isHovered ? '#0f172a' : '#ffffff'}
                              strokeWidth={isCategorySelected ? 2.5 : 1.5}
                              className="transition-all duration-200"
                              opacity={
                                selectedCategory !== 'ALL' && !isCategorySelected
                                  ? 0.4
                                  : 1
                              }
                            />
                          );
                        })}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>

                  {/* Donut Center Total KPI Metric */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Total
                    </span>
                    <span className="text-xs font-bold font-mono text-slate-800">
                      ৳ {totalAmount >= 1000000 
                          ? `${(totalAmount / 1000000).toFixed(1)}M`
                          : totalAmount >= 1000 
                          ? `${(totalAmount / 1000).toFixed(0)}k` 
                          : totalAmount.toLocaleString('en-US')}
                    </span>
                    <span className="text-[9px] text-slate-400">
                      {vouchers.length} {vouchers.length === 1 ? 'vch' : 'vchs'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Category Breakdown Cards / Data List */}
              <div className="lg:col-span-7 xl:col-span-8 flex flex-col justify-center min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                  {categoryData.map((cat, idx) => {
                    const isSelected = selectedCategory === cat.name;
                    return (
                      <div
                        key={cat.name}
                        onClick={() => {
                          if (onSelectCategory) {
                            onSelectCategory(isSelected ? 'ALL' : cat.name);
                          }
                        }}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onMouseLeave={() => setActiveIndex(null)}
                        className={`border rounded p-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/90 border-blue-400 shadow-xs ring-1 ring-blue-300'
                            : 'bg-slate-50/70 hover:bg-slate-100 border-slate-200 hover:border-slate-300'
                        }`}
                        title={`Click to ${isSelected ? 'clear filter' : `filter by ${cat.name}`}`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-2xs shrink-0"
                              style={{ backgroundColor: cat.color }}
                            />
                            <span className="font-semibold text-slate-800 text-[11px] truncate">
                              {cat.name}
                            </span>
                          </div>
                          <span className="font-mono font-bold text-[11px] text-slate-700 shrink-0">
                            {cat.percent.toFixed(1)}%
                          </span>
                        </div>

                        {/* Progress Bar representing percentage share */}
                        <div className="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden mb-1.5">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.min(100, Math.max(2, cat.percent))}%`,
                              backgroundColor: cat.color,
                            }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span>
                            ৳ {cat.value.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                          </span>
                          <span>
                            {cat.count} {cat.count === 1 ? 'vch' : 'vchs'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Helper Note */}
                <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100 text-[10px] text-slate-400">
                  <span>
                    Click any pie slice or category card to filter the voucher table below
                  </span>
                  {selectedCategory !== 'ALL' && onSelectCategory && (
                    <button
                      type="button"
                      onClick={() => onSelectCategory('ALL')}
                      className="text-blue-600 hover:text-blue-800 font-medium hover:underline cursor-pointer"
                    >
                      Show All Categories
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
