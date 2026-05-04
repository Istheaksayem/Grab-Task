'use client';

import { TrendingUp } from 'lucide-react';

export default function RevenueChart({ timeRange }) {
  // Mock data - replace with real data
  const data = [
    { day: 'Mon', revenue: 4200 },
    { day: 'Tue', revenue: 5100 },
    { day: 'Wed', revenue: 4800 },
    { day: 'Thu', revenue: 6200 },
    { day: 'Fri', revenue: 7100 },
    { day: 'Sat', revenue: 8500 },
    { day: 'Sun', revenue: 7800 },
  ];

  const maxRevenue = Math.max(...data.map((d) => d.revenue));

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Revenue Overview</h3>
          <p className="text-sm text-gray-500 mt-1">Daily revenue for the selected period</p>
        </div>
        <div className="flex items-center gap-2 text-green-500">
          <TrendingUp size={20} />
          <span className="text-sm font-semibold">+18.2%</span>
        </div>
      </div>

      {/* Simple Bar Chart */}
      <div className="flex items-end justify-between gap-4 h-64">
        {data.map((item, index) => {
          const height = (item.revenue / maxRevenue) * 100;
          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex flex-col items-center justify-end h-full">
                <div className="text-xs font-semibold text-gray-700 mb-2">
                  ₹{(item.revenue / 1000).toFixed(1)}k
                </div>
                <div
                  className="w-full bg-gradient-to-t from-purple-500 to-blue-500 rounded-t-lg transition-all hover:opacity-80 cursor-pointer"
                  style={{ height: `${height}%` }}
                  title={`₹${item.revenue}`}
                ></div>
              </div>
              <span className="text-xs text-gray-600 font-medium">{item.day}</span>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"></div>
            <span className="text-sm text-gray-600">Revenue</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Total Revenue</p>
          <p className="text-xl font-bold text-gray-900">₹43,700</p>
        </div>
      </div>
    </div>
  );
}
