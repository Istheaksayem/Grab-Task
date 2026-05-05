'use client';

import { useState, useEffect } from 'react';
import {
  Users,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
} from 'lucide-react';
import StatsCard from '@/components/admin/StatsCard';
import RevenueChart from '@/components/admin/RevenueChart';
import RecentActivity from '@/components/admin/RecentActivity';

export default function AdminDashboard() {
  const [timeRange, setTimeRange] = useState('7d');
  const [stats, setStats] = useState(null);
  const [quickStats, setQuickStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      
      // Fetch main stats
      const statsResponse = await fetch(`${apiUrl}/api/admin/dashboard/stats?timeRange=${timeRange}`);
      const statsResult = await statsResponse.json();
      
      // Fetch quick stats
      const quickStatsResponse = await fetch(`${apiUrl}/api/admin/dashboard/quick-stats`);
      const quickStatsResult = await quickStatsResponse.json();
      
      if (statsResult.success) {
        setStats(statsResult.data);
      }
      
      if (quickStatsResult.success) {
        setQuickStats(quickStatsResult.data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const statsCards = stats ? [
    {
      title: 'Total Users',
      value: stats.totalUsers.value.toLocaleString(),
      change: stats.totalUsers.change,
      trend: stats.totalUsers.trend,
      icon: Users,
      gradient: 'from-purple-500 to-blue-500',
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.value.toFixed(2)}`,
      change: stats.totalRevenue.change,
      trend: stats.totalRevenue.trend,
      icon: DollarSign,
      gradient: 'from-green-500 to-teal-500',
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders.value.toLocaleString(),
      change: stats.totalOrders.change,
      trend: stats.totalOrders.trend,
      icon: ShoppingCart,
      gradient: 'from-orange-500 to-pink-500',
    },
    {
      title: 'Pending Withdrawals',
      value: `$${stats.pendingWithdrawals.value.toFixed(2)}`,
      change: stats.pendingWithdrawals.change,
      trend: stats.pendingWithdrawals.trend,
      icon: TrendingUp,
      gradient: 'from-red-500 to-orange-500',
    },
  ] : [];

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, Admin</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all flex items-center gap-2"
            title="Refresh dashboard"
          >
            <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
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
        {statsCards.map((stat, index) => (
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
          {quickStats ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Active Users</p>
                  <p className="text-xl font-bold text-purple-600">{quickStats.activeUsers.toLocaleString()}</p>
                </div>
                <ArrowUpRight className="text-purple-600" size={24} />
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Completed Today</p>
                  <p className="text-xl font-bold text-green-600">{quickStats.completedToday}</p>
                </div>
                <ArrowUpRight className="text-green-600" size={24} />
              </div>
              <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Pending KYC</p>
                  <p className="text-xl font-bold text-orange-600">{quickStats.pendingKYC}</p>
                </div>
                <ArrowDownRight className="text-orange-600" size={24} />
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">VIP Members</p>
                  <p className="text-xl font-bold text-blue-600">{quickStats.vipMembers}</p>
                </div>
                <ArrowUpRight className="text-blue-600" size={24} />
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-700 mx-auto"></div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <RecentActivity />
    </div>
  );
}
