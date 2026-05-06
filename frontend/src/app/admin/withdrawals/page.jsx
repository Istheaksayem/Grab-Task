'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  Search,
  CheckCircle,
  XCircle,
  Eye,
  Download,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

export default function WithdrawalManagement() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState('pending');
  const [withdrawals, setWithdrawals] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  // Fetch withdrawals
  const fetchWithdrawals = async () => {
    try {
      setLoading(true);
      const statusFilter = activeTab === 'all' ? '' : `?status=${activeTab}`;
      const response = await fetch(`${apiUrl}/api/admin/withdrawals${statusFilter}`);
      const result = await response.json();
      
      if (result.success) {
        setWithdrawals(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch withdrawals:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/admin/withdrawals/stats/summary`);
      const result = await response.json();
      
      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
    fetchStats();
    
    // Auto-refresh every 5 seconds
    const interval = setInterval(() => {
      fetchWithdrawals();
      fetchStats();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [activeTab]);

  // Approve withdrawal
  const handleApprove = async (withdrawalId) => {
    if (!confirm('Are you sure you want to approve this withdrawal?')) return;

    try {
      const response = await fetch(`${apiUrl}/api/admin/withdrawals/${withdrawalId}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminEmail: session?.user?.email,
        }),
      });

      const result = await response.json();

      if (result.success) {
        alert(`Withdrawal approved! New balance: $${result.data.newBalance.toFixed(2)}`);
        fetchWithdrawals();
        fetchStats();
      } else {
        alert(result.message || 'Failed to approve withdrawal');
      }
    } catch (error) {
      console.error('Approve error:', error);
      alert('Failed to approve withdrawal');
    }
  };

  // Reject withdrawal
  const handleReject = async () => {
    if (!selectedWithdrawal || !rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/admin/withdrawals/${selectedWithdrawal._id}/reject`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminEmail: session?.user?.email,
          reason: rejectionReason,
        }),
      });

      const result = await response.json();

      if (result.success) {
        alert('Withdrawal rejected successfully');
        setShowRejectModal(false);
        setSelectedWithdrawal(null);
        setRejectionReason('');
        fetchWithdrawals();
        fetchStats();
      } else {
        alert(result.message || 'Failed to reject withdrawal');
      }
    } catch (error) {
      console.error('Reject error:', error);
      alert('Failed to reject withdrawal');
    }
  };

  const tabs = [
    { id: 'all', label: 'All', count: withdrawals.length },
    { id: 'pending', label: 'Pending', count: stats?.pending?.count || 0 },
    { id: 'approved', label: 'Approved', count: stats?.approved?.count || 0 },
    { id: 'rejected', label: 'Rejected', count: stats?.rejected?.count || 0 },
  ];

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const filteredWithdrawals = withdrawals.filter(w =>
    w.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w._id?.toString().includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Withdrawal Management</h1>
          <p className="text-gray-500 mt-1">Process user withdrawal requests</p>
        </div>
        <button 
          onClick={() => {
            fetchWithdrawals();
            fetchStats();
          }}
          className="btn btn-outline-primary flex items-center gap-2"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-br from-yellow-500 to-orange-500 text-white">
          <p className="text-sm opacity-90">Pending Withdrawals</p>
          <h3 className="text-3xl font-bold mt-1">${stats?.pending?.amount?.toFixed(2) || '0.00'}</h3>
          <p className="text-xs opacity-75 mt-1">{stats?.pending?.count || 0} requests</p>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-emerald-500 text-white">
          <p className="text-sm opacity-90">Approved Withdrawals</p>
          <h3 className="text-3xl font-bold mt-1">${stats?.approved?.amount?.toFixed(2) || '0.00'}</h3>
          <p className="text-xs opacity-75 mt-1">{stats?.approved?.count || 0} processed</p>
        </div>
        <div className="card bg-gradient-to-br from-red-500 to-pink-500 text-white">
          <p className="text-sm opacity-90">Rejected Withdrawals</p>
          <h3 className="text-3xl font-bold mt-1">{stats?.rejected?.count || 0}</h3>
          <p className="text-xs opacity-75 mt-1">Total rejected</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="flex items-center gap-4 border-b overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by user name, email, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Withdrawals Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
              <p className="mt-4 text-gray-500">Loading withdrawals...</p>
            </div>
          ) : filteredWithdrawals.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <AlertCircle size={48} className="mx-auto mb-4 opacity-50" />
              <p>No withdrawals found</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Account Details</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredWithdrawals.map((withdrawal) => (
                  <tr key={withdrawal._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{withdrawal.userName}</p>
                        <p className="text-sm text-gray-500">{withdrawal.userEmail}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-lg text-gray-900">
                        ${withdrawal.amount.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-700">{withdrawal.withdrawalMethod}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="font-medium">{withdrawal.accountDetails?.accountName}</p>
                        <p className="text-gray-500">{withdrawal.accountDetails?.accountNumber}</p>
                        {withdrawal.accountDetails?.bankName && (
                          <p className="text-gray-500">{withdrawal.accountDetails.bankName}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-500">
                        {new Date(withdrawal.requestedAt).toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(withdrawal.status)}`}>
                        {withdrawal.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {withdrawal.status === 'pending' ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleApprove(withdrawal._id)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all"
                            title="Approve"
                          >
                            <CheckCircle size={20} />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedWithdrawal(withdrawal);
                              setShowRejectModal(true);
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Reject"
                          >
                            <XCircle size={20} />
                          </button>
                        </div>
                      ) : withdrawal.status === 'rejected' ? (
                        <div className="text-sm text-gray-500">
                          <p className="font-medium">Reason:</p>
                          <p>{withdrawal.rejectionReason}</p>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">
                          {withdrawal.status === 'approved' ? 'Processed' : '-'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Reject Withdrawal</h3>
            <p className="text-gray-600 mb-4">
              Please provide a reason for rejecting this withdrawal request:
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent mb-4"
              rows={4}
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setSelectedWithdrawal(null);
                  setRejectionReason('');
                }}
                className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
