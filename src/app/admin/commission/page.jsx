'use client';

import { useState } from 'react';
import { Save, TrendingUp, DollarSign, Clock } from 'lucide-react';

export default function CommissionSettings() {
  const [settings, setSettings] = useState({
    globalCommission: 10,
    releaseDelay: 24,
    minCommission: 5,
    maxCommission: 50,
  });

  const [taskCommissions, setTaskCommissions] = useState([
    { id: 1, task: 'Product Review', commission: 10, enabled: true },
    { id: 2, task: 'Survey Completion', commission: 8, enabled: true },
    { id: 3, task: 'App Testing', commission: 12, enabled: true },
    { id: 4, task: 'Data Entry', commission: 9, enabled: true },
    { id: 5, task: 'Video Watch', commission: 5, enabled: false },
  ]);

  const [vipBonuses, setVipBonuses] = useState([
    { tier: 'VIP 1', bonus: 2, enabled: true },
    { tier: 'VIP 2', bonus: 5, enabled: true },
    { tier: 'VIP 3', bonus: 10, enabled: true },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Commission Settings</h1>
          <p className="text-gray-500 mt-1">Configure commission rates and release rules</p>
        </div>
        <button className="btn btn-gradient-success flex items-center gap-2">
          <Save size={18} />
          Save All Changes
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-br from-purple-500 to-blue-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Commission Paid</p>
              <h3 className="text-3xl font-bold mt-1">₹4.2L</h3>
              <p className="text-xs opacity-75 mt-1">This month</p>
            </div>
            <DollarSign size={40} className="opacity-50" />
          </div>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-teal-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Avg Commission Rate</p>
              <h3 className="text-3xl font-bold mt-1">9.8%</h3>
              <p className="text-xs opacity-75 mt-1">Across all tasks</p>
            </div>
            <TrendingUp size={40} className="opacity-50" />
          </div>
        </div>
        <div className="card bg-gradient-to-br from-orange-500 to-pink-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Pending Release</p>
              <h3 className="text-3xl font-bold mt-1">₹45K</h3>
              <p className="text-xs opacity-75 mt-1">In 24h window</p>
            </div>
            <Clock size={40} className="opacity-50" />
          </div>
        </div>
      </div>

      {/* Global Commission Settings */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Global Commission Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Global Commission (%)
            </label>
            <input
              type="number"
              value={settings.globalCommission}
              onChange={(e) =>
                setSettings({ ...settings, globalCommission: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <p className="text-xs text-gray-500 mt-1">Default commission for all tasks</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Release Delay (hours)
            </label>
            <input
              type="number"
              value={settings.releaseDelay}
              onChange={(e) =>
                setSettings({ ...settings, releaseDelay: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <p className="text-xs text-gray-500 mt-1">Time before commission is released</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Min Commission (%)
            </label>
            <input
              type="number"
              value={settings.minCommission}
              onChange={(e) =>
                setSettings({ ...settings, minCommission: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <p className="text-xs text-gray-500 mt-1">Minimum allowed commission</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Commission (%)
            </label>
            <input
              type="number"
              value={settings.maxCommission}
              onChange={(e) =>
                setSettings({ ...settings, maxCommission: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <p className="text-xs text-gray-500 mt-1">Maximum allowed commission</p>
          </div>
        </div>
      </div>

      {/* Per-Task Commission */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Per-Task Commission Rates</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                  Task Type
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                  Commission Rate (%)
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {taskCommissions.map((task) => (
                <tr
                  key={task.id}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 px-4 font-medium text-gray-900">{task.task}</td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      value={task.commission}
                      onChange={(e) => {
                        const updated = taskCommissions.map((t) =>
                          t.id === task.id ? { ...t, commission: e.target.value } : t
                        );
                        setTaskCommissions(updated);
                      }}
                      className="w-24 px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={task.enabled}
                        onChange={(e) => {
                          const updated = taskCommissions.map((t) =>
                            t.id === task.id ? { ...t, enabled: e.target.checked } : t
                          );
                          setTaskCommissions(updated);
                        }}
                        className="rounded"
                      />
                      <span className="text-sm text-gray-700">
                        {task.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </label>
                  </td>
                  <td className="py-3 px-4">
                    <button className="btn btn-outline-primary btn-sm">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIP Commission Bonuses */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">VIP Commission Bonuses</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {vipBonuses.map((vip, index) => (
            <div
              key={index}
              className="p-4 border-2 border-purple-200 rounded-lg bg-purple-50"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-purple-900">{vip.tier}</h4>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vip.enabled}
                    onChange={(e) => {
                      const updated = vipBonuses.map((v, i) =>
                        i === index ? { ...v, enabled: e.target.checked } : v
                      );
                      setVipBonuses(updated);
                    }}
                    className="rounded"
                  />
                </label>
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bonus Commission (%)
                </label>
                <input
                  type="number"
                  value={vip.bonus}
                  onChange={(e) => {
                    const updated = vipBonuses.map((v, i) =>
                      i === index ? { ...v, bonus: e.target.value } : v
                    );
                    setVipBonuses(updated);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <p className="text-xs text-gray-600">
                Total: {parseInt(settings.globalCommission) + parseInt(vip.bonus)}% commission
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Commission Release Rules */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Commission Release Rules</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-900">Auto-Release After Delay</h4>
              <p className="text-sm text-gray-600">
                Automatically release commission after the specified delay period
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm text-gray-700">Enabled</span>
            </label>
          </div>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-900">Manual Approval Required</h4>
              <p className="text-sm text-gray-600">
                Require admin approval before releasing commission
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded" />
              <span className="text-sm text-gray-700">Disabled</span>
            </label>
          </div>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-900">Freeze on Suspicious Activity</h4>
              <p className="text-sm text-gray-600">
                Automatically freeze commission if suspicious activity is detected
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm text-gray-700">Enabled</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
