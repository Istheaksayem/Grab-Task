'use client'

import { useState, useEffect } from 'react'
import { Settings, Plus, Edit2, Trash2, Check, X, CheckCircle, XCircle } from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function TaskConfigPage() {
  const [loading, setLoading] = useState(true)
  const [taskConfig, setTaskConfig] = useState(null)
  const [taskTemplates, setTaskTemplates] = useState([])
  const [vipRules, setVipRules] = useState([])
  
  // Toast state
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' })
  
  // Global Settings State
  const [globalSettings, setGlobalSettings] = useState({
    day1Tasks: 25,
    day2Tasks: 25,
    day3Tasks: 25,
    minBalance: 10,
    maxDailyTasks: 25,
    minWithdraw: 50,
    rewardDelay: 0
  })

  // Show toast function
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type })
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' })
    }, 3000)
  }

  useEffect(() => {
    fetchTaskConfig()
    fetchTaskTemplates()
    fetchVIPRules()
  }, [])

  const fetchTaskConfig = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/task-config`)
      const data = await response.json()
      if (data.success) {
        setTaskConfig(data.data)
      }
    } catch (error) {
      console.error('Error fetching task config:', error)
    }
  }

  const fetchTaskTemplates = async () => {
    try {
      // Mock data for now - replace with actual API call
      setTaskTemplates([
        {
          id: 1,
          name: 'Product Review',
          commission: '₹100',
          salesLimit: '5 sales/day',
          vipRequired: 'VIP 1',
          status: 'active'
        },
        {
          id: 2,
          name: 'Service Completion',
          commission: '₹200',
          salesLimit: '10 sales/day',
          vipRequired: 'VIP 2',
          status: 'active'
        },
        {
          id: 3,
          name: 'App Testing',
          commission: '₹150',
          salesLimit: '3 sales/day',
          vipRequired: 'VIP 1',
          status: 'inactive'
        },
        {
          id: 4,
          name: 'Data Entry',
          commission: '₹80',
          salesLimit: '8 sales/day',
          vipRequired: 'VIP 1',
          status: 'pending'
        }
      ])
    } catch (error) {
      console.error('Error fetching task templates:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchVIPRules = async () => {
    try {
      // Mock VIP rules data
      setVipRules([
        {
          id: 1,
          level: 'VIP 1',
          recharge: '₹1000',
          dailyTasks: 25,
          commissionBonus: '5%'
        },
        {
          id: 2,
          level: 'VIP 2',
          recharge: '₹5000',
          dailyTasks: 30,
          commissionBonus: '10%'
        },
        {
          id: 3,
          level: 'VIP 3',
          recharge: '₹10000',
          dailyTasks: 35,
          commissionBonus: '15%'
        }
      ])
    } catch (error) {
      console.error('Error fetching VIP rules:', error)
    }
  }

  const handleSaveGlobalSettings = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/task-config`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(globalSettings)
      })
      
      const data = await response.json()
      
      if (data.success) {
        showToast('Global settings saved successfully!', 'success')
      } else {
        showToast('Failed to save global settings', 'error')
      }
    } catch (error) {
      console.error('Error saving global settings:', error)
      showToast('Failed to save global settings', 'error')
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'inactive':
        return 'bg-gray-100 text-gray-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500 text-white">Active</span>
      case 'inactive':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-500 text-white">Inactive</span>
      case 'pending':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-500 text-white">Pending</span>
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-500 text-white">Unknown</span>
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed top-4 right-4 z-50 transition-all duration-300 ease-out transform translate-x-0 opacity-100">
          <div className={`flex items-center gap-3 px-6 py-4 rounded-lg shadow-lg ${
            toast.type === 'success' 
              ? 'bg-green-500 text-white' 
              : 'bg-red-500 text-white'
          }`}>
            {toast.type === 'success' ? (
              <CheckCircle size={24} />
            ) : (
              <XCircle size={24} />
            )}
            <span className="font-medium">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Task / Grab Configuration</h1>
            <p className="text-gray-600">Configure tasks, commissions, and grab rules</p>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
            <Plus size={20} />
            Add New Task
          </button>
        </div>
      </div>

      {/* Global Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Settings size={24} className="text-blue-600" />
          Global Settings
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Day 1 Task Count
            </label>
            <input
              type="number"
              value={globalSettings.day1Tasks}
              onChange={(e) => setGlobalSettings({...globalSettings, day1Tasks: parseInt(e.target.value)})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Minimum Balance (₹)
            </label>
            <input
              type="number"
              value={globalSettings.minBalance}
              onChange={(e) => setGlobalSettings({...globalSettings, minBalance: parseInt(e.target.value)})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Daily Tasks (Per User)
            </label>
            <input
              type="number"
              value={globalSettings.maxDailyTasks}
              onChange={(e) => setGlobalSettings({...globalSettings, maxDailyTasks: parseInt(e.target.value)})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Day 2 Task Count
            </label>
            <input
              type="number"
              value={globalSettings.day2Tasks}
              onChange={(e) => setGlobalSettings({...globalSettings, day2Tasks: parseInt(e.target.value)})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reward Delay (Seconds)
            </label>
            <input
              type="number"
              value={globalSettings.rewardDelay}
              onChange={(e) => setGlobalSettings({...globalSettings, rewardDelay: parseInt(e.target.value) || 0})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Min Withdraw (₹)
            </label>
            <input
              type="number"
              value={globalSettings.minWithdraw}
              onChange={(e) => setGlobalSettings({...globalSettings, minWithdraw: parseInt(e.target.value)})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={handleSaveGlobalSettings}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Save Global Settings
          </button>
        </div>
      </div>

      {/* Task Templates */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Task Templates</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Task Name</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Commission</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Amount</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Sales Limit</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">VIP Required</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {taskTemplates.map((task) => (
                <tr key={task.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm text-gray-900">{task.name}</td>
                  <td className="py-3 px-4 text-sm text-gray-900">{task.commission}</td>
                  <td className="py-3 px-4 text-sm text-gray-900">-</td>
                  <td className="py-3 px-4 text-sm text-gray-900">{task.salesLimit}</td>
                  <td className="py-3 px-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                      {task.vipRequired}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {getStatusBadge(task.status)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={16} />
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
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">VIP Unlock Rules</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {vipRules.map((rule) => (
            <div key={rule.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="px-3 py-1 rounded-full text-sm font-semibold bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                  {rule.level}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                  Active
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Recharge:</span>
                  <span className="font-semibold text-gray-900">{rule.recharge}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Daily Tasks:</span>
                  <span className="font-semibold text-gray-900">{rule.dailyTasks}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Commission Bonus:</span>
                  <span className="font-semibold text-green-600">{rule.commissionBonus}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <button className="w-full text-sm text-blue-600 hover:text-blue-700 font-medium">
                  Edit Rules
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
