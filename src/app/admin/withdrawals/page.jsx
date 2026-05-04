'use client';

import { useState } from 'react';
import {
  Search,
  CheckCircle,
  XCircle,
  Eye,
  Send,
  Download,
  AlertCircle,
} from 'lucide-react';

export default function WithdrawalManagement() {
  const [activeTab, setActiveTab] = useState('pending');

  const withdrawals = [
    {
      id: '#WTH-2001',
      user: 'John Doe',
      amount: '₹1,200',
      method: 'UPI',
      accountDetails: 'john@upi',
      status: 'pending',
      date: '2024-05-04 11:30 AM',
      balance: '₹12,450',
    },
    {
      id: '#WTH-2002',
      user: 'Jane Smith',
      amount: '₹5,500',
      method: 'Bank Transfer',
      accountDetails: 'HDFC Bank - ****4567',
      status: 'approved',
      date: '2024-05-04 10:15 AM',
      balance: '₹8,230',
    },
    {
      id: '#WTH-2003',
      user: 'Mike Johnson',
      amount: '₹800',
      method: 'UPI',
      accountDetails: 'mike@paytm',
      status: 'processing',
      date: '2024-05-03 06:45 PM',
      balance: '₹2,100',
    },
    {
      id: '#WTH-2004',
      user: 'Sarah Williams',
      amount: '₹3,200',
      method: 'Bank Transfer',
      accountDetails: 'ICICI Bank - ****8901',
      status: 'completed',
      date: '2024-05-03 03:20 PM',
      balance: '₹15,670',
    },
  ];

  const tabs = [
    { id: 'pending', label: 'Pending', count: 45 },
    { id: 'approved', label: 'Approved', count: 12 },
    { id: 'processing', label: 'Processing', count: 8 },
    { id: 'completed', label: 'Completed', count: 2341 },
    { id: 'rejected', label: 'Rejected', count: 156 },
  ];

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-status-pending',
      approved: 'badge-success',
      processing: 'badge-activity',
      completed: 'badge-status-success',
      rejected: 'badge-status-failed',
    };
    return badges[status] || 'badge-secondary';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Withdrawal Management</h1>
          <p className="text-gray-500 mt-1">Process user withdrawal requests</p>
        </div>
        <button className="btn btn-outline-primary flex items-center gap-2">
          <Download size={18} />
          Export Report
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card bg-gradient-to-br from-yellow-500 to-orange-500 text-white">
          <p className="text-sm opacity-90">Pending Withdrawals</p>
          <h3 className="text-3xl font-bold mt-1">₹12,450</h3>
          <p className="text-xs opacity-75 mt-1">45 requests</p>
        </div>
        <div className="card bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
          <p className="text-sm opacity-90">Processing</p>
          <h3 className="text-3xl font-bold mt-1">₹8,200</h3>
          <p className="text-xs opacity-75 mt-1">8 requests</p>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-teal-500 text-white">
          <p className="text-sm opacity-90">Completed Today</p>
          <h3 className="text-3xl font-bold mt-1">₹1.8L</h3>
          <p className="text-xs opacity-75 mt-1">67 requests</p>
        </div>
        <div className="card bg-gradient-to-br from-purple-500 to-pink-500 text-white">
          <p className="text-sm opacity-90">Success Rate</p>
          <h3 className="text-3xl font-bold mt-1">94.2%</h3>
          <p className="text-xs opacity-75 mt-1">Last 30 days</p>
        </div>
      </div>

      {/* Alert Banner */}
      <div className="card bg-orange-50 border-l-4 border-orange-500">
        <div className="flex items-start gap-3">
          <AlertCircle className="text-orange-500 mt-1" size={20} />
          <div>
            <h4 className="font-semibold text-orange-900">Attention Required</h4>
            <p className="text-sm text-orange-700 mt-1">
              You have 45 pending withdrawal requests waiting for approval. Average processing time
              is 2 hours.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="flex gap-2 border-b border-gray-200 pb-4 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.label}
              <span className="ml-2 text-xs opacity-75">({tab.count})</span>
            </button>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mt-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by user, withdrawal ID..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
            <option>All Methods</option>
            <option>UPI</option>
            <option>Bank Transfer</option>
            <option>Wallet</option>
          </select>
          <input
            type="date"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Withdrawal Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">
                  Withdrawal ID
                </th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">User</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Amount</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Method</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">
                  Account Details
                </th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">
                  User Balance
                </th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Status</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Date</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {withdrawals.map((withdrawal) => (
                <tr
                  key={withdrawal.id}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-4 px-4">
                    <span className="font-mono text-sm font-semibold text-purple-600">
                      {withdrawal.id}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {withdrawal.user.charAt(0)}
                      </div>
                      <span className="font-medium text-gray-900">{withdrawal.user}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-bold text-gray-900 text-lg">
                    {withdrawal.amount}
                  </td>
                  <td className="py-4 px-4">
                    <span className="badge badge-secondary">{withdrawal.method}</span>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-600">{withdrawal.accountDetails}</td>
                  <td className="py-4 px-4 font-semibold text-green-600">{withdrawal.balance}</td>
                  <td className="py-4 px-4">
                    <span className={`badge ${getStatusBadge(withdrawal.status)}`}>
                      {withdrawal.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-600">{withdrawal.date}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye size={18} className="text-blue-600" />
                      </button>
                      {withdrawal.status === 'pending' && (
                        <>
                          <button
                            className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                            title="Approve"
                          >
                            <CheckCircle size={18} className="text-green-600" />
                          </button>
                          <button
                            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                            title="Reject"
                          >
                            <XCircle size={18} className="text-red-600" />
                          </button>
                        </>
                      )}
                      {withdrawal.status === 'approved' && (
                        <button
                          className="p-2 hover:bg-purple-50 rounded-lg transition-colors"
                          title="Mark as Paid"
                        >
                          <Send size={18} className="text-purple-600" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">Showing 1 to 4 of 2,562 withdrawals</p>
          <div className="flex gap-2">
            <button className="btn btn-outline-secondary btn-sm">Previous</button>
            <button className="btn btn-primary btn-sm">1</button>
            <button className="btn btn-outline-secondary btn-sm">2</button>
            <button className="btn btn-outline-secondary btn-sm">3</button>
            <button className="btn btn-outline-secondary btn-sm">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
