'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function AutoScrollList() {
  const [activeTab, setActiveTab] = useState('withdrawal');
  const [withdrawalData, setWithdrawalData] = useState([]);
  const [rechargeData, setRechargeData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    // Refresh data every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      
      // Fetch recent approved transactions from public endpoint
      const response = await fetch(`${apiUrl}/api/public/recent-transactions?limit=20`).catch(err => {
        console.error('Failed to fetch transactions:', err);
        return { ok: false, json: async () => ({ success: false, data: [] }) };
      });

      const result = await response.json();

      if (result.success && result.data) {
        // Separate withdrawals and recharges
        const withdrawals = result.data.filter(t => t.type === 'withdrawal');
        const recharges = result.data.filter(t => t.type === 'recharge');
        
        setWithdrawalData(withdrawals);
        setRechargeData(recharges);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
      // Set empty arrays on error
      setWithdrawalData([]);
      setRechargeData([]);
    } finally {
      setLoading(false);
    }
  };

  const currentData = activeTab === 'withdrawal' ? withdrawalData : rechargeData;
  
  // Duplicate data for seamless infinite scroll
  const duplicatedData = currentData.length > 0 ? [...currentData, ...currentData] : [];

  // Generate random avatar color
  const getAvatarColor = (userId) => {
    const colors = [
      'from-purple-500 to-blue-500',
      'from-green-500 to-teal-500',
      'from-orange-500 to-pink-500',
      'from-red-500 to-orange-500',
      'from-indigo-500 to-purple-500',
      'from-cyan-500 to-blue-500',
    ];
    const index = parseInt(userId?.toString() || '0') % colors.length;
    return colors[index];
  };

  // Mask user email for privacy
  const maskEmail = (email) => {
    if (!email) return '****';
    const [username, domain] = email.split('@');
    if (username.length <= 2) return '****@' + domain;
    return username.slice(0, 2) + '****@' + domain;
  };

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading transactions...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('withdrawal')}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold text-sm transition-all ${
            activeTab === 'withdrawal'
              ? 'text-white shadow-md'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          style={{
            background: activeTab === 'withdrawal' ? 'var(--gradient-withdraw)' : undefined,
          }}
        >
          <div className="flex items-center justify-center gap-2">
            <TrendingDown size={18} />
            Withdrawal List ({withdrawalData.length})
          </div>
        </button>
        <button
          onClick={() => setActiveTab('recharge')}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold text-sm transition-all ${
            activeTab === 'recharge'
              ? 'text-white shadow-md'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          style={{
            background: activeTab === 'recharge' ? 'var(--gradient-recharge)' : undefined,
          }}
        >
          <div className="flex items-center justify-center gap-2">
            <TrendingUp size={18} />
            Recharge List ({rechargeData.length})
          </div>
        </button>
      </div>

      {/* Auto-scrolling List Container */}
      {duplicatedData.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <p className="text-gray-500">
            No {activeTab === 'withdrawal' ? 'withdrawal' : 'recharge'} records yet
          </p>
          <p className="text-sm text-gray-400 mt-2">
            Approved transactions will appear here
          </p>
        </div>
      ) : (
        <div className="relative h-80 overflow-hidden rounded-xl bg-gray-50">
          <motion.div
            key={activeTab} // Add key to reset animation on tab change
            animate={{
              y: [0, -1000],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: 'linear',
              repeatType: 'loop',
            }}
            className="space-y-3 p-4"
            onMouseEnter={(e) => e.currentTarget.style.animationPlayState = 'paused'}
            onMouseLeave={(e) => e.currentTarget.style.animationPlayState = 'running'}
          >
            {duplicatedData.map((item, index) => (
              <div
                key={`${item._id}-${index}`}
                className="flex items-center gap-3 p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-all"
              >
                {/* Avatar */}
                <div
                  className={`w-12 h-12 rounded-full bg-gradient-to-br ${getAvatarColor(
                    item.userId
                  )} flex items-center justify-center text-white font-bold flex-shrink-0`}
                >
                  {item.userName?.slice(0, 2).toUpperCase() || item.userEmail?.slice(0, 2).toUpperCase() || 'U'}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    Congratulations {maskEmail(item.userEmail)}
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{
                      color:
                        activeTab === 'withdrawal'
                          ? 'var(--color-withdraw)'
                          : 'var(--color-recharge)',
                    }}
                  >
                    {activeTab === 'withdrawal' ? 'Withdrawal' : 'Recharge'} of ${item.amount.toFixed(2)} USDT
                    successful
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(item.approvedAt || item.requestedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>

                {/* Success Badge */}
                <div className="flex-shrink-0">
                  <span className="badge badge-status-success text-xs">✓ Success</span>
                </div>
              </div>
            ))}
          </motion.div>

          {/* Gradient Overlays for smooth fade effect */}
          <div
            className="absolute top-0 left-0 right-0 h-16 pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, rgb(249, 250, 251), transparent)',
            }}
          ></div>
          <div
            className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none"
            style={{
              background: 'linear-gradient(to top, rgb(249, 250, 251), transparent)',
            }}
          ></div>
        </div>
      )}

      {/* Info Text */}
      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">
          🎉 Real-time {activeTab === 'withdrawal' ? 'withdrawal' : 'recharge'} updates • Hover to
          pause • Auto-refresh every 30s
        </p>
      </div>
    </div>
  );
}
