'use client';

import { useState, useEffect } from 'react';
import { Save, Info } from 'lucide-react';

export default function TaskConfig() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState(null);
  const [vipRates, setVipRates] = useState({});

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/task-config`);
      const data = await response.json();
      
      if (data.success) {
        setConfig(data.data);
        setVipRates(data.data.vipRates);
      }
    } catch (error) {
      console.error('Error fetching config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/task-config`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vipRates: vipRates
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        alert('Configuration saved successfully!');
        fetchConfig();
      } else {
        alert('Failed to save configuration');
      }
    } catch (error) {
      console.error('Error saving config:', error);
      alert('Error saving configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleVipRateChange = (vipTier, value) => {
    setVipRates({
      ...vipRates,
      [vipTier]: parseFloat(value) || 0
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Task / Grab Configuration</h1>
          <p className="text-gray-500 mt-1">Configure task rules, commission rates, and VIP benefits</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="btn btn-gradient-primary flex items-center gap-2"
        >
          <Save size={18} />
          {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>

      {/* VIP Commission Rates */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">VIP Commission Rates</h3>
        <p className="text-sm text-gray-600 mb-6">
          Set the commission percentage for each VIP tier. This rate is applied to all task order amounts.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.keys(vipRates).map((vipTier) => (
            <div key={vipTier} className="p-4 border-2 border-purple-200 rounded-lg bg-purple-50">
              <label className="block text-sm font-semibold text-purple-900 mb-2">
                {vipTier}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={vipRates[vipTier]}
                  onChange={(e) => handleVipRateChange(vipTier, e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <span className="text-gray-700 font-semibold">%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Task Rules Overview */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Task Rules & Structure</h3>
        <p className="text-sm text-gray-600 mb-6">
          The system automatically generates 25 tasks per day based on the following rules:
        </p>

        <div className="space-y-4">
          {/* Tasks 1-6 */}
          <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-24 h-24 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold text-blue-600">1-6</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-2">Tasks 1-6: Single Orders</h4>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Formula:</strong> (Deposit × 60%) / 6 per task
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Type:</strong> Single Order | <strong>Recharge:</strong> Not Required
                </p>
              </div>
            </div>
          </div>

          {/* Task 7 */}
          <div className="p-4 border border-orange-200 rounded-lg bg-orange-50">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-24 h-24 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold text-orange-600">7</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-2">Task 7: Combo Order ⚠️</h4>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Formula:</strong> (Balance + Commission) × 130%
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Type:</strong> Combo Order | <strong>Recharge:</strong> Required (exceeds balance)
                </p>
              </div>
            </div>
          </div>

          {/* Tasks 8-16 */}
          <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-24 h-24 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold text-green-600">8-16</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-2">Tasks 8-16: Single Orders</h4>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Formula:</strong> 50% of current balance (each task)
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Type:</strong> Single Order | <strong>Recharge:</strong> Not Required
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Balance is recalculated before each task
                </p>
              </div>
            </div>
          </div>

          {/* Task 17 */}
          <div className="p-4 border border-orange-200 rounded-lg bg-orange-50">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-24 h-24 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold text-orange-600">17</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-2">Task 17: Combo Order ⚠️</h4>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Formula:</strong> Current balance × 140%
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Type:</strong> Combo Order | <strong>Recharge:</strong> Required (exceeds balance)
                </p>
              </div>
            </div>
          </div>

          {/* Tasks 18-22 */}
          <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-24 h-24 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold text-purple-600">18-22</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-2">Tasks 18-22: Single Orders</h4>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Formula:</strong> 20% of current balance (each task)
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Type:</strong> Single Order | <strong>Recharge:</strong> Not Required
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Balance is recalculated before each task
                </p>
              </div>
            </div>
          </div>

          {/* Task 23 */}
          <div className="p-4 border border-red-200 rounded-lg bg-red-50">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-24 h-24 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold text-red-600">23</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-2">Task 23: Combo Order ⚠️</h4>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Formula:</strong> Current balance × 150%
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Type:</strong> Combo Order | <strong>Recharge:</strong> Required (exceeds balance)
                </p>
              </div>
            </div>
          </div>

          {/* Task 24 */}
          <div className="p-4 border border-red-200 rounded-lg bg-red-50">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-24 h-24 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold text-red-600">24</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-2">Task 24: Combo Order ⚠️</h4>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Formula:</strong> Current balance × 130%
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Type:</strong> Combo Order | <strong>Recharge:</strong> Required (exceeds balance)
                </p>
              </div>
            </div>
          </div>

          {/* Task 25 */}
          <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-24 h-24 bg-indigo-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold text-indigo-600">25</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-2">Task 25: Final Task 🎉</h4>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Formula:</strong> Running balance
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Type:</strong> Single Order | <strong>Recharge:</strong> Not Required
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Completing this task marks Day complete
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Important Notes */}
      <div className="card bg-blue-50 border-2 border-blue-200">
        <div className="flex items-start gap-3">
          <Info className="text-blue-600 flex-shrink-0 mt-1" size={24} />
          <div>
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Important Notes</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li>• Tasks are generated automatically when a user starts their daily tasks</li>
              <li>• Commission is calculated based on the user's VIP tier rate</li>
              <li>• Combo orders require recharge when order amount exceeds current balance</li>
              <li>• Tasks must be completed sequentially - each task unlocks the next</li>
              <li>• All 25 tasks must be completed to finish the day</li>
              <li>• Task amounts are calculated dynamically based on user's current balance</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
