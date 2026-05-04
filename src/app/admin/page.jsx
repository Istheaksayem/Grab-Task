'use client';

import { useState } from 'react';
import {
  Users,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import StatsCard from '@/components/admin/StatsCard';
import RevenueChart from '@/components/admin/RevenueChart';
import RecentActivity from '@/components/admin/RecentActivity';

export default function AdminDashboard() {
  const [timeRange, setTimeRange] = useState('7d');

  const stats = [
    {
      title: 'Total Users',
      value: '12,543',
      change: '+12.5%',
      trend: 'up',
      icon: Users,
      gradient: 'from-purple-500 to-blue-500',
    },
    {
      title: 'Total Revenue',
      value: '₹45,231',
      change: '+23.1%',
      trend: 'up',
      icon: DollarSign,
      gradient: 'from-green-500 to-teal-500',
    },
    {
      title: 'Total Orders',
      value: '8,234',
      change: '+8.2%',
      trend: 'up',
      icon: ShoppingCart,
      gradient: 'from-orange-500 to-pink-500',
    },
    {
      title: 'Pending Withdrawals',
      value: '₹12,450',
      change: '-5.4%',
      trend: 'down',
      icon: TrendingUp,
      gradient: 'from-red-500 to-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, Admin</p>
        </div>
        <div className="flex gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2">
          <RevenueChart timeRange={timeRange} />
        </div>

        {/* Quick Stats */}
        <div className="card space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Quick Stats</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Active Users</p>
                <p className="text-xl font-bold text-purple-600">3,421</p>
              </div>
              <ArrowUpRight className="text-purple-600" size={24} />
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Completed Today</p>
                <p className="text-xl font-bold text-green-600">234</p>
              </div>
              <ArrowUpRight className="text-green-600" size={24} />
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Pending KYC</p>
                <p className="text-xl font-bold text-orange-600">45</p>
              </div>
              <ArrowDownRight className="text-orange-600" size={24} />
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">VIP Members</p>
                <p className="text-xl font-bold text-blue-600">892</p>
              </div>
              <ArrowUpRight className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <RecentActivity />
    </div>
  );
}
