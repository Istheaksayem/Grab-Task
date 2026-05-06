'use client';

import { TrendingUp } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function RevenueChart({ timeRange }) {
  const [chartData, setChartData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [growth, setGrowth] = useState('+0.0%');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRevenueData();
  }, [timeRange]);

  const fetchRevenueData = async () => {
    try {
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/admin/dashboard/revenue-chart?timeRange=${timeRange}`);
      const result = await response.json();
      
      if (result.success) {
        setChartData(result.data.chartData);
        setTotalRevenue(result.data.totalRevenue);
        setGrowth(result.data.growth);
      }
    } catch (error) {
      console.error('Failed to fetch revenue data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700"></div>
        </div>
      </div>
    );
  }

  const maxRevenue = Math.max(...chartData.map((d) => d.revenue), 1);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Revenue Overview</h3>
          <p className="text-sm text-gray-500 mt-1">Daily revenue for the selected period</p>
        </div>
        <div className="flex items-center gap-2 text-green-500">
          <TrendingUp size={20} />
          <span className="text-sm font-semibold">{growth}</span>
        </div>
      </div>

      {/* Simple Bar Chart */}
      <div className="flex items-end justify-between gap-4 h-64">
        {chartData.length > 0 ? (
          chartData.map((item, index) => {
            const height = maxRevenue > 0 ? (item.revenue / maxRevenue) * 100 : 0;
            return (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex flex-col items-center justify-end h-full">
                  <div className="text-xs font-semibold text-gray-700 mb-2">
                    {item.revenue > 0 ? `$${(item.revenue / 1000).toFixed(1)}k` : '$0'}
                  </div>
                  <div
                    className="w-full bg-gradient-to-t from-purple-500 to-blue-500 rounded-t-lg transition-all hover:opacity-80 cursor-pointer"
                    style={{ height: `${Math.max(height, 2)}%` }}
                    title={`$${item.revenue.toFixed(2)}`}
                  ></div>
                </div>
                <span className="text-xs text-gray-600 font-medium">{item.day}</span>
              </div>
            );
          })
        ) : (
          <div className="w-full flex items-center justify-center h-full text-gray-500">
            No revenue data available
          </div>
        )}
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
          <p className="text-xl font-bold text-gray-900">${totalRevenue.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}
