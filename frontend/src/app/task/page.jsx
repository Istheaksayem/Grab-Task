'use client'

import { useState, useEffect, useCallback, memo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import BottomNavbar from '@/components/BottomNavbar'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
const PLACEHOLDER_IMAGE = '/placeholder-product.jpg'

const TaskProductImage = memo(function TaskProductImage({ productId, imageUrl, hasImage, name }) {
  const [src, setSrc] = useState(imageUrl || null)
  const [loading, setLoading] = useState(!imageUrl && !!hasImage)

  useEffect(() => {
    if (imageUrl) {
      setSrc(imageUrl)
      setLoading(false)
      return
    }
    if (!hasImage) {
      setLoading(false)
      return
    }

    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch(`${API_URL}/api/admin/products/${productId}/image`)
        const data = await res.json()
        if (!cancelled && data.success && data.data?.image) {
          setSrc(data.data.image)
        }
      } catch {
        // optional
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [productId, imageUrl, hasImage])

  if (loading) {
    return <div style={{ width: '100%', height: '100%', background: 'var(--bg-hover)' }} />
  }

  if (src && src !== PLACEHOLDER_IMAGE) {
    return (
      <img
        src={src}
        alt={name || 'Product'}
        loading="lazy"
        decoding="async"
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        onError={(e) => {
          e.currentTarget.src =
            'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="60" height="60"%3E%3Crect fill="%23ddd" width="60" height="60"/%3E%3C/svg%3E'
        }}
      />
    )
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.625rem',
        color: 'var(--text-secondary)',
      }}
    >
      No Image
    </div>
  )
})

function applyServerState(data, setters) {
  if (!data) return
  setters.setTasks(data.tasks || [])
  setters.setCurrentTaskIndex(data.currentTaskIndex ?? 0)
  setters.setCompletedCount(data.completedCount ?? 0)
  setters.setTotalCommissionEarned(data.totalCommissionEarned ?? 0)
  setters.setBalance(data.balance ?? 0)
  setters.setAvailableBalance(data.availableBalance ?? data.balance ?? 0)
  setters.setVipTier(data.vipTier || 'VIP 1')
  setters.setCanGrab(!!data.canGrab)
}

export default function TaskPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, status, update } = useSession()

  const platformName = searchParams.get('platform') || 'Amazon'
  const vipLevelParam = searchParams.get('vipLevel') || ''

  const [tasksLoading, setTasksLoading] = useState(true)
  const [tasks, setTasks] = useState([])
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0)
  const [completedCount, setCompletedCount] = useState(0)
  const [totalCommissionEarned, setTotalCommissionEarned] = useState(0)
  const [balance, setBalance] = useState(0)
  const [availableBalance, setAvailableBalance] = useState(0)
  const [vipTier, setVipTier] = useState('VIP 1')
  const [canGrab, setCanGrab] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [grabbing, setGrabbing] = useState(false)
  const [error, setError] = useState(null)

  const setters = {
    setTasks,
    setCurrentTaskIndex,
    setCompletedCount,
    setTotalCommissionEarned,
    setBalance,
    setAvailableBalance,
    setVipTier,
    setCanGrab,
  }

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams()
    params.set('platform', platformName)
    if (vipLevelParam) params.set('vipLevel', vipLevelParam)
    return params.toString()
  }, [platformName, vipLevelParam])

  const fetchTasks = useCallback(async (forceSync = false) => {
    if (!session?.user?.id) return

    try {
      setTasksLoading(true)
      setError(null)
      const query = buildQuery()
      const syncParam = forceSync ? '&sync=1' : ''
      const res = await fetch(
        `${API_URL}/api/tasks/${session.user.id}?${query}${syncParam}`
      )
      const json = await res.json()

      if (json.success) {
        applyServerState(json.data, setters)
      } else {
        setError(json.message || 'Failed to load tasks')
      }
    } catch (err) {
      setError(err.message || 'Network error')
    } finally {
      setTasksLoading(false)
    }
  }, [session?.user?.id, buildQuery])

  useEffect(() => {
    if (session?.user?.id) fetchTasks()
  }, [session?.user?.id, fetchTasks])

  const handleRefresh = async () => {
    await fetchTasks(true) // Force sync with Product Library
  }

  const handleGrab = async () => {
    const currentTask = tasks[currentTaskIndex]
    if (!currentTask || grabbing || !canGrab) return

    try {
      setGrabbing(true)
      const res = await fetch(
        `${API_URL}/api/tasks/${session.user.id}/grab/${currentTask.id}?${buildQuery()}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' } }
      )
      const json = await res.json()

      if (json.success) {
        applyServerState(json.data, setters)
      } else {
        if (json.data) applyServerState(json.data, setters)
        alert(json.message)
      }
    } catch (err) {
      alert(err.message || 'Failed to grab order')
    } finally {
      setGrabbing(false)
    }
  }

  const handleSubmit = async (taskId) => {
    if (submitting) return

    try {
      setSubmitting(true)
      const res = await fetch(
        `${API_URL}/api/tasks/${session.user.id}/submit/${taskId}?${buildQuery()}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' } }
      )
      const json = await res.json()

      if (json.success) {
        applyServerState(json.data, setters)
        await update({
          ...session,
          user: { ...session.user, balance: json.data.balance },
        })
        if (json.data.isLastTask) {
          alert(`🎉 All tasks completed for today on ${platformName}!`)
        }
      } else {
        alert(json.message)
      }
    } catch (err) {
      alert(err.message || 'Failed to submit order')
    } finally {
      setSubmitting(false)
    }
  }

  const progressPercentage =
    tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0
  const isDayComplete = tasks.length > 0 && completedCount === tasks.length
  const currentTask = tasks[currentTaskIndex]
  const currentIsGrabbed = currentTask?.status === 'grabbed'
  const currentIsAvailable = currentTask?.status === 'available'

  if (status === 'loading') {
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

  if (!session) {
    router.push('/login')
    return null
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)', paddingBottom: '6rem' }}>
      <div
        style={{
          background: 'var(--text-primary)',
          padding: 'var(--spacing-lg)',
          boxShadow: 'var(--shadow-sm)',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-md)',
            marginBottom: 'var(--spacing-md)',
          }}
        >
          <button
            onClick={() => router.push('/grab')}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-white)',
              fontSize: '1.5rem',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            ←
          </button>
          <h1
            style={{
              fontSize: '1.5rem',
              fontWeight: 700,
              color: 'var(--text-white)',
              margin: 0,
              flex: 1,
              textAlign: 'center',
            }}
          >
            {platformName}
          </h1>
          <button
            onClick={handleRefresh}
            disabled={tasksLoading}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-white)',
              fontSize: '1.2rem',
              cursor: tasksLoading ? 'not-allowed' : 'pointer',
              padding: 0,
              opacity: tasksLoading ? 0.5 : 1,
            }}
            title="Refresh tasks from Product Library"
          >
            🔄
          </button>
        </div>

        <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-sm)' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-white)', opacity: 0.8 }}>
            Main Balance
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-white)' }}>
            {balance.toFixed(4)} USDT
          </div>
          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--text-white)',
              opacity: 0.7,
              marginTop: '0.25rem',
            }}
          >
            Available: {availableBalance.toFixed(4)} USDT
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 'var(--spacing-md)',
            background: 'rgba(255, 255, 255, 0.1)',
            padding: 'var(--spacing-md)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-white)' }}>
              {completedCount} / {tasks.length}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-white)', opacity: 0.7 }}>
              Tasks Completed
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-white)' }}>
              {totalCommissionEarned.toFixed(2)} USDT
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-white)', opacity: 0.7 }}>
              Today&apos;s commission
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-white)' }}>
              {vipTier}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-white)', opacity: 0.7 }}>
              VIP Tier
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-white)' }}>
              {progressPercentage.toFixed(0)}%
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-white)', opacity: 0.7 }}>
              Progress
            </div>
          </div>
        </div>
      </div>

      {/* Grab the order immediately — only for current available task */}
      <div style={{ padding: 'var(--spacing-lg)', background: 'var(--bg-card)' }}>
        {currentIsGrabbed ? (
          <div
            style={{
              padding: 'var(--spacing-md)',
              background: 'var(--bg-hover)',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center',
              color: 'var(--text-primary)',
              fontWeight: 600,
            }}
          >
            ✓ Order grabbed — scroll down and tap Submit Order
          </div>
        ) : (
          <button
            onClick={handleGrab}
            disabled={!canGrab || grabbing || tasksLoading || isDayComplete || !currentIsAvailable}
            style={{
              width: '100%',
              padding: 'var(--spacing-lg)',
              background:
                canGrab && currentIsAvailable && !grabbing
                  ? 'var(--text-primary)'
                  : 'var(--bg-hover)',
              color: 'var(--text-white)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              fontWeight: 700,
              fontSize: '1.125rem',
              cursor:
                canGrab && currentIsAvailable && !grabbing ? 'pointer' : 'not-allowed',
              opacity: grabbing ? 0.7 : 1,
            }}
          >
            {grabbing
              ? 'Grabbing...'
              : isDayComplete
                ? 'All tasks done for today'
                : 'Grab the order immediately'}
          </button>
        )}

        <div
          style={{
            marginTop: 'var(--spacing-md)',
            padding: 'var(--spacing-md)',
            background: 'var(--bg-hover)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div
            style={{
              fontSize: '0.875rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '0.25rem',
            }}
          >
            Steps
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            1. Products from Admin Product Library ({vipTier}).
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            2. Tap &quot;Grab the order immediately&quot; for the current task.
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            3. Submit Order — amount deducted, commission added. Next task unlocks.
          </div>
        </div>
      </div>

      {error && (
        <div
          style={{
            margin: 'var(--spacing-md)',
            padding: 'var(--spacing-md)',
            background: 'var(--color-danger)',
            color: 'var(--text-white)',
            borderRadius: 'var(--radius-md)',
            textAlign: 'center',
          }}
        >
          {error}
        </div>
      )}

      {isDayComplete && (
        <div
          style={{
            background: 'var(--color-success)',
            color: 'var(--text-white)',
            padding: 'var(--spacing-lg)',
            textAlign: 'center',
            fontWeight: 700,
          }}
        >
          🎉 Day complete! Come back tomorrow.
        </div>
      )}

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
        {tasksLoading && tasks.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: 'var(--spacing-xl)',
              color: 'var(--text-secondary)',
            }}
          >
            <div className="spinner" style={{ margin: '0 auto var(--spacing-md)' }} />
            Loading products...
          </div>
        ) : null}

        {!tasksLoading && tasks.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: 'var(--spacing-xl)',
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-md)' }}>📦</div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--spacing-sm)' }}>
              No Products Available
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-md)' }}>
              No products found in Product Library for {vipTier} on {platformName}.
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Please contact admin to add products for your VIP tier.
            </p>
            <button
              onClick={handleRefresh}
              disabled={tasksLoading}
              style={{
                marginTop: 'var(--spacing-md)',
                padding: 'var(--spacing-md) var(--spacing-lg)',
                background: 'var(--text-primary)',
                color: 'var(--text-white)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                cursor: tasksLoading ? 'not-allowed' : 'pointer',
                opacity: tasksLoading ? 0.5 : 1,
              }}
            >
              {tasksLoading ? 'Refreshing...' : 'Refresh Products'}
            </button>
          </div>
        ) : null}

        {tasks.map((task, idx) => {
          const isLocked = task.status === 'locked'
          const isCompleted = task.status === 'completed'
          const isGrabbed = task.status === 'grabbed'
          const isRechargeRequired = task.status === 'recharge_required'
          const isCurrent = idx === currentTaskIndex

          return (
            <div
              key={task.id}
              style={{
                background: 'var(--bg-card)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--spacing-lg)',
                boxShadow: 'var(--shadow-sm)',
                border: isCompleted
                  ? '2px solid var(--color-success)'
                  : isCurrent
                    ? '2px solid var(--text-primary)'
                    : '1px solid var(--border-light)',
                opacity: isLocked ? 0.5 : 1,
                pointerEvents: isLocked ? 'none' : 'auto',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 'var(--spacing-md)',
                  paddingBottom: 'var(--spacing-sm)',
                  borderBottom: '1px solid var(--border-light)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>
                    Task #{task.taskNumber}
                  </span>
                  {isCurrent && !isCompleted && (
                    <span
                      style={{
                        background: 'var(--text-primary)',
                        color: 'var(--text-white)',
                        fontSize: '0.7rem',
                        padding: '0.25rem 0.5rem',
                        borderRadius: 'var(--radius-full)',
                      }}
                    >
                      Current
                    </span>
                  )}
                </div>
                {isCompleted && <span style={{ fontSize: '1.5rem' }}>✓</span>}
                {isLocked && <span style={{ fontSize: '1.5rem' }}>🔒</span>}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--spacing-sm)',
                  marginBottom: 'var(--spacing-md)',
                }}
              >
                {(task.products || []).map((product) => (
                  <div
                    key={product.id}
                    style={{
                      display: 'flex',
                      gap: 'var(--spacing-md)',
                      alignItems: 'center',
                      padding: 'var(--spacing-sm)',
                      background: 'var(--bg-hover)',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <div
                      style={{
                        flexShrink: 0,
                        width: 60,
                        height: 60,
                        borderRadius: 'var(--radius-md)',
                        overflow: 'hidden',
                        background: 'var(--bg-main)',
                      }}
                    >
                      <TaskProductImage
                        productId={product.id}
                        imageUrl={product.image}
                        hasImage={product.hasImage}
                        name={product.name}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p
                        style={{
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          margin: '0 0 0.25rem 0',
                          fontSize: '0.875rem',
                        }}
                      >
                        {product.name}
                      </p>
                      <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.75rem' }}>
                        ${Number(product.unitPrice).toFixed(2)} × {product.quantity || 1}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--spacing-sm)',
                  marginBottom: 'var(--spacing-md)',
                  paddingTop: 'var(--spacing-md)',
                  borderTop: '1px solid var(--border-light)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Order Amount:
                  </span>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    ${Number(task.orderAmount).toFixed(2)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Commission:
                  </span>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-success)' }}>
                    +${Number(task.commission).toFixed(2)}
                  </span>
                </div>
              </div>

              {!isLocked && !isCompleted && (
                <div>
                  {isGrabbed && (
                    <button
                      onClick={() => handleSubmit(task.id)}
                      disabled={submitting}
                      style={{
                        width: '100%',
                        padding: 'var(--spacing-md)',
                        background: 'var(--text-primary)',
                        color: 'var(--text-white)',
                        border: 'none',
                        borderRadius: 'var(--radius-md)',
                        fontWeight: 700,
                        fontSize: '1rem',
                        cursor: submitting ? 'not-allowed' : 'pointer',
                        opacity: submitting ? 0.6 : 1,
                      }}
                    >
                      {submitting ? 'Submitting...' : 'Submit Order'}
                    </button>
                  )}

                  {isRechargeRequired && (
                    <div>
                      <p
                        style={{
                          fontSize: '0.875rem',
                          color: 'var(--text-secondary)',
                          textAlign: 'center',
                        }}
                      >
                        Shortfall: ${Number(task.rechargeShortfall || 0).toFixed(2)}
                      </p>
                      <button
                        onClick={() => router.push('/recharge')}
                        style={{
                          width: '100%',
                          marginTop: 'var(--spacing-sm)',
                          padding: 'var(--spacing-md)',
                          background: 'var(--color-warning-dark)',
                          color: 'var(--text-white)',
                          border: 'none',
                          borderRadius: 'var(--radius-md)',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Recharge Now
                      </button>
                    </div>
                  )}

                  {task.status === 'available' && isCurrent && (
                    <p
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-secondary)',
                        textAlign: 'center',
                        margin: 0,
                      }}
                    >
                      Use Grab button above first
                    </p>
                  )}
                </div>
              )}

              {isCompleted && (
                <div
                  style={{
                    padding: 'var(--spacing-md)',
                    background: 'var(--color-success)',
                    color: 'var(--text-white)',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'center',
                    fontWeight: 600,
                  }}
                >
                  ✓ Completed — balance updated
                </div>
              )}
            </div>
          )
        })}
      </div>

      <BottomNavbar />
    </div>
  )
}
