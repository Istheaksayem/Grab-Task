'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import BottomNavbar from '@/components/BottomNavbar'

export default function GrabPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [selectedVIP, setSelectedVIP] = useState('All')
  const [userVIPLevel, setUserVIPLevel] = useState(null)

  const userBalance = session?.user?.balance || 0

  // VIP Level determination based on balance
  useEffect(() => {
    if (userBalance >= 899) {
      setUserVIPLevel('VIP 3')
    } else if (userBalance >= 499) {
      setUserVIPLevel('VIP 2')
    } else if (userBalance >= 20) {
      setUserVIPLevel('VIP 1')
    } else {
      setUserVIPLevel(null)
    }
  }, [userBalance])

  const vipLevels = ['All', 'VIP 1', 'VIP 2', 'VIP 3']

  const platforms = [
    {
      id: 1,
      name: 'Amazon',
      balance: '20 USDT - 498 USDT',
      commission: '4%',
      vipLevel: 'VIP 1',
      minBalance: 20,
      maxBalance: 498,
      logo: '🛒',
      bgColor: 'bg-blue-500'
    },
    {
      id: 2,
      name: 'Alibaba',
      balance: '499 USDT - 899 USDT',
      commission: '8%',
      vipLevel: 'VIP 2',
      minBalance: 499,
      maxBalance: 899,
      logo: '🟠',
      bgColor: 'bg-orange-500'
    },
    {
      id: 3,
      name: 'AliExpress',
      balance: '>= 899 USDT',
      commission: '12%',
      vipLevel: 'VIP 3',
      minBalance: 899,
      maxBalance: Infinity,
      logo: '😊',
      bgColor: 'bg-red-500'
    }
  ]

  // Filter platforms based on selected VIP level
  const filteredPlatforms = selectedVIP === 'All' 
    ? platforms 
    : platforms.filter(platform => platform.vipLevel === selectedVIP)

  // Check if user can access a platform
  const canAccessPlatform = (platform) => {
    return userBalance >= platform.minBalance && userBalance <= platform.maxBalance
  }

  // Handle platform click
  const handlePlatformClick = (platform) => {
    if (!session) {
      router.push('/login')
      return
    }

    if (!canAccessPlatform(platform)) {
      alert(`You need a balance between ${platform.balance} to access this platform. Your current balance: $${userBalance.toFixed(2)}`)
      return
    }

    // TODO: Navigate to platform task page
    alert(`Opening ${platform.name} tasks...`)
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-main)' }}>
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-24" style={{ background: 'var(--bg-main)' }}>
      {/* Page Header */}
      <div className="sticky top-0 z-20" style={{ background: 'var(--bg-card)', boxShadow: 'var(--shadow-sm)' }}>
        <div className="px-4 py-4">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Grab
          </h1>
          {session && userVIPLevel && (
            <div className="flex items-center gap-2 mt-2">
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Your Level:
              </span>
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
                {userVIPLevel}
              </span>
              <span className="text-sm font-semibold" style={{ color: 'var(--color-success)' }}>
                ${userBalance.toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {/* VIP Filter Tabs */}
        <div className="flex gap-2 px-4 pb-4 overflow-x-auto">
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

      {/* Platform Cards */}
      <div className="max-w-screen-xl mx-auto px-4 py-4 space-y-4">
        {filteredPlatforms.map((platform) => {
          const isAccessible = canAccessPlatform(platform)
          const isLocked = !isAccessible && session

          return (
            <div
              key={platform.id}
              onClick={() => handlePlatformClick(platform)}
              className="card cursor-pointer relative overflow-hidden"
              style={{
                background: 'var(--bg-card)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--spacing-md)',
                boxShadow: 'var(--shadow-sm)',
                border: isAccessible 
                  ? '2px solid var(--color-success)' 
                  : '1px solid var(--border-light)',
                opacity: isLocked ? 0.6 : 1,
                transition: 'all 0.2s ease-in-out',
              }}
            >
              {/* Lock Overlay */}
              {isLocked && (
                <div className="absolute top-2 right-2 z-10">
                  <span className="text-2xl">🔒</span>
                </div>
              )}

              {/* Accessible Badge */}
              {isAccessible && (
                <div className="absolute top-2 right-2 z-10">
                  <span
                    className="badge"
                    style={{
                      background: 'var(--color-success)',
                      color: 'var(--text-white)',
                      fontSize: '0.7rem',
                      padding: '0.25rem 0.5rem',
                    }}
                  >
                    ✓ Available
                  </span>
                </div>
              )}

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
                  {platform.vipLevel}
                </span>
              </div>

              {/* Platform Content */}
              <div className="flex items-center gap-4">
                {/* Logo */}
                <div
                  className={`${platform.bgColor} w-16 h-16 rounded-xl flex items-center justify-center text-3xl flex-shrink-0`}
                >
                  {platform.logo}
                </div>

                {/* Platform Info */}
                <div className="flex-1">
                  <h3
                    className="text-lg font-bold mb-1"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {platform.name}
                  </h3>
                  <p
                    className="text-sm mb-1"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Available balance: {platform.balance}
                  </p>
                  <div className="flex items-center gap-2">
                    <span
                      className="text-sm"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Commission:
                    </span>
                    <span
                      className="text-sm font-semibold"
                      style={{ color: 'var(--color-success)' }}
                    >
                      {platform.commission}
                    </span>
                  </div>
                </div>
              </div>

              {/* Access Info */}
              {isLocked && (
                <div className="mt-3 pt-3 border-t" style={{ borderColor: 'var(--border-light)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-danger)' }}>
                    🔒 Requires balance: {platform.balance}
                  </p>
                </div>
              )}
            </div>
          )
        })}

        {/* No Platforms Message */}
        {filteredPlatforms.length === 0 && (
          <div
            className="text-center py-12"
            style={{ color: 'var(--text-secondary)' }}
          >
            <p className="text-lg">No platforms available for {selectedVIP}</p>
          </div>
        )}

        {/* Info Card */}
        {!session && (
          <div
            className="card text-center"
            style={{
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--spacing-lg)',
              border: '1px solid var(--border-light)',
            }}
          >
            <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
              Login to access platforms and start earning commissions
            </p>
            <button
              onClick={() => router.push('/login')}
              className="btn btn-gradient-primary"
            >
              Login Now
            </button>
          </div>
        )}
      </div>

      <BottomNavbar />
    </div>
  )
}
