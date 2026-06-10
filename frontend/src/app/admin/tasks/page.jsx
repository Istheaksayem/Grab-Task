'use client'

import { useState, useEffect } from 'react'
import { Settings, Plus, Edit2, Trash2, CheckCircle, XCircle } from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function TaskConfigPage() {
  const [loading, setLoading] = useState(true)
  const [taskConfig, setTaskConfig] = useState(null)
  const [taskTemplates, setTaskTemplates] = useState([])
  const [vipRules, setVipRules] = useState([])

  // Modal state
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    image: '',
    orderAmount: '',
    commission: '',
    vipTier: 'VIP 1',
    status: 'incomplete'
  })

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
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    await Promise.all([
      fetchTaskConfig(),
      fetchTaskTemplates(),
      fetchVIPRules()
    ])
    setLoading(false)
  }

  const fetchTaskConfig = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/task-config`)
      const data = await response.json()
      if (data.success) {
        setTaskConfig(data.data)
        setGlobalSettings({
          day1Tasks: data.data.day1Tasks || 25,
          day2Tasks: data.data.day2Tasks || 25,
          day3Tasks: data.data.day3Tasks || 25,
          minBalance: data.data.minBalance || 10,
          maxDailyTasks: data.data.maxDailyTasks || 25,
          minWithdraw: data.data.minWithdraw || 50,
          rewardDelay: data.data.rewardDelay || 0
        })
      }
    } catch (error) {
      console.error('Error fetching task config:', error)
    }
  }

  const fetchTaskTemplates = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/products`)
      const data = await response.json()
      if (data.success) {
        setTaskTemplates(data.data)
      }
    } catch (error) {
      console.error('Error fetching task templates:', error)
    }
  }

  const fetchVIPRules = async () => {
    try {
      // Mock VIP rules data or fetch if endpoint exists
      setVipRules([
        { id: 1, level: 'VIP 1', recharge: '₹1000', dailyTasks: 25, commissionBonus: '5%' },
        { id: 2, level: 'VIP 2', recharge: '₹5000', dailyTasks: 30, commissionBonus: '10%' },
        { id: 3, level: 'VIP 3', recharge: '₹10000', dailyTasks: 35, commissionBonus: '15%' }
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

  const handleOpenModal = (task = null) => {
    if (task) {
      setEditingTask(task)
      setFormData({
        name: task.name,
        image: task.image || '',
        orderAmount: task.orderAmount,
        commission: task.commission,
        vipTier: task.vipTier,
        status: task.status || 'incomplete'
      })
    } else {
      setEditingTask(null)
      setFormData({
        name: '',
        image: '',
        orderAmount: '',
        commission: '',
        vipTier: 'VIP 1',
        status: 'incomplete'
      })
    }
    setShowModal(true)
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Image must be less than 5MB', 'error')
        return
      }
      const reader = new FileReader()
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmitTask = async (e) => {
    e.preventDefault()
    try {
      const url = editingTask
        ? `${API_URL}/api/admin/products/${editingTask._id}`
        : `${API_URL}/api/admin/products`

      const method = editingTask ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (data.success) {
        showToast(`Task ${editingTask ? 'updated' : 'created'} successfully!`, 'success')
        setShowModal(false)
        fetchTaskTemplates() // Refresh list
      } else {
        showToast(data.message || 'Error saving task', 'error')
      }
    } catch (error) {
      console.error('Error saving task:', error)
      showToast('Error saving task', 'error')
    }
  }

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return

    try {
      const response = await fetch(`${API_URL}/api/admin/products/${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()
      if (data.success) {
        showToast('Task deleted successfully', 'success')
        fetchTaskTemplates()
      } else {
        showToast('Failed to delete task', 'error')
      }
    } catch (error) {
      console.error('Error deleting task:', error)
      showToast('Error deleting task', 'error')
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
    <div className="p-6 max-w-7xl mx-auto relative">
      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed top-4 right-4 z-50 transition-all duration-300 ease-out transform translate-x-0 opacity-100">
          <div className={`flex items-center gap-3 px-6 py-4 rounded-lg shadow-lg ${toast.type === 'success'
            ? 'bg-green-500 text-white'
            : 'bg-red-500 text-white'
            }`}>
            {toast.type === 'success' ? <CheckCircle size={24} /> : <XCircle size={24} />}
            <span className="font-medium">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Task / Grab Configuration</h1>
          <p className="text-gray-600">Configure tasks, commissions, and grab rules</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Plus size={20} />
          Add New Task
        </button>
      </div>

      {/* Global Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Settings size={24} className="text-blue-600" />
          Global Settings
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Day 1 Task Count</label>
            <input type="number" value={globalSettings.day1Tasks} onChange={(e) => setGlobalSettings({ ...globalSettings, day1Tasks: parseInt(e.target.value) })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Balance</label>
            <input type="number" value={globalSettings.minBalance} onChange={(e) => setGlobalSettings({ ...globalSettings, minBalance: parseInt(e.target.value) })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Max Daily Tasks</label>
            <input type="number" value={globalSettings.maxDailyTasks} onChange={(e) => setGlobalSettings({ ...globalSettings, maxDailyTasks: parseInt(e.target.value) })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Day 2 Task Count</label>
            <input type="number" value={globalSettings.day2Tasks} onChange={(e) => setGlobalSettings({ ...globalSettings, day2Tasks: parseInt(e.target.value) })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Reward Delay (Sec)</label>
            <input type="number" value={globalSettings.rewardDelay} onChange={(e) => setGlobalSettings({ ...globalSettings, rewardDelay: parseInt(e.target.value) || 0 })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Min Withdraw</label>
            <input type="number" value={globalSettings.minWithdraw} onChange={(e) => setGlobalSettings({ ...globalSettings, minWithdraw: parseInt(e.target.value) })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
        </div>

        <div className="mt-6">
          <button onClick={handleSaveGlobalSettings} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            Save Global Settings
          </button>
        </div>
      </div>

      {/* Task Templates */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Tasks / Products</h2>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Name</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Amount</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Commission</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">VIP Tier</th>
                {/* <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th> */}
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {taskTemplates.map((task) => (
                <tr key={task._id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm text-gray-900">{task.name}</td>
                  <td className="py-3 px-4 text-sm text-gray-900">{task.orderAmount}</td>
                  <td className="py-3 px-4 text-sm text-gray-900">{task.commission}</td>
                  <td className="py-3 px-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                      {task.vipTier}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${task.status === 'complete' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                      {task.status || 'incomplete'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleOpenModal(task)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDeleteTask(task._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {taskTemplates.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-500">No tasks found. Add one above.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Add/Edit Task */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editingTask ? 'Edit Task' : 'Add New Task'}</h2>
            <form onSubmit={handleSubmitTask} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Product Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
                {formData.image && formData.image !== '' && !formData.image.includes('placeholder') && (
                  <div className="mt-2">
                    <img src={formData.image} alt="Preview" className="h-20 w-20 object-cover rounded-lg border border-gray-200" />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Order Amount</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={formData.orderAmount}
                  onChange={e => setFormData({ ...formData, orderAmount: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Commission</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={formData.commission}
                  onChange={e => setFormData({ ...formData, commission: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">VIP Tier</label>
                <select
                  value={formData.vipTier}
                  onChange={e => setFormData({ ...formData, vipTier: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {['VIP 1', 'VIP 2', 'VIP 3', 'VIP 4', 'VIP 5', 'VIP 6', 'VIP 7', 'VIP 8'].map(vip => (
                    <option key={vip} value={vip}>{vip}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
