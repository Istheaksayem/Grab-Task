'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Clock, CheckCircle2, XCircle, ArrowRight, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function RechargeRecordList() {
  const { data: session } = useSession();
  const [recharges, setRecharges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) {
      fetchRecharges();
    }
  }, [session]);

  const fetchRecharges = async () => {
    try {
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/recharge/history/${session.user.id}`);
      const result = await response.json();
      
      if (result.success) {
        // Get only the latest 5 recharges
        setRecharges(result.data.slice(0, 5));
      }
    } catch (error) {
      console.error('Failed to fetch recharges:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="text-yellow-500" size={18} />;
      case 'approved':
        return <CheckCircle2 className="text-green-500" size={18} />;
      case 'rejected':
        return <XCircle className="text-red-500" size={18} />;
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

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            Recharge Records
          </h3>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-700"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
          Recharge Records
        </h3>
        <Link 
          href="/recharge-record"
          className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
        >
          View All
          <ArrowRight size={16} />
        </Link>
      </div>

      {recharges.length === 0 ? (
        <div className="text-center py-8">
          <AlertCircle size={48} className="mx-auto mb-3 text-gray-400" />
          <p className="text-gray-500 text-sm">No recharge records yet</p>
          <Link 
            href="/recharge"
            className="mt-3 inline-block text-purple-600 hover:text-purple-700 font-medium text-sm"
          >
            Make your first recharge →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {recharges.map((recharge) => (
            <div
              key={recharge._id}
              className="p-4 rounded-lg border border-gray-200 hover:border-purple-300 transition-all"
              style={{ background: 'var(--bg-card)' }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getStatusIcon(recharge.status)}
                  <span className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                    ${recharge.amount.toFixed(2)}
                  </span>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(recharge.status)}`}>
                  {recharge.status.toUpperCase()}
                </span>
              </div>

              {/* Details */}
              <div className="space-y-1 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Method:</span>
                  <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                    {recharge.paymentMethod}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Date:</span>
                  <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                    {new Date(recharge.requestedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                {recharge.status === 'approved' && recharge.approvedAt && (
                  <div className="flex items-center justify-between text-green-600">
                    <span>Approved:</span>
                    <span className="font-medium">
                      {new Date(recharge.approvedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                )}
                {recharge.status === 'rejected' && recharge.rejectionReason && (
                  <div className="mt-2 p-2 bg-red-50 rounded text-red-700 text-xs">
                    <strong>Reason:</strong> {recharge.rejectionReason}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {recharges.length > 0 && (
        <div className="mt-4 text-center">
          <Link 
            href="/recharge-record"
            className="text-sm text-purple-600 hover:text-purple-700 font-medium inline-flex items-center gap-1"
          >
            View All Recharge Records
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}
