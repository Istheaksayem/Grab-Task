'use client';

import { useState, useEffect } from 'react';
import { 
  Download, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  CreditCard,
  ArrowUpCircle,
  ArrowDownCircle,
  RefreshCw,
  Calendar,
  FileText,
  PieChart
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('7');
  const [overview, setOverview] = useState(null);
  const [trends, setTrends] = useState(null);
  const [topUsers, setTopUsers] = useState(null);
  const [vipDistribution, setVipDistribution] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState(null);

  useEffect(() => {
    fetchAllReports();
  }, [dateRange]);

  const fetchAllReports = async () => {
    try {
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      
      // Fetch all reports in parallel
      const [overviewRes, trendsRes, topUsersRes, vipRes, paymentRes] = await Promise.all([
        fetch(`${apiUrl}/api/admin/reports/overview`),
        fetch(`${apiUrl}/api/admin/reports/trends?days=${dateRange}`),
        fetch(`${apiUrl}/api/admin/reports/top-users?limit=10`),
        fetch(`${apiUrl}/api/admin/reports/vip-distribution`),
        fetch(`${apiUrl}/api/admin/reports/payment-methods`)
      ]);

      const overviewData = await overviewRes.json();
      const trendsData = await trendsRes.json();
      const topUsersData = await topUsersRes.json();
      const vipData = await vipRes.json();
      const paymentData = await paymentRes.json();

      if (overviewData.success) setOverview(overviewData.data);
      if (trendsData.success) setTrends(trendsData.data);
      if (topUsersData.success) setTopUsers(topUsersData.data);
      if (vipData.success) setVipDistribution(vipData.data);
      if (paymentData.success) setPaymentMethods(paymentData.data);

    } catch (error) {
      console.error('Failed to fetch reports:', error);
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!overview) return;
    
    // Create CSV content
    const csvContent = `
GrabTask Admin Reports
Generated: ${new Date().toLocaleString()}

=== OVERVIEW ===
Total Users: ${overview.users.total}
Active Users: ${overview.users.active}
VIP Users: ${overview.users.vip}

Total Recharges: ${overview.recharges.total}
Approved Recharges: ${overview.recharges.approved}
Pending Recharges: ${overview.recharges.pending}

Total Withdrawals: ${overview.withdrawals.total}
Approved Withdrawals: ${overview.withdrawals.approved}
Pending Withdrawals: ${overview.withdrawals.pending}

Total Balance in System: $${overview.financial.totalBalance.toFixed(2)}
Total Recharge Amount: $${overview.financial.totalRechargeAmount.toFixed(2)}
Total Withdrawal Amount: $${overview.financial.totalWithdrawalAmount.toFixed(2)}
Net Revenue: $${overview.financial.netRevenue.toFixed(2)}
    `.trim();

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `grabtask-report-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    toast.success('📊 Report exported successfully!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-700 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading reports...</p>
        </div>
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <FileText size={64} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 font-medium">No data available</p>
        </div>
      </div>
    );
  }

  // Calculate percentages and trends
  const rechargeApprovalRate = overview.recharges.total > 0 
    ? ((overview.recharges.approved / overview.recharges.total) * 100).toFixed(1)
    : 0;
  
  const withdrawalApprovalRate = overview.withdrawals.total > 0
    ? ((overview.withdrawals.approved / overview.withdrawals.total) * 100).toFixed(1)
    : 0;

  const avgRechargeAmount = overview.recharges.approved > 0
    ? (overview.financial.totalRechargeAmount / overview.recharges.approved).toFixed(2)
    : 0;

  const avgWithdrawalAmount = overview.withdrawals.approved > 0
    ? (overview.financial.totalWithdrawalAmount / overview.withdrawals.approved).toFixed(2)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-500 mt-1">Comprehensive platform insights and statistics</p>
        </div>
        <div className="flex gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="365">Last Year</option>
          </select>
          <button 
            onClick={fetchAllReports}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all flex items-center gap-2"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
          <button 
            onClick={handleExport}
            className="btn btn-gradient-primary flex items-center gap-2"
          >
            <Download size={18} />
            Export Report
          </button>
        </div>
      </div>

      {/* Key Financial Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-green-700 font-medium">Total Balance</p>
            <DollarSign size={20} className="text-green-600" />
          </div>
          <h3 className="text-3xl font-bold text-green-900">
            ${overview.financial.totalBalance.toFixed(2)}
          </h3>
          <p className="text-xs text-green-600 mt-2">In user accounts</p>
        </div>

        <div className="card bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-blue-700 font-medium">Total Recharges</p>
            <ArrowUpCircle size={20} className="text-blue-600" />
          </div>
          <h3 className="text-3xl font-bold text-blue-900">
            ${overview.financial.totalRechargeAmount.toFixed(2)}
          </h3>
          <p className="text-xs text-blue-600 mt-2">
            {overview.recharges.approved} approved
          </p>
        </div>

        <div className="card bg-gradient-to-br from-red-50 to-pink-50 border-red-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-red-700 font-medium">Total Withdrawals</p>
            <ArrowDownCircle size={20} className="text-red-600" />
          </div>
          <h3 className="text-3xl font-bold text-red-900">
            ${overview.financial.totalWithdrawalAmount.toFixed(2)}
          </h3>
          <p className="text-xs text-red-600 mt-2">
            {overview.withdrawals.approved} approved
          </p>
        </div>

        <div className="card bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-purple-700 font-medium">Net Revenue</p>
            <TrendingUp size={20} className="text-purple-600" />
          </div>
          <h3 className="text-3xl font-bold text-purple-900">
            ${overview.financial.netRevenue.toFixed(2)}
          </h3>
          <p className="text-xs text-purple-600 mt-2">Recharges - Withdrawals</p>
        </div>
      </div>

      {/* User Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Users</p>
            <Users size={20} className="text-indigo-500" />
          </div>
          <h3 className="text-3xl font-bold text-gray-900">{overview.users.total}</h3>
          <div className="flex items-center gap-1 mt-2">
            <TrendingUp size={16} className="text-green-500" />
            <span className="text-sm text-green-500 font-semibold">
              {overview.users.new} new
            </span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Active Users</p>
            <Users size={20} className="text-green-500" />
          </div>
          <h3 className="text-3xl font-bold text-gray-900">{overview.users.active}</h3>
          <div className="flex items-center gap-1 mt-2">
            <span className="text-sm text-gray-500">
              {((overview.users.active / overview.users.total) * 100).toFixed(1)}% of total
            </span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">VIP Users</p>
            <Users size={20} className="text-purple-500" />
          </div>
          <h3 className="text-3xl font-bold text-gray-900">{overview.users.vip}</h3>
          <div className="flex items-center gap-1 mt-2">
            <span className="text-sm text-gray-500">
              {((overview.users.vip / overview.users.total) * 100).toFixed(1)}% of total
            </span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Avg Recharge</p>
            <CreditCard size={20} className="text-blue-500" />
          </div>
          <h3 className="text-3xl font-bold text-gray-900">${avgRechargeAmount}</h3>
          <div className="flex items-center gap-1 mt-2">
            <span className="text-sm text-gray-500">Per transaction</span>
          </div>
        </div>
      </div>

      {/* Transaction Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recharge Stats */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <ArrowUpCircle className="text-blue-600" size={24} />
            Recharge Statistics
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Total Requests</span>
              <span className="text-lg font-bold text-blue-600">{overview.recharges.total}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Approved</span>
              <span className="text-lg font-bold text-green-600">
                {overview.recharges.approved} ({rechargeApprovalRate}%)
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Pending</span>
              <span className="text-lg font-bold text-yellow-600">{overview.recharges.pending}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Rejected</span>
              <span className="text-lg font-bold text-red-600">{overview.recharges.rejected}</span>
            </div>
          </div>
        </div>

        {/* Withdrawal Stats */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <ArrowDownCircle className="text-red-600" size={24} />
            Withdrawal Statistics
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Total Requests</span>
              <span className="text-lg font-bold text-red-600">{overview.withdrawals.total}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Approved</span>
              <span className="text-lg font-bold text-green-600">
                {overview.withdrawals.approved} ({withdrawalApprovalRate}%)
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Pending</span>
              <span className="text-lg font-bold text-yellow-600">{overview.withdrawals.pending}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Rejected</span>
              <span className="text-lg font-bold text-red-600">{overview.withdrawals.rejected}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Trends Charts */}
      {trends && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recharge Trend */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="text-blue-600" size={20} />
              Recharge Trend (Last {dateRange} Days)
            </h3>
            <div className="space-y-3">
              {trends.recharges.length > 0 ? (
                trends.recharges.map((item, index) => {
                  const maxAmount = Math.max(...trends.recharges.map((d) => d.amount));
                  const width = maxAmount > 0 ? (item.amount / maxAmount) * 100 : 0;
                  return (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-600">
                          {new Date(item._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <span className="text-sm font-semibold text-gray-900">
                          ${item.amount.toFixed(2)} ({item.count})
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full transition-all"
                          style={{ width: `${width}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-gray-500 py-8">No recharge data available</p>
              )}
            </div>
          </div>

          {/* Withdrawal Trend */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingDown className="text-red-600" size={20} />
              Withdrawal Trend (Last {dateRange} Days)
            </h3>
            <div className="space-y-3">
              {trends.withdrawals.length > 0 ? (
                trends.withdrawals.map((item, index) => {
                  const maxAmount = Math.max(...trends.withdrawals.map((d) => d.amount));
                  const width = maxAmount > 0 ? (item.amount / maxAmount) * 100 : 0;
                  return (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-600">
                          {new Date(item._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <span className="text-sm font-semibold text-gray-900">
                          ${item.amount.toFixed(2)} ({item.count})
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-red-500 to-pink-500 h-2 rounded-full transition-all"
                          style={{ width: `${width}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-gray-500 py-8">No withdrawal data available</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Top Users Table */}
      {topUsers && topUsers.topRechargers.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="text-purple-600" size={24} />
            Top Users by Recharge Amount
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Rank</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">User</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Email</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Recharges</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Total Amount</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Balance</th>
                </tr>
              </thead>
              <tbody>
                {topUsers.topRechargers.map((item, index) => (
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
                          {item.user.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <span className="font-medium text-gray-900">{item.user.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{item.user.email}</td>
                    <td className="py-3 px-4 font-semibold text-gray-900">{item.count}</td>
                    <td className="py-3 px-4 font-semibold text-green-600">
                      ${item.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-blue-600">
                      ${item.user.balance.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* VIP Distribution */}
        {vipDistribution && vipDistribution.length > 0 && (
          <div className="card">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <PieChart size={20} className="text-purple-600" />
              VIP Distribution
            </h4>
            <div className="space-y-3">
              {vipDistribution.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm text-gray-700 font-medium">{item._id || 'Regular'}</span>
                  <div className="text-right">
                    <span className="text-sm font-semibold text-gray-900">{item.count} users</span>
                    <p className="text-xs text-gray-500">${item.totalBalance.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payment Methods - Recharges */}
        {paymentMethods && paymentMethods.recharges.length > 0 && (
          <div className="card">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <CreditCard size={20} className="text-blue-600" />
              Recharge Methods
            </h4>
            <div className="space-y-3">
              {paymentMethods.recharges.map((item, index) => {
                const total = paymentMethods.recharges.reduce((sum, m) => sum + m.count, 0);
                const percentage = ((item.count / total) * 100).toFixed(1);
                return (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700">{item._id}</span>
                      <span className="text-sm font-semibold text-gray-900">{percentage}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {item.count} transactions • ${item.totalAmount.toFixed(2)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Payment Methods - Withdrawals */}
        {paymentMethods && paymentMethods.withdrawals.length > 0 && (
          <div className="card">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <CreditCard size={20} className="text-red-600" />
              Withdrawal Methods
            </h4>
            <div className="space-y-3">
              {paymentMethods.withdrawals.map((item, index) => {
                const total = paymentMethods.withdrawals.reduce((sum, m) => sum + m.count, 0);
                const percentage = ((item.count / total) * 100).toFixed(1);
                return (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700">{item._id}</span>
                      <span className="text-sm font-semibold text-gray-900">{percentage}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-red-500 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {item.count} transactions • ${item.totalAmount.toFixed(2)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* User Registration Trend */}
      {trends && trends.users.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Calendar className="text-indigo-600" size={20} />
            New User Registrations (Last {dateRange} Days)
          </h3>
          <div className="space-y-3">
            {trends.users.map((item, index) => {
              const maxCount = Math.max(...trends.users.map((d) => d.count));
              const width = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
              return (
                <div key={index}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">
                      {new Date(item._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <span className="text-sm font-semibold text-gray-900">
                      {item.count} {item.count === 1 ? 'user' : 'users'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all"
                      style={{ width: `${width}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
