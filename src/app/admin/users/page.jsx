'use client';

import { useState } from 'react';
import {
  Search,
  Filter,
  Download,
  UserCheck,
  UserX,
  Crown,
  Ban,
  CheckCircle,
  XCircle,
  MoreVertical,
} from 'lucide-react';

export default function UserManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedUsers, setSelectedUsers] = useState([]);

  const users = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+91 98765 43210',
      status: 'active',
      vipTier: 'VIP 3',
      balance: '₹12,450',
      kycStatus: 'approved',
      joinedDate: '2024-01-15',
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane@example.com',
      phone: '+91 98765 43211',
      status: 'active',
      vipTier: 'VIP 1',
      balance: '₹8,230',
      kycStatus: 'pending',
      joinedDate: '2024-02-20',
    },
    {
      id: 3,
      name: 'Mike Johnson',
      email: 'mike@example.com',
      phone: '+91 98765 43212',
      status: 'banned',
      vipTier: 'Regular',
      balance: '₹0',
      kycStatus: 'rejected',
      joinedDate: '2024-01-10',
    },
    {
      id: 4,
      name: 'Sarah Williams',
      email: 'sarah@example.com',
      phone: '+91 98765 43213',
      status: 'active',
      vipTier: 'VIP 2',
      balance: '₹15,670',
      kycStatus: 'approved',
      joinedDate: '2024-03-05',
    },
    {
      id: 5,
      name: 'David Brown',
      email: 'david@example.com',
      phone: '+91 98765 43214',
      status: 'inactive',
      vipTier: 'Regular',
      balance: '₹2,100',
      kycStatus: 'pending',
      joinedDate: '2024-04-12',
    },
  ];

  const getStatusBadge = (status) => {
    const badges = {
      active: 'badge-status-success',
      inactive: 'badge-status-pending',
      banned: 'badge-status-failed',
    };
    return badges[status] || 'badge-secondary';
  };

  const getKYCBadge = (status) => {
    const badges = {
      approved: 'badge-success',
      pending: 'badge-warning',
      rejected: 'badge-danger',
    };
    return badges[status] || 'badge-secondary';
  };

  const getVIPBadge = (tier) => {
    if (tier.includes('VIP')) {
      return 'badge-primary';
    }
    return 'badge-secondary';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-500 mt-1">Manage all registered users</p>
        </div>
        <button className="btn btn-gradient-primary flex items-center gap-2">
          <Download size={18} />
          Export Users
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card bg-gradient-to-br from-purple-500 to-blue-500 text-white">
          <p className="text-sm opacity-90">Total Users</p>
          <h3 className="text-3xl font-bold mt-1">12,543</h3>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-teal-500 text-white">
          <p className="text-sm opacity-90">Active Users</p>
          <h3 className="text-3xl font-bold mt-1">9,821</h3>
        </div>
        <div className="card bg-gradient-to-br from-orange-500 to-pink-500 text-white">
          <p className="text-sm opacity-90">VIP Members</p>
          <h3 className="text-3xl font-bold mt-1">892</h3>
        </div>
        <div className="card bg-gradient-to-br from-red-500 to-orange-500 text-white">
          <p className="text-sm opacity-90">Pending KYC</p>
          <h3 className="text-3xl font-bold mt-1">45</h3>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="banned">Banned</option>
          </select>

          {/* VIP Filter */}
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
            <option value="all">All VIP Tiers</option>
            <option value="regular">Regular</option>
            <option value="vip1">VIP 1</option>
            <option value="vip2">VIP 2</option>
            <option value="vip3">VIP 3</option>
          </select>

          {/* KYC Filter */}
          <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
            <option value="all">All KYC Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-4 px-4">
                  <input type="checkbox" className="rounded" />
                </th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">User</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Contact</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Status</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">VIP Tier</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Balance</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">KYC</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Joined</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-4 px-4">
                    <input type="checkbox" className="rounded" />
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-700">{user.phone}</td>
                  <td className="py-4 px-4">
                    <span className={`badge ${getStatusBadge(user.status)}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`badge ${getVIPBadge(user.vipTier)}`}>
                      {user.vipTier}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-semibold text-gray-900">{user.balance}</td>
                  <td className="py-4 px-4">
                    <span className={`badge ${getKYCBadge(user.kycStatus)}`}>
                      {user.kycStatus}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-600">{user.joinedDate}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                        title="Approve KYC"
                      >
                        <CheckCircle size={18} className="text-green-600" />
                      </button>
                      <button
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                        title="Reject KYC"
                      >
                        <XCircle size={18} className="text-red-600" />
                      </button>
                      <button
                        className="p-2 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Upgrade VIP"
                      >
                        <Crown size={18} className="text-purple-600" />
                      </button>
                      <button
                        className="p-2 hover:bg-orange-50 rounded-lg transition-colors"
                        title="Ban User"
                      >
                        <Ban size={18} className="text-orange-600" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <MoreVertical size={18} className="text-gray-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">Showing 1 to 5 of 12,543 users</p>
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
