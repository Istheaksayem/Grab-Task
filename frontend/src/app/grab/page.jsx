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

    // Navigate to task page with platform info
    router.push(`/task?platform=${encodeURIComponent(platform.name)}&vipLevel=${encodeURIComponent(platform.vipLevel)}`)
  }

  if (status === 'loading') {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        background: 'var(--bg-main)' 
      }}>
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '6rem', background: 'var(--bg-main)' }}>
      {/* Page Header */}
      <div style={{ 
        position: 'sticky', 
        top: 0, 
        zIndex: 20, 
        background: 'var(--bg-card)', 
        boxShadow: 'var(--shadow-sm)' 
      }}>
        <div style={{ padding: 'var(--spacing-lg)' }}>
          <h1 style={{ 
            fontSize: '1.5rem', 
            fontWeight: 700, 
            color: 'var(--text-primary)', 
            margin: 0 
          }}>
            Menu
          </h1>
          {session && userVIPLevel && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 'var(--spacing-sm)', 
              marginTop: 'var(--spacing-sm)' 
            }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Your Level:
              </span>
              <span style={{
                background: userVIPLevel === 'VIP 1' 
                  ? 'var(--color-warning)' 
                  : userVIPLevel === 'VIP 2' 
                  ? 'var(--color-secondary)' 
                  : 'var(--color-primary)',
                color: 'var(--text-white)',
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '0.25rem 0.75rem',
                borderRadius: 'var(--radius-full)',
              }}>
                {userVIPLevel}
              </span>
              <span style={{ 
                fontSize: '0.875rem', 
                fontWeight: 600, 
                color: 'var(--color-success)' 
              }}>
                ${userBalance.toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {/* VIP Filter Tabs */}
        <div style={{ 
          display: 'flex', 
          gap: 'var(--spacing-sm)', 
          padding: '0 var(--spacing-lg) var(--spacing-lg)', 
          overflowX: 'auto',
          background: 'var(--text-primary)'
        }}>
          {vipLevels.map((level) => (
            <button
              key={level}
              onClick={() => setSelectedVIP(level)}
              style={{
                padding: 'var(--spacing-sm) var(--spacing-lg)',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                fontSize: '0.875rem',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease',
                border: 'none',
                cursor: 'pointer',
                background: selectedVIP === level ? 'var(--bg-card)' : 'transparent',
                color: selectedVIP === level ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Platform Cards */}
      <div style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: 'var(--spacing-md)', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: 'var(--spacing-md)' 
      }}>
        {filteredPlatforms.map((platform) => {
          const isAccessible = canAccessPlatform(platform)
          const isLocked = !isAccessible && session

          // Determine VIP badge color
          const getVIPBadgeColor = (vipLevel) => {
            if (vipLevel === 'VIP 1') return 'var(--color-warning)' // Gold/Yellow
            if (vipLevel === 'VIP 2') return 'var(--color-secondary)' // Blue
            if (vipLevel === 'VIP 3') return 'var(--color-primary)' // Purple
            return 'var(--color-warning)'
          }

          return (
            <div
              key={platform.id}
              onClick={() => handlePlatformClick(platform)}
              style={{
                background: 'var(--bg-card)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--spacing-lg)',
                boxShadow: 'var(--shadow-sm)',
                border: isAccessible 
                  ? '2px solid var(--color-success)' 
                  : '1px solid var(--border-light)',
                opacity: isLocked ? 0.6 : 1,
                transition: 'all 0.2s ease-in-out',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Lock Overlay */}
              {isLocked && (
                <div style={{ 
                  position: 'absolute', 
                  top: 'var(--spacing-sm)', 
                  right: 'var(--spacing-sm)', 
                  zIndex: 10 
                }}>
                  <span style={{ fontSize: '1.5rem' }}>🔒</span>
                </div>
              )}

              {/* Accessible Badge */}
              {isAccessible && (
                <div style={{ 
                  position: 'absolute', 
                  top: 'var(--spacing-sm)', 
                  right: 'var(--spacing-sm)', 
                  zIndex: 10 
                }}>
                  <span style={{
                    background: 'var(--color-success)',
                    color: 'var(--text-white)',
                    fontSize: '0.7rem',
                    padding: '0.25rem 0.5rem',
                    borderRadius: 'var(--radius-full)',
                    fontWeight: 600,
                  }}>
                    ✓ Available
                  </span>
                </div>
              )}

              {/* VIP Badge - Only show on "All" tab */}
              {selectedVIP === 'All' && (
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  marginBottom: 'var(--spacing-md)' 
                }}>
                  <span style={{
                    background: getVIPBadgeColor(platform.vipLevel),
                    color: 'var(--text-white)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    padding: '0.25rem 0.75rem',
                    borderRadius: 'var(--radius-full)',
                  }}>
                    {platform.vipLevel}
                  </span>
                </div>
              )}

              {/* Platform Content */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                {/* Logo */}
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: 'var(--radius-lg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2rem',
                  flexShrink: 0,
                  background: platform.vipLevel === 'VIP 1' 
                    ? 'var(--color-recharge)' 
                    : platform.vipLevel === 'VIP 2' 
                    ? 'var(--color-team)' 
                    : 'var(--color-danger)',
                }}>
                  {platform.logo}
                </div>

                {/* Platform Info */}
                <div style={{ flex: 1 }}>
                  <h3 style={{ 
                    fontSize: '1.125rem', 
                    fontWeight: 700, 
                    marginBottom: '0.25rem', 
                    color: 'var(--text-primary)' 
                  }}>
                    {platform.name}
                  </h3>
                  <p style={{ 
                    fontSize: '0.875rem', 
                    marginBottom: '0.25rem', 
                    color: 'var(--text-secondary)' 
                  }}>
                    Available balance: {platform.balance}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      Commission:
                    </span>
                    <span style={{ 
                      fontSize: '0.875rem', 
                      fontWeight: 600, 
                      color: 'var(--color-success)' 
                    }}>
                      {platform.commission}
                    </span>
                  </div>
                </div>
              </div>

              {/* Access Info */}
              {isLocked && (
                <div style={{ 
                  marginTop: 'var(--spacing-md)', 
                  paddingTop: 'var(--spacing-md)', 
                  borderTop: '1px solid var(--border-light)' 
                }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-danger)', margin: 0 }}>
                    🔒 Requires balance: {platform.balance}
                  </p>
                </div>
              )}
            </div>
          )
        })}

        {/* No Platforms Message */}
        {filteredPlatforms.length === 0 && (
          <div style={{ 
            textAlign: 'center', 
            padding: 'var(--spacing-xl)', 
            color: 'var(--text-secondary)' 
          }}>
            <p style={{ fontSize: '1rem', margin: 0 }}>
              No platforms available for {selectedVIP}
            </p>
          </div>
        )}

        {/* Info Card */}
        {!session && (
          <div style={{
            background: 'var(--bg-card)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--spacing-lg)',
            border: '1px solid var(--border-light)',
            textAlign: 'center',
          }}>
            <p style={{ 
              fontSize: '0.875rem', 
              marginBottom: 'var(--spacing-md)', 
              color: 'var(--text-secondary)' 
            }}>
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
