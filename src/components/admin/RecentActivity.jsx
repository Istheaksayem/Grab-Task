'use client';

import { Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function RecentActivity() {
  const activities = [
    {
      id: 1,
      user: 'John Doe',
      action: 'Completed Order',
      orderId: '#ORD-1234',
      amount: '₹450',
      status: 'success',
      time: '2 minutes ago',
    },
    {
      id: 2,
      user: 'Jane Smith',
      action: 'Withdrawal Request',
      orderId: '#WTH-5678',
      amount: '₹1,200',
      status: 'pending',
      time: '15 minutes ago',
    },
    {
      id: 3,
      user: 'Mike Johnson',
      action: 'Recharge Failed',
      orderId: '#RCH-9012',
      amount: '₹500',
      status: 'failed',
      time: '1 hour ago',
    },
    {
      id: 4,
      user: 'Sarah Williams',
      action: 'KYC Submitted',
      orderId: '#KYC-3456',
      amount: '-',
      status: 'pending',
      time: '2 hours ago',
    },
    {
      id: 5,
      user: 'David Brown',
      action: 'Completed Order',
      orderId: '#ORD-7890',
      amount: '₹320',
      status: 'success',
      time: '3 hours ago',
    },
  ];

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle size={18} className="text-green-500" />;
      case 'pending':
        return <Clock size={18} className="text-yellow-500" />;
      case 'failed':
        return <XCircle size={18} className="text-red-500" />;
      default:
        return <AlertCircle size={18} className="text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    const classes = {
      success: 'badge-status-success',
      pending: 'badge-status-pending',
      failed: 'badge-status-failed',
    };
    return classes[status] || 'badge-secondary';
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        <button className="text-sm text-purple-600 hover:text-purple-700 font-semibold">
          View All
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">User</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Action</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Order ID</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Amount</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Time</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((activity) => (
              <tr
                key={activity.id}
                className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                      {activity.user.charAt(0)}
                    </div>
                    <span className="text-sm font-medium text-gray-900">{activity.user}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm text-gray-700">{activity.action}</td>
                <td className="py-3 px-4 text-sm font-mono text-gray-600">{activity.orderId}</td>
                <td className="py-3 px-4 text-sm font-semibold text-gray-900">
                  {activity.amount}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(activity.status)}
                    <span className={`badge ${getStatusBadge(activity.status)}`}>
                      {activity.status}
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm text-gray-500">{activity.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
