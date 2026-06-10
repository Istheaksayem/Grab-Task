'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useUserBalance } from '@/hooks/useUserBalance'

export default function GrabPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [platforms, setPlatforms] = useState([])

  useEffect(() => {
    // Define available platforms
    const availablePlatforms = [
      {
        id: 1,
        name: 'Amazon',
        vipLevel: 'VIP 1',
        minBalance: 20,
        maxBalance: 498,
        balanceLabel: '20 USDT - 498 USDT',
        commission: '4%',
        color: 'from-orange-500 to-red-500'
      },
      {
        id: 2,
        name: 'Alibaba',
        vipLevel: 'VIP 2',
        minBalance: 499,
        maxBalance: 899,
        balanceLabel: '499 USDT - 899 USDT',
        commission: '8%',
        color: 'from-blue-500 to-purple-500'
      },
      {
        id: 3,
        name: 'AliExpress',
        vipLevel: 'VIP 3',
        minBalance: 899,
        maxBalance: Infinity,
        balanceLabel: '>= 899 USDT',
        commission: '12%',
        color: 'from-green-500 to-teal-500'
      }
    ]

    setPlatforms(availablePlatforms)
  }, [])

  const handlePlatformClick = (platform) => {
    router.push(`/task?platform=${encodeURIComponent(platform.name)}&vipLevel=${encodeURIComponent(platform.vipLevel)}`)
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-main)' }}>
        <div className="spinner" />
      </div>
    )
  }

  if (!session) {
    router.push('/login')
    return null
  }

  const { balance: userBalance } = useUserBalance()

  return (
    <div className="min-h-screen font-sans" style={{ background: 'var(--bg-main)' }}>
      {/* Header */}
      <div className="bg-gradient-primary text-white pb-16">
        <div className="flex items-center justify-between p-4 relative">
          <button
            onClick={() => router.push('/home')}
            className="p-1 z-10 hover:bg-white/10 rounded-full transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="absolute left-0 right-0 text-center text-lg font-semibold">
            Grab Orders
          </div>
          <div className="w-6 z-10" />
        </div>

        <div className="px-6 pt-4 pb-12">
          <div className="text-sm opacity-90 mb-1">Your Balance:</div>
          <div className="text-3xl font-bold">
            {Number(userBalance).toFixed(4)} USDT
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 -mt-12">
        <div className="card mb-6">
          <h2 className="text-lg font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Select Platform
          </h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
            Choose a platform based on your balance and VIP level
          </p>

          <div className="space-y-4">
            {platforms.map((platform) => {
              const isAccessible = userBalance >= platform.minBalance && userBalance <= platform.maxBalance

              return (
                <button
                  key={platform.id}
                  onClick={() => handlePlatformClick(platform)}
                  disabled={!isAccessible}
                  className={`w-full p-4 rounded-xl transition-all ${isAccessible
                      ? 'bg-gradient-to-r ' + platform.color + ' text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-left">
                      <div className="text-xl font-bold mb-1">{platform.name}</div>
                      <div className="text-sm opacity-90">{platform.vipLevel}</div>
                      <div className="text-xs opacity-75 mt-1">
                        Balance: {platform.balanceLabel}
                      </div>
                      <div className="text-xs opacity-75">
                        Commission: {platform.commission}
                      </div>
                    </div>
                    <ChevronRight size={24} />
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Info Card */}
        <div className="card bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            <div className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              💡 How it works:
            </div>
            <ul className="space-y-1 text-xs">
              <li>• Select a platform based on your balance</li>
              <li>• Complete tasks to earn commission</li>
              <li>• Higher VIP levels = Higher commission rates</li>
              <li>• Withdraw your earnings anytime</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
