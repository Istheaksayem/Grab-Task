'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function AutoScrollList() {
  const [activeTab, setActiveTab] = useState('withdrawal');

  // Dummy data for withdrawal
  const withdrawalData = [
    { id: 1, userId: '1234', amount: '500.00', type: 'withdrawal' },
    { id: 2, userId: '5678', amount: '1,200.00', type: 'withdrawal' },
    { id: 3, userId: '9012', amount: '750.00', type: 'withdrawal' },
    { id: 4, userId: '3456', amount: '2,000.00', type: 'withdrawal' },
    { id: 5, userId: '7890', amount: '450.00', type: 'withdrawal' },
    { id: 6, userId: '2345', amount: '1,500.00', type: 'withdrawal' },
    { id: 7, userId: '6789', amount: '890.00', type: 'withdrawal' },
    { id: 8, userId: '0123', amount: '3,200.00', type: 'withdrawal' },
    { id: 9, userId: '4567', amount: '650.00', type: 'withdrawal' },
    { id: 10, userId: '8901', amount: '1,100.00', type: 'withdrawal' },
  ];

  // Dummy data for recharge
  const rechargeData = [
    { id: 1, userId: '2468', amount: '800.00', type: 'recharge' },
    { id: 2, userId: '1357', amount: '1,500.00', type: 'recharge' },
    { id: 3, userId: '9753', amount: '600.00', type: 'recharge' },
    { id: 4, userId: '8642', amount: '2,500.00', type: 'recharge' },
    { id: 5, userId: '7531', amount: '950.00', type: 'recharge' },
    { id: 6, userId: '6420', amount: '1,800.00', type: 'recharge' },
    { id: 7, userId: '5319', amount: '720.00', type: 'recharge' },
    { id: 8, userId: '4208', amount: '3,000.00', type: 'recharge' },
    { id: 9, userId: '3197', amount: '1,250.00', type: 'recharge' },
    { id: 10, userId: '2086', amount: '890.00', type: 'recharge' },
  ];

  const currentData = activeTab === 'withdrawal' ? withdrawalData : rechargeData;
  
  // Duplicate data for seamless infinite scroll
  const duplicatedData = [...currentData, ...currentData];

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
    const index = parseInt(userId) % colors.length;
    return colors[index];
  };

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
            Withdrawal List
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
            Recharge List
          </div>
        </button>
      </div>

      {/* Auto-scrolling List Container */}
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
              key={`${item.id}-${index}`}
              className="flex items-center gap-3 p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-all"
            >
              {/* Avatar */}
              <div
                className={`w-12 h-12 rounded-full bg-gradient-to-br ${getAvatarColor(
                  item.userId
                )} flex items-center justify-center text-white font-bold flex-shrink-0`}
              >
                {item.userId.slice(0, 2)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  Congratulations ****{item.userId}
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
                  {activeTab === 'withdrawal' ? 'Withdrawal' : 'Recharge'} of ${item.amount} USDT
                  successful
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

      {/* Info Text */}
      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">
          🎉 Real-time {activeTab === 'withdrawal' ? 'withdrawal' : 'recharge'} updates • Hover to
          pause
        </p>
      </div>
    </div>
  );
}
