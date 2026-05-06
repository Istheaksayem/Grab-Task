'use client';

import { useState } from 'react';
import { Plus, Edit, Trash2, Send, Eye, Bell } from 'lucide-react';

export default function Announcements() {
  const [showCreateForm, setShowCreateForm] = useState(false);

  const announcements = [
    {
      id: 1,
      title: 'System Maintenance Scheduled',
      message: 'Our platform will undergo maintenance on May 10th from 2 AM to 4 AM IST.',
      type: 'warning',
      status: 'active',
      pushNotification: true,
      createdAt: '2024-05-01',
      views: 1234,
    },
    {
      id: 2,
      title: 'New VIP Benefits Available',
      message: 'Check out our enhanced VIP benefits with higher commission rates!',
      type: 'info',
      status: 'active',
      pushNotification: true,
      createdAt: '2024-04-28',
      views: 2456,
    },
    {
      id: 3,
      title: 'Withdrawal Processing Delay',
      message: 'Due to high volume, withdrawals may take 24-48 hours to process.',
      type: 'alert',
      status: 'archived',
      pushNotification: false,
      createdAt: '2024-04-20',
      views: 3421,
    },
  ];

  const getTypeBadge = (type) => {
    const badges = {
      info: 'badge-activity',
      warning: 'badge-warning',
      alert: 'badge-danger',
      success: 'badge-success',
    };
    return badges[type] || 'badge-secondary';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Announcements</h1>
          <p className="text-gray-500 mt-1">Create and manage platform announcements</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="btn btn-gradient-primary flex items-center gap-2"
        >
          <Plus size={18} />
          Create Announcement
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
          <p className="text-sm opacity-90">Total Announcements</p>
          <h3 className="text-3xl font-bold mt-1">24</h3>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-teal-500 text-white">
          <p className="text-sm opacity-90">Active</p>
          <h3 className="text-3xl font-bold mt-1">8</h3>
        </div>
        <div className="card bg-gradient-to-br from-purple-500 to-pink-500 text-white">
          <p className="text-sm opacity-90">Total Views</p>
          <h3 className="text-3xl font-bold mt-1">12.5K</h3>
        </div>
        <div className="card bg-gradient-to-br from-orange-500 to-red-500 text-white">
          <p className="text-sm opacity-90">Push Sent Today</p>
          <h3 className="text-3xl font-bold mt-1">3</h3>
        </div>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Announcement</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <input
                type="text"
                placeholder="Enter announcement title"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
              <textarea
                rows={4}
                placeholder="Enter announcement message"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              ></textarea>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="alert">Alert</option>
                  <option value="success">Success</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                  <option value="active">Active</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="pushNotification" className="rounded" />
              <label htmlFor="pushNotification" className="text-sm text-gray-700">
                Send push notification to all users
              </label>
            </div>
            <div className="flex gap-3">
              <button className="btn btn-gradient-primary flex items-center gap-2">
                <Send size={18} />
                Publish Announcement
              </button>
              <button className="btn btn-outline-secondary">Save as Draft</button>
              <button
                onClick={() => setShowCreateForm(false)}
                className="btn btn-outline-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Announcements List */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">All Announcements</h3>
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <div
              key={announcement.id}
              className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-semibold text-gray-900">{announcement.title}</h4>
                    <span className={`badge ${getTypeBadge(announcement.type)}`}>
                      {announcement.type}
                    </span>
                    <span
                      className={`badge ${
                        announcement.status === 'active'
                          ? 'badge-status-success'
                          : 'badge-secondary'
                      }`}
                    >
                      {announcement.status}
                    </span>
                    {announcement.pushNotification && (
                      <span className="badge badge-activity flex items-center gap-1">
                        <Bell size={12} />
                        Push Sent
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{announcement.message}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>Created: {announcement.createdAt}</span>
                    <span className="flex items-center gap-1">
                      <Eye size={14} />
                      {announcement.views} views
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button
                    className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit size={18} className="text-blue-600" />
                  </button>
                  <button
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={18} className="text-red-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
