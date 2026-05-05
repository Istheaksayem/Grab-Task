'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, CheckCircle2, XCircle, RefreshCw, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';

export default function RechargeRecordPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [recharges, setRecharges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, approved, rejected

  useEffect(() => {
    if (session?.user?.id) {
      fetchRecharges();
    }
  }, [session, filter]);

  const fetchRecharges = async () => {
    try {
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/recharge/history/${session.user.id}`);
      const result = await response.json();
      
      if (result.success) {
        let filtered = result.data;
        if (filter !== 'all') {
          filtered = result.data.filter(r => r.status === filter);
        }
        setRecharges(filtered);
      }
    } catch (error) {
      console.error('Failed to fetch recharges:', error);
      toast.error('Failed to load recharge records');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="text-yellow-500" size={20} />;
      case 'approved':
        return <CheckCircle2 className="text-green-500" size={20} />;
      case 'rejected':
        return <XCircle className="text-red-500" size={20} />;
      default:
        return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusBgColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-50';
      case 'approved':
        return 'bg-green-50';
      case 'rejected':
        return 'bg-red-50';
      default:
        return 'bg-gray-50';
    }
  };

  // Calculate statistics
  const stats = {
    total: recharges.length,
    pending: recharges.filter(r => r.status === 'pending').length,
    approved: recharges.filter(r => r.status === 'approved').length,
    rejected: recharges.filter(r => r.status === 'rejected').length,
    totalAmount: recharges.reduce((sum, r) => sum + r.amount, 0),
    approvedAmount: recharges.filter(r => r.status === 'approved').reduce((sum, r) => sum + r.amount, 0),
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading recharge records...</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-pink-600 to-purple-600 text-white sticky top-0 z-50 shadow-lg">
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-white/10 rounded-lg transition-all"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold tracking-wide">RECHARGE RECORDS</h1>
          <button
            onClick={fetchRecharges}
            className="p-2 hover:bg-white/10 rounded-lg transition-all"
          >
            <RefreshCw size={24} />
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 pb-24">
        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-md">
            <p className="text-gray-500 text-xs mb-1">Total Requests</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-yellow-50 rounded-xl p-4 shadow-md">
            <p className="text-yellow-700 text-xs mb-1">Pending</p>
            <p className="text-2xl font-bold text-yellow-800">{stats.pending}</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4 shadow-md">
            <p className="text-green-700 text-xs mb-1">Approved</p>
            <p className="text-2xl font-bold text-green-800">{stats.approved}</p>
          </div>
          <div className="bg-red-50 rounded-xl p-4 shadow-md">
            <p className="text-red-700 text-xs mb-1">Rejected</p>
            <p className="text-2xl font-bold text-red-800">{stats.rejected}</p>
          </div>
        </div>

        {/* Amount Summary */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-500 rounded-xl p-6 shadow-lg text-white">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm opacity-90 mb-1">Total Recharged</p>
              <p className="text-3xl font-bold">${stats.totalAmount.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm opacity-90 mb-1">Approved Amount</p>
              <p className="text-3xl font-bold">${stats.approvedAmount.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-xl p-2 shadow-md flex gap-2 overflow-x-auto">
          {['all', 'pending', 'approved', 'rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                filter === status
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Recharge Records */}
        {recharges.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-md">
            <AlertCircle size={48} className="mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500 text-lg font-medium">No recharge records found</p>
            <p className="text-gray-400 text-sm mt-2">
              {filter !== 'all' 
                ? `No ${filter} recharges` 
                : 'You haven\'t made any recharge requests yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {recharges.map((recharge) => (
              <div
                key={recharge._id}
                className={`${getStatusBgColor(recharge.status)} rounded-xl p-5 shadow-md border-l-4 ${
                  recharge.status === 'pending' ? 'border-yellow-500' :
                  recharge.status === 'approved' ? 'border-green-500' :
                  'border-red-500'
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(recharge.status)}
                    <div>
                      <p className="text-2xl font-bold text-gray-900">
                        ${recharge.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(recharge.requestedAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <span className={`px-4 py-2 rounded-full text-xs font-bold ${getStatusColor(recharge.status)}`}>
                    {recharge.status.toUpperCase()}
                  </span>
                </div>

                {/* Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 mb-1">Payment Method</p>
                    <p className="font-semibold text-gray-900">{recharge.paymentMethod}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 mb-1">Request ID</p>
                    <p className="font-mono text-xs text-gray-700">{recharge._id.slice(-8)}</p>
                  </div>
                </div>

                {/* Approval/Rejection Info */}
                {recharge.status === 'approved' && recharge.approvedAt && (
                  <div className="mt-4 pt-4 border-t border-green-200">
                    <div className="flex items-center gap-2 text-green-700">
                      <CheckCircle2 size={16} />
                      <p className="text-sm font-medium">
                        Approved on {new Date(recharge.approvedAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                )}

                {recharge.status === 'rejected' && recharge.rejectionReason && (
                  <div className="mt-4 pt-4 border-t border-red-200">
                    <div className="flex items-start gap-2 text-red-700">
                      <XCircle size={16} className="mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium mb-1">Rejection Reason:</p>
                        <p className="text-sm">{recharge.rejectionReason}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
