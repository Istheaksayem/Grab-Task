'use client';

import { useState } from 'react';
import { Plus, Edit, Trash2, Save, X } from 'lucide-react';

export default function TaskConfig() {
  const [tasks, setTasks] = useState([
    {
      id: 1,
      name: 'Product Review',
      commission: '10%',
      amount: '₹450',
      dailyLimit: 5,
      vipRequired: 'None',
      status: 'active',
    },
    {
      id: 2,
      name: 'Survey Completion',
      commission: '8%',
      amount: '₹320',
      dailyLimit: 10,
      vipRequired: 'VIP 1',
      status: 'active',
    },
    {
      id: 3,
      name: 'App Testing',
      commission: '12%',
      amount: '₹580',
      dailyLimit: 3,
      vipRequired: 'VIP 2',
      status: 'active',
    },
    {
      id: 4,
      name: 'Data Entry',
      commission: '9%',
      amount: '₹410',
      dailyLimit: 8,
      vipRequired: 'None',
      status: 'inactive',
    },
  ]);

  const [globalSettings, setGlobalSettings] = useState({
    dailyTaskCount: 20,
    defaultCommission: 10,
    releaseDelay: 24,
    minWithdrawal: 500,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Task / Grab Configuration</h1>
          <p className="text-gray-500 mt-1">Configure tasks, commissions, and unlock rules</p>
        </div>
        <button className="btn btn-gradient-primary flex items-center gap-2">
          <Plus size={18} />
          Add New Task
        </button>
      </div>

      {/* Global Settings */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Global Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Daily Task Count
            </label>
            <input
              type="number"
              value={globalSettings.dailyTaskCount}
              onChange={(e) =>
                setGlobalSettings({ ...globalSettings, dailyTaskCount: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Commission (%)
            </label>
            <input
              type="number"
              value={globalSettings.defaultCommission}
              onChange={(e) =>
                setGlobalSettings({ ...globalSettings, defaultCommission: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Release Delay (hours)
            </label>
            <input
              type="number"
              value={globalSettings.releaseDelay}
              onChange={(e) =>
                setGlobalSettings({ ...globalSettings, releaseDelay: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Min Withdrawal (₹)
            </label>
            <input
              type="number"
              value={globalSettings.minWithdrawal}
              onChange={(e) =>
                setGlobalSettings({ ...globalSettings, minWithdrawal: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>
        <div className="mt-6">
          <button className="btn btn-success flex items-center gap-2">
            <Save size={18} />
            Save Global Settings
          </button>
        </div>
      </div>

      {/* Task Templates */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Task Templates</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">
                  Task Name
                </th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">
                  Commission
                </th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Amount</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">
                  Daily Limit
                </th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">
                  VIP Required
                </th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Status</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr
                  key={task.id}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-4 px-4 font-semibold text-gray-900">{task.name}</td>
                  <td className="py-4 px-4 text-green-600 font-semibold">{task.commission}</td>
                  <td className="py-4 px-4 font-semibold text-gray-900">{task.amount}</td>
                  <td className="py-4 px-4 text-gray-700">{task.dailyLimit} tasks/day</td>
                  <td className="py-4 px-4">
                    <span
                      className={`badge ${
                        task.vipRequired === 'None' ? 'badge-secondary' : 'badge-primary'
                      }`}
                    >
                      {task.vipRequired}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`badge ${
                        task.status === 'active' ? 'badge-status-success' : 'badge-secondary'
                      }`}
                    >
                      {task.status}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit Task"
                      >
                        <Edit size={18} className="text-blue-600" />
                      </button>
                      <button
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Task"
                      >
                        <Trash2 size={18} className="text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIP Unlock Rules */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">VIP Unlock Rules</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* VIP 1 */}
          <div className="p-4 border-2 border-purple-200 rounded-lg bg-purple-50">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-purple-900">VIP 1</h4>
              <span className="badge badge-primary">Active</span>
            </div>
            <div className="space-y-2 text-sm">
              <p className="text-gray-700">
                <span className="font-semibold">Recharge:</span> ₹1,000
              </p>
              <p className="text-gray-700">
                <span className="font-semibold">Daily Tasks:</span> +5
              </p>
              <p className="text-gray-700">
                <span className="font-semibold">Commission Bonus:</span> +2%
              </p>
            </div>
            <button className="btn btn-outline-primary btn-sm w-full mt-4">Edit Rules</button>
          </div>

          {/* VIP 2 */}
          <div className="p-4 border-2 border-blue-200 rounded-lg bg-blue-50">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-blue-900">VIP 2</h4>
              <span className="badge badge-secondary">Active</span>
            </div>
            <div className="space-y-2 text-sm">
              <p className="text-gray-700">
                <span className="font-semibold">Recharge:</span> ₹5,000
              </p>
              <p className="text-gray-700">
                <span className="font-semibold">Daily Tasks:</span> +10
              </p>
              <p className="text-gray-700">
                <span className="font-semibold">Commission Bonus:</span> +5%
              </p>
            </div>
            <button className="btn btn-outline-secondary btn-sm w-full mt-4">Edit Rules</button>
          </div>

          {/* VIP 3 */}
          <div className="p-4 border-2 border-orange-200 rounded-lg bg-orange-50">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-orange-900">VIP 3</h4>
              <span className="badge badge-warning">Active</span>
            </div>
            <div className="space-y-2 text-sm">
              <p className="text-gray-700">
                <span className="font-semibold">Recharge:</span> ₹10,000
              </p>
              <p className="text-gray-700">
                <span className="font-semibold">Daily Tasks:</span> +20
              </p>
              <p className="text-gray-700">
                <span className="font-semibold">Commission Bonus:</span> +10%
              </p>
            </div>
            <button className="btn btn-outline-secondary btn-sm w-full mt-4">Edit Rules</button>
          </div>
        </div>
      </div>
    </div>
  );
}
