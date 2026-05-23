'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import BottomNavbar from '@/components/BottomNavbar'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function GrabPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [selectedVIP, setSelectedVIP] = useState('All')
  const [loading, setLoading] = useState(true)
  const [balance, setBalance] = useState(0)
  const [userVIPLevel, setUserVIPLevel] = useState(null)
  const [platforms, setPlatforms] = useState([])

  useEffect(() => {
    if (!session?.user?.id) {
      setLoading(false)
      return
    }

    ;(async () => {
      try {
        setLoading(true)
        const res = await fetch(`${API_URL}/api/tasks/${session.user.id}/platforms`)
        const json = await res.json()
        if (json.success) {
          setBalance(json.data.balance)
          setUserVIPLevel(json.data.userVipLevel)
          setPlatforms(json.data.platforms)
        }
      } catch (err) {
        console.error('Failed to load platforms:', err)
      } finally {
        setLoading(false)
      }
    })()
  }, [session?.user?.id])

  const vipLevels = ['All', 'VIP 1', 'VIP 2', 'VIP 3']

  const filteredPlatforms =
    selectedVIP === 'All'
      ? platforms
      : platforms.filter((p) => p.vipLevel === selectedVIP)

  const handlePlatformClick = (platform) => {
    if (!session) {
      router.push('/login')
      return
    }

    if (!platform.accessible) {
      alert(
        `You need balance ${platform.balanceLabel} to access ${platform.name}. Your balance: $${balance.toFixed(2)}`
      )
      return
    }

    router.push(
      `/task?platform=${encodeURIComponent(platform.name)}&vipLevel=${encodeURIComponent(platform.vipLevel)}`
    )
  }

  const getVIPBadgeColor = (vipLevel) => {
    if (vipLevel === 'VIP 1') return 'var(--color-warning)'
    if (vipLevel === 'VIP 2') return 'var(--color-secondary)'
    if (vipLevel === 'VIP 3') return 'var(--color-primary)'
    return 'var(--color-warning)'
  }

  if (status === 'loading' || (session && loading)) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-main)',
        }}
      >
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '6rem', background: 'var(--bg-main)' }}>
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          background: 'var(--bg-card)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div style={{ padding: 'var(--spacing-lg)' }}>
          <h1
            style={{
              fontSize: '1.5rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              margin: 0,
            }}
          >
            Grab
          </h1>
          {session && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--spacing-sm)',
                marginTop: 'var(--spacing-sm)',
                flexWrap: 'wrap',
              }}
            >
              {userVIPLevel && (
                <>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Your Level:
                  </span>
                  <span
                    style={{
                      background: getVIPBadgeColor(userVIPLevel),
                      color: 'var(--text-white)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      padding: '0.25rem 0.75rem',
                      borderRadius: 'var(--radius-full)',
                    }}
                  >
                    {userVIPLevel}
                  </span>
                </>
              )}
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-success)' }}>
                ${balance.toFixed(2)} USDT
              </span>
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            gap: 'var(--spacing-sm)',
            padding: '0 var(--spacing-lg) var(--spacing-lg)',
            overflowX: 'auto',
            background: 'var(--text-primary)',
          }}
        >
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

      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: 'var(--spacing-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--spacing-md)',
        }}
      >
        {filteredPlatforms.map((platform) => {
          const isAccessible = platform.accessible
          const isLocked = !isAccessible && session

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
                cursor: 'pointer',
                position: 'relative',
              }}
            >
              {isLocked && (
                <div style={{ position: 'absolute', top: 'var(--spacing-sm)', right: 'var(--spacing-sm)' }}>
                  <span style={{ fontSize: '1.5rem' }}>🔒</span>
                </div>
              )}

              {isAccessible && (
                <div style={{ position: 'absolute', top: 'var(--spacing-sm)', right: 'var(--spacing-sm)' }}>
                  <span
                    style={{
                      background: 'var(--color-success)',
                      color: 'var(--text-white)',
                      fontSize: '0.7rem',
                      padding: '0.25rem 0.5rem',
                      borderRadius: 'var(--radius-full)',
                      fontWeight: 600,
                    }}
                  >
                    ✓ Available
                  </span>
                </div>
              )}

              {selectedVIP === 'All' && (
                <div style={{ marginBottom: 'var(--spacing-md)' }}>
                  <span
                    style={{
                      background: getVIPBadgeColor(platform.vipLevel),
                      color: 'var(--text-white)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      padding: '0.25rem 0.75rem',
                      borderRadius: 'var(--radius-full)',
                    }}
                  >
                    {platform.vipLevel}
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 'var(--radius-lg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    background:
                      platform.vipLevel === 'VIP 1'
                        ? 'var(--color-recharge)'
                        : platform.vipLevel === 'VIP 2'
                          ? 'var(--color-team)'
                          : 'var(--color-danger)',
                  }}
                >
                  {platform.name === 'Amazon' ? '🛒' : platform.name === 'Alibaba' ? '🟠' : '😊'}
                </div>
                <div style={{ flex: 1 }}>
                  <h3
                    style={{
                      fontSize: '1.125rem',
                      fontWeight: 700,
                      marginBottom: '0.25rem',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {platform.name}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                    Required balance: {platform.balanceLabel}
                  </p>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-success)' }}>
                    Commission: {platform.commission}
                  </span>
                </div>
              </div>

              {isLocked && (
                <p
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--color-danger)',
                    marginTop: 'var(--spacing-md)',
                    marginBottom: 0,
                  }}
                >
                  🔒 Your balance ${balance.toFixed(2)} does not fit this range
                </p>
              )}
            </div>
          )
        })}

        {!session && (
          <div
            style={{
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--spacing-lg)',
              textAlign: 'center',
            }}
          >
            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-md)' }}>
              Login to access platforms
            </p>
            <button onClick={() => router.push('/login')} className="btn btn-gradient-primary">
              Login Now
            </button>
          </div>
        )}
      </div>

      <BottomNavbar />
    </div>
  )
}
