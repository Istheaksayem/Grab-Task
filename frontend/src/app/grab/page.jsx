'use client'

import { useState } from 'react'
import BottomNavbar from '@/components/BottomNavbar'

export default function GrabPage() {
  const [selectedVIP, setSelectedVIP] = useState('All')

  const vipLevels = ['All', 'VIP 1', 'VIP 2', 'VIP 3']

  const tasks = [
    {
      id: 1,
      name: 'Amazon',
      balance: '20 USDT-699 USDT',
      commission: '4%',
      vipLevel: 'VIP 1',
      logo: '🛒',
      bgColor: 'bg-blue-500'
    },
    {
      id: 2,
      name: 'Alibaba',
      balance: '499 USDT-699 USDT',
      commission: '5%',
      vipLevel: 'VIP 2',
      logo: '🟠',
      bgColor: 'bg-orange-500'
    },
    {
      id: 3,
      name: 'Aliexpress',
      balance: '1499 USDT',
      commission: '12%',
      vipLevel: 'VIP 3',
      logo: '😊',
      bgColor: 'bg-red-500'
    }
  ]

  const filteredTasks = selectedVIP === 'All' 
    ? tasks 
    : tasks.filter(task => task.vipLevel === selectedVIP)

  return (
    <div className="min-h-screen pb-24" style={{ background: 'var(--bg-main)' }}>
      {/* VIP Filter Tabs */}
      <div className="sticky top-0 z-10" style={{ background: 'var(--bg-card)' }}>
        <div className="flex gap-2 p-4 overflow-x-auto">
          {vipLevels.map((level) => (
            <button
              key={level}
              onClick={() => setSelectedVIP(level)}
              className="px-6 py-2 rounded-lg font-semibold text-sm whitespace-nowrap transition-all"
              style={{
                background: selectedVIP === level ? 'var(--color-primary)' : 'var(--bg-hover)',
                color: selectedVIP === level ? 'var(--text-white)' : 'var(--text-secondary)',
              }}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="max-w-screen-xl mx-auto px-4 py-4 space-y-4">
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className="card"
            style={{
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--spacing-md)',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border-light)',
            }}
          >
            {/* VIP Badge */}
            <div className="flex items-center justify-between mb-3">
              <span
                className="badge"
                style={{
                  background: 'var(--color-warning)',
                  color: 'var(--text-primary)',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  padding: '0.25rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                {task.vipLevel}
              </span>
            </div>

            {/* Task Content */}
            <div className="flex items-center gap-4">
              {/* Logo */}
              <div
                className={`${task.bgColor} w-16 h-16 rounded-xl flex items-center justify-center text-3xl flex-shrink-0`}
              >
                {task.logo}
              </div>

              {/* Task Info */}
              <div className="flex-1">
                <h3
                  className="text-lg font-bold mb-1"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {task.name}
                </h3>
                <p
                  className="text-sm mb-1"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Available balance: {task.balance}
                </p>
                <div className="flex items-center gap-2">
                  <span
                    className="text-sm"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Commissions:
                  </span>
                  <span
                    className="text-sm font-semibold"
                    style={{ color: 'var(--color-success)' }}
                  >
                    {task.commission}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* No Tasks Message */}
        {filteredTasks.length === 0 && (
          <div
            className="text-center py-12"
            style={{ color: 'var(--text-secondary)' }}
          >
            <p className="text-lg">No tasks available for {selectedVIP}</p>
          </div>
        )}
      </div>

      <BottomNavbar />
    </div>
  )
}
