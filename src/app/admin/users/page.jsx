'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Download,
  Crown,
  Ban,
  CheckCircle,
  XCircle,
  RefreshCw,
  Users,
  UserCheck,
  Shield,
  Clock,
} from 'lucide-react';

export default function UserManagement() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterVIP, setFilterVIP] = useState('all');
  const [filterKYC, setFilterKYC] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    vip: 0,
    pendingKYC: 0
  });

  // Fetch users
  useEffect(() => {
    if (session?.user) {
      fetchUsers();
    }
  }, [session]);

  // Apply filters
  useEffect(() => {
    let filtered = users;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(user => user.status === filterStatus);
    }

    // VIP filter
    if (filterVIP !== 'all') {
      filtered = filtered.filter(user => user.vipTier === filterVIP);
    }

    // KYC filter
    if (filterKYC !== 'all') {
      filtered = filtered.filter(user => user.kycStatus === filterKYC);
    }

    setFilteredUsers(filtered);
  }, [searchTerm, filterStatus, filterVIP, filterKYC, users]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/users`);
      const result = await response.json();

      if (result.success) {
        setUsers(result.data);
        setFilteredUsers(result.data);
        
        // Calculate stats
        const total = result.data.length;
        const active = result.data.filter(u => u.status === 'active').length;
        const vip = result.data.filter(u => u.vipTier && u.vipTier !== 'Regular').length;
        const pendingKYC = result.data.filter(u => u.kycStatus === 'pending').length;
        
        setStats({ total, active, vip, pendingKYC });
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (userId, newStatus) => {
    if (!confirm(`Are you sure you want to ${newStatus} this user?`)) return;

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await response.json();

      if (result.success) {
        alert(`✅ User status updated to ${newStatus}`);
        fetchUsers();
      } else {
        alert(`❌ ${result.message || 'Failed to update user'}`);
      }
    } catch (error) {
      console.error('Update error:', error);
      alert('❌ An error occurred');
    }
  };

  const handleUpdateKYC = async (userId, kycStatus) => {
    if (!confirm(`Are you sure you want to ${kycStatus} KYC for this user?`)) return;

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kycStatus }),
      });

      const result = await response.json();

      if (result.success) {
        alert(`✅ KYC status updated to ${kycStatus}`);
        fetchUsers();
      } else {
        alert(`❌ ${result.message || 'Failed to update KYC'}`);
      }
    } catch (error) {
      console.error('Update error:', error);
      alert('❌ An error occurred');
    }
  };

  const handleUpdateVIP = async (userId, vipTier) => {
    const tier = prompt('Enter VIP tier (Regular, VIP 1, VIP 2, VIP 3):', vipTier);
    if (!tier) return;

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vipTier: tier }),
      });

      const result = await response.json();

      if (result.success) {
        alert(`✅ VIP tier updated to ${tier}`);
        fetchUsers();
      } else {
        alert(`❌ ${result.message || 'Failed to update VIP'}`);
      }
    } catch (error) {
      console.error('Update error:', error);
      alert('❌ An error occurred');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-yellow-100 text-yellow-800',
      banned: 'bg-red-100 text-red-800',
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const getKYCBadge = (status) => {
    const badges = {
      approved: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const getVIPBadge = (tier) => {
    if (tier && tier !== 'Regular') {
      return 'bg-purple-100 text-purple-800';
    }
    return 'bg-gray-100 text-gray-800';
  };

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-500 mt-1">Manage all registered users</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={fetchUsers}
            disabled={loading}
            className="btn btn-outline-primary flex items-center gap-2"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button className="btn btn-gradient-primary flex items-center gap-2">
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card bg-gradient-to-br from-purple-500 to-blue-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Users</p>
              <h3 className="text-3xl font-bold mt-1">{stats.total}</h3>
            </div>
            <Users size={40} className="opacity-50" />
          </div>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-teal-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Active Users</p>
              <h3 className="text-3xl font-bold mt-1">{stats.active}</h3>
            </div>
            <UserCheck size={40} className="opacity-50" />
          </div>
        </div>
        <div className="card bg-gradient-to-br from-orange-500 to-pink-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">VIP Members</p>
              <h3 className="text-3xl font-bold mt-1">{stats.vip}</h3>
            </div>
            <Crown size={40} className="opacity-50" />
          </div>
        </div>
        <div className="card bg-gradient-to-br from-red-500 to-orange-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Pending KYC</p>
              <h3 className="text-3xl font-bold mt-1">{stats.pendingKYC}</h3>
            </div>
            <Clock size={40} className="opacity-50" />
          </div>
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
          <select
            value={filterVIP}
            onChange={(e) => setFilterVIP(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All VIP Tiers</option>
            <option value="Regular">Regular</option>
            <option value="VIP 1">VIP 1</option>
            <option value="VIP 2">VIP 2</option>
            <option value="VIP 3">VIP 3</option>
          </select>

          {/* KYC Filter */}
          <select
            value={filterKYC}
            onChange={(e) => setFilterKYC(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All KYC Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="card">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading users...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No users found</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">User</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Contact</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Status</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">VIP Tier</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Balance</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">KYC</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Role</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Joined</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                            {user.name?.charAt(0) || user.email?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{user.name || 'N/A'}</p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-700">{user.phone || 'N/A'}</td>
                      <td className="py-4 px-4">
                        <span className={`badge ${getStatusBadge(user.status)}`}>
                          {user.status || 'active'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`badge ${getVIPBadge(user.vipTier)}`}>
                          {user.vipTier || 'Regular'}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-semibold text-gray-900">
                        ${(user.balance || 0).toFixed(2)}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`badge ${getKYCBadge(user.kycStatus)}`}>
                          {user.kycStatus || 'pending'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`badge ${user.role === 'admin' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                          {user.role || 'user'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-600">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          {user.kycStatus !== 'approved' && (
                            <button
                              onClick={() => handleUpdateKYC(user._id, 'approved')}
                              className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                              title="Approve KYC"
                            >
                              <CheckCircle size={18} className="text-green-600" />
                            </button>
                          )}
                          {user.kycStatus !== 'rejected' && (
                            <button
                              onClick={() => handleUpdateKYC(user._id, 'rejected')}
                              className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                              title="Reject KYC"
                            >
                              <XCircle size={18} className="text-red-600" />
                            </button>
                          )}
                          <button
                            onClick={() => handleUpdateVIP(user._id, user.vipTier)}
                            className="p-2 hover:bg-purple-50 rounded-lg transition-colors"
                            title="Update VIP"
                          >
                            <Crown size={18} className="text-purple-600" />
                          </button>
                          {user.status !== 'banned' && (
                            <button
                              onClick={() => handleUpdateStatus(user._id, 'banned')}
                              className="p-2 hover:bg-orange-50 rounded-lg transition-colors"
                              title="Ban User"
                            >
                              <Ban size={18} className="text-orange-600" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Info */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                Showing {filteredUsers.length} of {users.length} users
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
