'use client';

import { useState } from 'react';
import { Save, AlertCircle, Shield, Bell, DollarSign, Users } from 'lucide-react';

export default function Settings() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [settings, setSettings] = useState({
    platformName: 'GrabTask Admin',
    supportEmail: 'support@grabtask.com',
    minWithdrawal: 500,
    maxWithdrawal: 50000,
    withdrawalFee: 2,
    rechargeBonus: 5,
    referralBonus: 50,
    kycRequired: true,
    autoApproveRecharge: false,
    autoApproveWithdrawal: false,
  });

  const [vipTiers, setVipTiers] = useState([
    {
      tier: 'VIP 1',
      rechargeAmount: 1000,
      dailyTasks: 25,
      commissionBonus: 2,
      withdrawalPriority: false,
    },
    {
      tier: 'VIP 2',
      rechargeAmount: 5000,
      dailyTasks: 35,
      commissionBonus: 5,
      withdrawalPriority: true,
    },
    {
      tier: 'VIP 3',
      rechargeAmount: 10000,
      dailyTasks: 50,
      commissionBonus: 10,
      withdrawalPriority: true,
    },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Platform Settings</h1>
          <p className="text-gray-500 mt-1">Configure platform-wide settings</p>
        </div>
        <button className="btn btn-gradient-success flex items-center gap-2">
          <Save size={18} />
          Save All Changes
        </button>
      </div>

      {/* Maintenance Mode */}
      <div className="card bg-orange-50 border-l-4 border-orange-500">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-orange-500 mt-1" size={24} />
            <div>
              <h3 className="font-semibold text-orange-900">Maintenance Mode</h3>
              <p className="text-sm text-orange-700 mt-1">
                Enable this to put the platform in maintenance mode. Users won't be able to access
                the platform.
              </p>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm font-semibold text-orange-900">
              {maintenanceMode ? 'Enabled' : 'Disabled'}
            </span>
          </label>
        </div>
      </div>

      {/* General Settings */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="text-purple-600" size={24} />
          <h3 className="text-lg font-semibold text-gray-900">General Settings</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Platform Name</label>
            <input
              type="text"
              value={settings.platformName}
              onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Support Email</label>
            <input
              type="email"
              value={settings.supportEmail}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>
      </div>

      {/* Financial Settings */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <DollarSign className="text-green-600" size={24} />
          <h3 className="text-lg font-semibold text-gray-900">Financial Settings</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Min Withdrawal (₹)
            </label>
            <input
              type="number"
              value={settings.minWithdrawal}
              onChange={(e) => setSettings({ ...settings, minWithdrawal: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Withdrawal (₹)
            </label>
            <input
              type="number"
              value={settings.maxWithdrawal}
              onChange={(e) => setSettings({ ...settings, maxWithdrawal: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Withdrawal Fee (%)
            </label>
            <input
              type="number"
              value={settings.withdrawalFee}
              onChange={(e) => setSettings({ ...settings, withdrawalFee: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Recharge Bonus (%)
            </label>
            <input
              type="number"
              value={settings.rechargeBonus}
              onChange={(e) => setSettings({ ...settings, rechargeBonus: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Referral Bonus (₹)
            </label>
            <input
              type="number"
              value={settings.referralBonus}
              onChange={(e) => setSettings({ ...settings, referralBonus: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>
      </div>

      {/* Security & Verification */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="text-blue-600" size={24} />
          <h3 className="text-lg font-semibold text-gray-900">Security & Verification</h3>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-900">KYC Required</h4>
              <p className="text-sm text-gray-600">Require users to complete KYC verification</p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.kycRequired}
                onChange={(e) => setSettings({ ...settings, kycRequired: e.target.checked })}
                className="rounded"
              />
              <span className="text-sm text-gray-700">
                {settings.kycRequired ? 'Enabled' : 'Disabled'}
              </span>
            </label>
          </div>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-900">Auto-Approve Recharge</h4>
              <p className="text-sm text-gray-600">
                Automatically approve recharge requests without manual review
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoApproveRecharge}
                onChange={(e) =>
                  setSettings({ ...settings, autoApproveRecharge: e.target.checked })
                }
                className="rounded"
              />
              <span className="text-sm text-gray-700">
                {settings.autoApproveRecharge ? 'Enabled' : 'Disabled'}
              </span>
            </label>
          </div>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-900">Auto-Approve Withdrawal</h4>
              <p className="text-sm text-gray-600">
                Automatically approve withdrawal requests without manual review
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoApproveWithdrawal}
                onChange={(e) =>
                  setSettings({ ...settings, autoApproveWithdrawal: e.target.checked })
                }
                className="rounded"
              />
              <span className="text-sm text-gray-700">
                {settings.autoApproveWithdrawal ? 'Enabled' : 'Disabled'}
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* VIP Tiers Configuration */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Users className="text-purple-600" size={24} />
          <h3 className="text-lg font-semibold text-gray-900">VIP Tiers Configuration</h3>
        </div>
        <div className="space-y-4">
          {vipTiers.map((vip, index) => (
            <div key={index} className="p-4 border-2 border-purple-200 rounded-lg bg-purple-50">
              <h4 className="font-semibold text-purple-900 mb-3">{vip.tier}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Recharge Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={vip.rechargeAmount}
                    onChange={(e) => {
                      const updated = vipTiers.map((v, i) =>
                        i === index ? { ...v, rechargeAmount: e.target.value } : v
                      );
                      setVipTiers(updated);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Daily Tasks
                  </label>
                  <input
                    type="number"
                    value={vip.dailyTasks}
                    onChange={(e) => {
                      const updated = vipTiers.map((v, i) =>
                        i === index ? { ...v, dailyTasks: e.target.value } : v
                      );
                      setVipTiers(updated);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Commission Bonus (%)
                  </label>
                  <input
                    type="number"
                    value={vip.commissionBonus}
                    onChange={(e) => {
                      const updated = vipTiers.map((v, i) =>
                        i === index ? { ...v, commissionBonus: e.target.value } : v
                      );
                      setVipTiers(updated);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Withdrawal Priority
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer mt-2">
                    <input
                      type="checkbox"
                      checked={vip.withdrawalPriority}
                      onChange={(e) => {
                        const updated = vipTiers.map((v, i) =>
                          i === index ? { ...v, withdrawalPriority: e.target.checked } : v
                        );
                        setVipTiers(updated);
                      }}
                      className="rounded"
                    />
                    <span className="text-sm text-gray-700">
                      {vip.withdrawalPriority ? 'Enabled' : 'Disabled'}
                    </span>
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Notification Settings */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="text-orange-600" size={24} />
          <h3 className="text-lg font-semibold text-gray-900">Notification Settings</h3>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-900">Email Notifications</h4>
              <p className="text-sm text-gray-600">Send email notifications to users</p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm text-gray-700">Enabled</span>
            </label>
          </div>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-900">Push Notifications</h4>
              <p className="text-sm text-gray-600">Send push notifications to mobile users</p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm text-gray-700">Enabled</span>
            </label>
          </div>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-900">SMS Notifications</h4>
              <p className="text-sm text-gray-600">Send SMS notifications for important updates</p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded" />
              <span className="text-sm text-gray-700">Disabled</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
