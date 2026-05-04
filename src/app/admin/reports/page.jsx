'use client';

import { useState } from 'react';
import { Download, TrendingUp, TrendingDown, DollarSign, Users, ShoppingCart } from 'lucide-react';

export default function Reports() {
  const [dateRange, setDateRange] = useState('30d');
  const [reportType, setReportType] = useState('revenue');

  const revenueData = [
    { date: 'May 1', revenue: 12500, orders: 145, users: 23 },
    { date: 'May 2', revenue: 15200, orders: 178, users: 31 },
    { date: 'May 3', revenue: 13800, orders: 156, users: 28 },
    { date: 'May 4', revenue: 16500, orders: 192, users: 35 },
  ];

  const topUsers = [
    { name: 'John Doe', orders: 45, revenue: '₹12,450', commission: '₹1,245' },
    { name: 'Jane Smith', orders: 38, revenue: '₹10,230', commission: '₹1,023' },
    { name: 'Mike Johnson', orders: 32, revenue: '₹8,900', commission: '₹890' },
    { name: 'Sarah Williams', orders: 28, revenue: '₹7,650', commission: '₹765' },
    { name: 'David Brown', orders: 25, revenue: '₹6,800', commission: '₹680' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-500 mt-1">View detailed platform analytics</p>
        </div>
        <div className="flex gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="1y">Last Year</option>
          </select>
          <button className="btn btn-gradient-primary flex items-center gap-2">
            <Download size={18} />
            Export Report
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Revenue</p>
            <DollarSign size={20} className="text-green-500" />
          </div>
          <h3 className="text-3xl font-bold text-gray-900">₹4.5L</h3>
          <div className="flex items-center gap-1 mt-2">
            <TrendingUp size={16} className="text-green-500" />
            <span className="text-sm text-green-500 font-semibold">+18.2%</span>
            <span className="text-sm text-gray-500">vs last period</span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Orders</p>
            <ShoppingCart size={20} className="text-blue-500" />
          </div>
          <h3 className="text-3xl font-bold text-gray-900">8,234</h3>
          <div className="flex items-center gap-1 mt-2">
            <TrendingUp size={16} className="text-green-500" />
            <span className="text-sm text-green-500 font-semibold">+12.5%</span>
            <span className="text-sm text-gray-500">vs last period</span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Active Users</p>
            <Users size={20} className="text-purple-500" />
          </div>
          <h3 className="text-3xl font-bold text-gray-900">3,421</h3>
          <div className="flex items-center gap-1 mt-2">
            <TrendingUp size={16} className="text-green-500" />
            <span className="text-sm text-green-500 font-semibold">+8.7%</span>
            <span className="text-sm text-gray-500">vs last period</span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Avg Order Value</p>
            <DollarSign size={20} className="text-orange-500" />
          </div>
          <h3 className="text-3xl font-bold text-gray-900">₹546</h3>
          <div className="flex items-center gap-1 mt-2">
            <TrendingDown size={16} className="text-red-500" />
            <span className="text-sm text-red-500 font-semibold">-3.2%</span>
            <span className="text-sm text-gray-500">vs last period</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend</h3>
          <div className="space-y-3">
            {revenueData.map((item, index) => {
              const maxRevenue = Math.max(...revenueData.map((d) => d.revenue));
              const width = (item.revenue / maxRevenue) * 100;
              return (
                <div key={index}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">{item.date}</span>
                    <span className="text-sm font-semibold text-gray-900">₹{item.revenue}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${width}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Orders Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Orders Trend</h3>
          <div className="space-y-3">
            {revenueData.map((item, index) => {
              const maxOrders = Math.max(...revenueData.map((d) => d.orders));
              const width = (item.orders / maxOrders) * 100;
              return (
                <div key={index}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">{item.date}</span>
                    <span className="text-sm font-semibold text-gray-900">{item.orders} orders</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-500 to-teal-500 h-2 rounded-full transition-all"
                      style={{ width: `${width}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Users Table */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Users</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Rank</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">User</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Orders</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Revenue</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                  Commission Paid
                </th>
              </tr>
            </thead>
            <tbody>
              {topUsers.map((user, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                        index === 0
                          ? 'bg-yellow-100 text-yellow-700'
                          : index === 1
                          ? 'bg-gray-100 text-gray-700'
                          : index === 2
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      {index + 1}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {user.name.charAt(0)}
                      </div>
                      <span className="font-medium text-gray-900">{user.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-semibold text-gray-900">{user.orders}</td>
                  <td className="py-3 px-4 font-semibold text-green-600">{user.revenue}</td>
                  <td className="py-3 px-4 font-semibold text-purple-600">{user.commission}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h4 className="font-semibold text-gray-900 mb-3">Task Distribution</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Product Review</span>
              <span className="text-sm font-semibold text-gray-900">35%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-purple-500 h-2 rounded-full" style={{ width: '35%' }}></div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Survey</span>
              <span className="text-sm font-semibold text-gray-900">28%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{ width: '28%' }}></div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">App Testing</span>
              <span className="text-sm font-semibold text-gray-900">22%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: '22%' }}></div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Data Entry</span>
              <span className="text-sm font-semibold text-gray-900">15%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-orange-500 h-2 rounded-full" style={{ width: '15%' }}></div>
            </div>
          </div>
        </div>

        <div className="card">
          <h4 className="font-semibold text-gray-900 mb-3">VIP Distribution</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2 bg-purple-50 rounded">
              <span className="text-sm text-gray-700">VIP 3</span>
              <span className="text-sm font-semibold text-purple-600">245 users</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
              <span className="text-sm text-gray-700">VIP 2</span>
              <span className="text-sm font-semibold text-blue-600">487 users</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-green-50 rounded">
              <span className="text-sm text-gray-700">VIP 1</span>
              <span className="text-sm font-semibold text-green-600">892 users</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-700">Regular</span>
              <span className="text-sm font-semibold text-gray-600">10,919 users</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h4 className="font-semibold text-gray-900 mb-3">Payment Methods</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
              <span className="text-sm text-gray-700">UPI</span>
              <span className="text-sm font-semibold text-blue-600">65%</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-green-50 rounded">
              <span className="text-sm text-gray-700">Bank Transfer</span>
              <span className="text-sm font-semibold text-green-600">25%</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-purple-50 rounded">
              <span className="text-sm text-gray-700">Wallet</span>
              <span className="text-sm font-semibold text-purple-600">10%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
