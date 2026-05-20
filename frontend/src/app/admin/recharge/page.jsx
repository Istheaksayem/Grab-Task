'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  Search,
  CheckCircle,
  XCircle,
  Eye,
  Download,
  RefreshCw,
  Clock,
  TrendingUp,
  DollarSign,
} from 'lucide-react';

export default function RechargeManagement() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState('pending');
  const [recharges, setRecharges] = useState([]);
  const [filteredRecharges, setFilteredRecharges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    pending: { count: 0, amount: 0 },
    approved: { count: 0, amount: 0 },
    rejected: { count: 0 }
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecharge, setSelectedRecharge] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch recharges and stats
  useEffect(() => {
    if (session?.user) {
      fetchRecharges();
      fetchStats();
    }
  }, [session, activeTab]);

  // Filter recharges based on search
  useEffect(() => {
    if (searchTerm) {
      const filtered = recharges.filter(r => 
        r.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r._id.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredRecharges(filtered);
    } else {
      setFilteredRecharges(recharges);
    }
  }, [searchTerm, recharges]);

  const fetchRecharges = async () => {
    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/admin/recharges?status=${activeTab}`);
      const result = await response.json();
      
      if (result.success) {
        setRecharges(result.data);
        setFilteredRecharges(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch recharges:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/admin/recharges/stats/summary`);
      const result = await response.json();
      
      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const executeApprove = async (rechargeId) => {
    setActionLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/admin/recharges/${rechargeId}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminEmail: session.user.email,
          adminId: session.user.id,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success(`Recharge approved! New balance: $${result.data.newBalance}`);
        fetchRecharges();
        fetchStats();
      } else {
        toast.error(result.message || 'Failed to approve recharge');
      }
    } catch (error) {
      console.error('Approve error:', error);
      toast.error('An error occurred while approving');
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = (rechargeId) => {
    toast((t) => (
      <div className="flex flex-col gap-2">
        <span className="text-white font-medium">Are you sure you want to approve this recharge request?</span>
        <div className="flex justify-end gap-2 mt-1">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-3 py-1.5 text-xs font-semibold text-gray-300 bg-zinc-700 hover:bg-zinc-600 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              toast.dismiss(t.id);
              executeApprove(rechargeId);
            }}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors"
          >
            Approve
          </button>
        </div>
      </div>
    ), {
      duration: 10000,
    });
  };

  const handleReject = async (rechargeId) => {
    if (!rejectReason.trim()) {
      toast.error('Please enter a rejection reason');
      return;
    }

    setActionLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/admin/recharges/${rechargeId}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminEmail: session.user.email,
          adminId: session.user.id,
          reason: rejectReason,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success('Recharge request rejected');
        setShowModal(false);
        setRejectReason('');
        setSelectedRecharge(null);
        fetchRecharges();
        fetchStats();
      } else {
        toast.error(result.message || 'Failed to reject recharge');
      }
    } catch (error) {
      console.error('Reject error:', error);
      toast.error('An error occurred while rejecting');
    } finally {
      setActionLoading(false);
    }
  };

  const openRejectModal = (recharge) => {
    setSelectedRecharge(recharge);
    setShowModal(true);
  };

  const tabs = [
    { id: 'pending', label: 'Pending', count: stats.pending.count },
    { id: 'approved', label: 'Approved', count: stats.approved.count },
    { id: 'rejected', label: 'Rejected', count: stats.rejected.count },
  ];

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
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
          <h1 className="text-3xl font-bold text-gray-900">Recharge Management</h1>
          <p className="text-gray-500 mt-1">Manage user recharge requests</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => { fetchRecharges(); fetchStats(); }}
            className="btn btn-outline-primary flex items-center gap-2"
            disabled={loading}
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            Refresh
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
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Pending Requests</p>
              <h3 className="text-3xl font-bold mt-1">{stats.pending.count}</h3>
              <p className="text-xs opacity-75 mt-1">${stats.pending.amount.toFixed(2)}</p>
            </div>
            <Clock size={40} className="opacity-50" />
          </div>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-teal-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Approved Total</p>
              <h3 className="text-3xl font-bold mt-1">{stats.approved.count}</h3>
              <p className="text-xs opacity-75 mt-1">${stats.approved.amount.toFixed(2)}</p>
            </div>
            <CheckCircle size={40} className="opacity-50" />
          </div>
        </div>
        <div className="card bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Amount</p>
              <h3 className="text-3xl font-bold mt-1">${(stats.pending.amount + stats.approved.amount).toFixed(2)}</h3>
              <p className="text-xs opacity-75 mt-1">All time</p>
            </div>
            <DollarSign size={40} className="opacity-50" />
          </div>
        </div>
        <div className="card bg-gradient-to-br from-purple-500 to-pink-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Rejected</p>
              <h3 className="text-3xl font-bold mt-1">{stats.rejected.count}</h3>
              <p className="text-xs opacity-75 mt-1">Total rejected</p>
            </div>
            <XCircle size={40} className="opacity-50" />
          </div>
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

        {/* Search */}
        <div className="flex flex-col md:flex-row gap-4 mt-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by user, email, ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>
      </div>

      {/* Recharge Table */}
      <div className="card">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading recharges...</p>
          </div>
        ) : filteredRecharges.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No {activeTab} recharge requests found</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">User</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Email</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Amount</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Method</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Status</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Requested</th>
                    {activeTab === 'approved' && (
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Approved By</th>
                    )}
                    {activeTab === 'rejected' && (
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Reason</th>
                    )}
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecharges.map((recharge) => (
                    <tr
                      key={recharge._id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                            {recharge.userName?.charAt(0) || 'U'}
                          </div>
                          <span className="font-medium text-gray-900">{recharge.userName || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-600">{recharge.userEmail}</td>
                      <td className="py-4 px-4 font-bold text-gray-900 text-lg">${recharge.amount.toFixed(2)}</td>
                      <td className="py-4 px-4">
                        <span className="badge badge-secondary">{recharge.paymentMethod}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`badge ${getStatusBadge(recharge.status)}`}>
                          {recharge.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-600">
                        {new Date(recharge.requestedAt).toLocaleString()}
                      </td>
                      {activeTab === 'approved' && (
                        <td className="py-4 px-4 text-sm text-gray-600">
                          {recharge.approvedBy || 'N/A'}
                        </td>
                      )}
                      {activeTab === 'rejected' && (
                        <td className="py-4 px-4 text-sm text-red-600">
                          {recharge.rejectionReason || 'No reason provided'}
                        </td>
                      )}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          {recharge.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApprove(recharge._id)}
                                disabled={actionLoading}
                                className="p-2 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                                title="Approve"
                              >
                                <CheckCircle size={18} className="text-green-600" />
                              </button>
                              <button
                                onClick={() => openRejectModal(recharge)}
                                disabled={actionLoading}
                                className="p-2 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                title="Reject"
                              >
                                <XCircle size={18} className="text-red-600" />
                              </button>
                            </>
                          )}
                          {recharge.status !== 'pending' && (
                            <span className="text-sm text-gray-400">No actions</span>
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
                Showing {filteredRecharges.length} of {recharges.length} recharges
              </p>
            </div>
          </>
        )}
      </div>

      {/* Reject Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Reject Recharge Request</h3>
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                User: <span className="font-semibold">{selectedRecharge?.userName}</span>
              </p>
              <p className="text-sm text-gray-600 mb-2">
                Amount: <span className="font-semibold">${selectedRecharge?.amount.toFixed(2)}</span>
              </p>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rejection Reason *
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Enter reason for rejection..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                rows="4"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowModal(false);
                  setRejectReason('');
                  setSelectedRecharge(null);
                }}
                disabled={actionLoading}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(selectedRecharge._id)}
                disabled={actionLoading || !rejectReason.trim()}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {actionLoading ? 'Rejecting...' : 'Reject Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
