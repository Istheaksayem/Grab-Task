'use client';

import { useState } from 'react';
import {
  Search,
  CheckCircle,
  XCircle,
  Eye,
  Plus,
  Download,
  Image as ImageIcon,
} from 'lucide-react';

export default function RechargeManagement() {
  const [activeTab, setActiveTab] = useState('pending');

  const recharges = [
    {
      id: '#RCH-1001',
      user: 'John Doe',
      amount: '₹1,000',
      method: 'UPI',
      transactionId: 'UPI2024050412345',
      proof: 'screenshot.jpg',
      status: 'pending',
      date: '2024-05-04 10:30 AM',
    },
    {
      id: '#RCH-1002',
      user: 'Jane Smith',
      amount: '₹5,000',
      method: 'Bank Transfer',
      transactionId: 'BANK2024050412346',
      proof: 'receipt.jpg',
      status: 'approved',
      date: '2024-05-04 09:15 AM',
    },
    {
      id: '#RCH-1003',
      user: 'Mike Johnson',
      amount: '₹500',
      method: 'UPI',
      transactionId: 'UPI2024050412347',
      proof: 'payment.jpg',
      status: 'rejected',
      date: '2024-05-03 05:45 PM',
    },
  ];

  const tabs = [
    { id: 'pending', label: 'Pending', count: 23 },
    { id: 'approved', label: 'Approved', count: 1245 },
    { id: 'rejected', label: 'Rejected', count: 87 },
  ];

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-status-pending',
      approved: 'badge-status-success',
      rejected: 'badge-status-failed',
    };
    return badges[status] || 'badge-secondary';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Recharge Management</h1>
          <p className="text-gray-500 mt-1">Manage user recharge requests</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-gradient-success flex items-center gap-2">
            <Plus size={18} />
            Manual Top-up
          </button>
          <button className="btn btn-outline-primary flex items-center gap-2">
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card bg-gradient-to-br from-yellow-500 to-orange-500 text-white">
          <p className="text-sm opacity-90">Pending Requests</p>
          <h3 className="text-3xl font-bold mt-1">23</h3>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-teal-500 text-white">
          <p className="text-sm opacity-90">Approved Today</p>
          <h3 className="text-3xl font-bold mt-1">145</h3>
        </div>
        <div className="card bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
          <p className="text-sm opacity-90">Total Amount Today</p>
          <h3 className="text-3xl font-bold mt-1">₹2.4L</h3>
        </div>
        <div className="card bg-gradient-to-br from-purple-500 to-pink-500 text-white">
          <p className="text-sm opacity-90">Success Rate</p>
          <h3 className="text-3xl font-bold mt-1">93.5%</h3>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="flex gap-2 border-b border-gray-200 pb-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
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
              placeholder="Search by user, transaction ID..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
            <option>All Methods</option>
            <option>UPI</option>
            <option>Bank Transfer</option>
            <option>Card</option>
          </select>
          <input
            type="date"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Recharge Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">
                  Recharge ID
                </th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">User</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Amount</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Method</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">
                  Transaction ID
                </th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Proof</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Status</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Date</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {recharges.map((recharge) => (
                <tr
                  key={recharge.id}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-4 px-4">
                    <span className="font-mono text-sm font-semibold text-purple-600">
                      {recharge.id}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {recharge.user.charAt(0)}
                      </div>
                      <span className="font-medium text-gray-900">{recharge.user}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-bold text-gray-900 text-lg">{recharge.amount}</td>
                  <td className="py-4 px-4">
                    <span className="badge badge-secondary">{recharge.method}</span>
                  </td>
                  <td className="py-4 px-4 font-mono text-xs text-gray-600">
                    {recharge.transactionId}
                  </td>
                  <td className="py-4 px-4">
                    <button className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm font-semibold">
                      <ImageIcon size={16} />
                      View
                    </button>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`badge ${getStatusBadge(recharge.status)}`}>
                      {recharge.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-600">{recharge.date}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye size={18} className="text-blue-600" />
                      </button>
                      {recharge.status === 'pending' && (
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
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">Showing 1 to 3 of 1,355 recharges</p>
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
