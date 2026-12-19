import React, { useMemo, useState } from 'react';
import { ExpenseVoucher } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { BarChart3, Filter } from 'lucide-react';

interface DashboardViewProps {
  vouchers: ExpenseVoucher[];
}

type GroupByOption = 'month' | 'accountHead' | 'category';

export const DashboardView: React.FC<DashboardViewProps> = ({ vouchers }) => {
  const [groupBy, setGroupBy] = useState<GroupByOption>('month');

  // Aggregate data based on groupBy selection
  const chartData = useMemo(() => {
    const dataMap: Record<string, number> = {};

    vouchers.forEach((v) => {
      let key = 'Unknown';
      if (groupBy === 'month') {
        if (!v.date) return;
        const dateObj = new Date(v.date);
        if (isNaN(dateObj.getTime())) return;
        key = dateObj.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      } else if (groupBy === 'accountHead') {
        key = v.accountHead || 'Uncategorized';
      } else if (groupBy === 'category') {
        key = v.category || 'Uncategorized';
      }
      
      if (!dataMap[key]) {
        dataMap[key] = 0;
      }
      dataMap[key] += v.amount;
    });

    // Convert to array format for Recharts
    const keys = Object.keys(dataMap);
    
    if (groupBy === 'month') {
      keys.sort((a, b) => {
        const dateA = new Date(a);
        const dateB = new Date(b);
        return dateA.getTime() - dateB.getTime();
      });
    } else {
      keys.sort((a, b) => dataMap[b] - dataMap[a]);
    }

    return keys.map(key => ({
      name: key,
      Expense: dataMap[key]
    }));
  }, [vouchers, groupBy]);

  return (
    <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
      <div className="bg-white border-b border-slate-300 p-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-800">Spending Trends</h2>
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as GroupByOption)}
            className="text-sm border border-slate-300 rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="month">Group by Month</option>
            <option value="accountHead">Group by Account Head</option>
            <option value="category">Group by Category</option>
          </select>
        </div>
      </div>
      
      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-5xl mx-auto bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-md font-semibold text-slate-700 mb-6">
            {groupBy === 'month' ? 'Expense Over Time' : 
             groupBy === 'accountHead' ? 'Expense by Account Head' : 'Expense by Category'}
          </h3>
          
          {chartData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-500">
              <BarChart3 className="w-12 h-12 text-slate-300 mb-3" />
              <p>No expense data available for the active database.</p>
            </div>
          ) : (
            <div className="w-full h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 30,
                    left: 20,
                    bottom: 20,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }} 
                    dy={10}
                    interval={0}
                    angle={groupBy !== 'month' ? -45 : 0}
                    textAnchor={groupBy !== 'month' ? 'end' : 'middle'}
                    height={groupBy !== 'month' ? 80 : 30}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    tickFormatter={(value) => `৳ ${value.toLocaleString()}`}
                  />
                  <Tooltip 
                    cursor={{ fill: '#f1f5f9' }}
                    contentStyle={{ borderRadius: '6px', border: '1px solid #cbd5e1', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => [`৳ ${value.toLocaleString()}`, 'Expense']}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="Expense" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={60} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
