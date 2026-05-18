'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import BottomNavbar from '@/components/BottomNavbar'

export default function TaskPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, status, update } = useSession()
  
  // Get platform info from URL
  const platformName = searchParams.get('platform') || 'Amazon'
  
  // State management
  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState([])
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0)
  const [completedCount, setCompletedCount] = useState(0)
  const [totalCommissionEarned, setTotalCommissionEarned] = useState(0)
  const [userBalance, setUserBalance] = useState(0)
  const [vipTier, setVipTier] = useState('VIP 1')
  const [submitting, setSubmitting] = useState(false)

  // Fetch tasks when component mounts
  useEffect(() => {
    if (session?.user?.id) {
      fetchTasks()
    }
  }, [session])

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const vipLevelParam = searchParams.get('vipLevel') || ''
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tasks/${session.user.id}?vipLevel=${encodeURIComponent(vipLevelParam)}`
      )
      const data = await response.json()
      
      if (data.success) {
        setTasks(data.data.tasks)
        setCurrentTaskIndex(data.data.currentTaskIndex)
        setCompletedCount(data.data.completedCount)
        setTotalCommissionEarned(data.data.totalCommissionEarned)
        setUserBalance(data.data.userBalance)
        setVipTier(data.data.vipTier)
      } else {
        console.error('Failed to fetch tasks:', data.message)
      }
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  // Calculate progress
  const progressPercentage = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0
  const isDayComplete = tasks.length > 0 && completedCount === tasks.length

  // Handle Grab button click
  const handleGrab = async (taskId) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tasks/${session.user.id}/grab/${taskId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )
      const data = await response.json()
      
      if (data.success) {
        // Update task status locally
        setTasks(tasks.map(task => 
          task.id === taskId ? { ...task, status: 'grabbed' } : task
        ))
      } else {
        if (data.rechargeRequired) {
          // Update task to show recharge required
          setTasks(tasks.map(task => 
            task.id === taskId 
              ? { ...task, status: 'recharge_required', rechargeShortfall: data.shortfall } 
              : task
          ))
        }
        alert(data.message)
      }
    } catch (error) {
      console.error('Error grabbing task:', error)
      alert('Failed to grab task')
    }
  }

  // Handle Submit Order button click
  const handleSubmit = async (taskId) => {
    if (submitting) return
    
    try {
      setSubmitting(true)
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tasks/${session.user.id}/submit/${taskId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )
      const data = await response.json()
      
      if (data.success) {
        // Update local state
        setUserBalance(data.data.newBalance)
        setCompletedCount(data.data.completedCount)
        setTotalCommissionEarned(prev => prev + data.data.commission)
        
        // Update session balance
        await update({
          ...session,
          user: {
            ...session.user,
            balance: data.data.newBalance
          }
        })
        
        // Refresh tasks to get updated statuses
        await fetchTasks()
        
        if (data.data.isLastTask) {
          alert(`🎉 Congratulations! You have completed all ${tasks.length} tasks for today!`)
        }
      } else {
        alert(data.message)
      }
    } catch (error) {
      console.error('Error submitting task:', error)
      alert('Failed to submit task')
    } finally {
      setSubmitting(false)
    }
  }

  // Handle Recharge button click
  const handleRecharge = () => {
    router.push('/recharge')
  }

  // Handle back button
  const handleBack = () => {
    router.push('/grab')
  }

  if (status === 'loading' || loading) {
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

  if (!session) {
    router.push('/login')
    return null
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'var(--bg-main)', 
      paddingBottom: '6rem' 
    }}>
      {/* Header with Platform Name */}
      <div style={{ 
        background: 'var(--text-primary)', 
        padding: 'var(--spacing-lg)', 
        boxShadow: 'var(--shadow-sm)',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        {/* Back Button and Platform Name */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center',
          gap: 'var(--spacing-md)',
          marginBottom: 'var(--spacing-md)'
        }}>
          <button
            onClick={handleBack}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-white)',
              fontSize: '1.5rem',
              cursor: 'pointer',
              padding: 0,
              display: 'flex',
              alignItems: 'center'
            }}
          >
            ←
          </button>
          <h1 style={{ 
            fontSize: '1.5rem', 
            fontWeight: 700, 
            color: 'var(--text-white)', 
            margin: 0,
            flex: 1,
            textAlign: 'center'
          }}>
            {platformName}
          </h1>
          <div style={{ width: '1.5rem' }} /> {/* Spacer for centering */}
        </div>

        {/* Account Balance */}
        <div style={{ 
          textAlign: 'center',
          marginBottom: 'var(--spacing-sm)'
        }}>
          <div style={{ 
            fontSize: '0.875rem', 
            color: 'var(--text-white)',
            opacity: 0.8,
            marginBottom: '0.25rem'
          }}>
            Account Balance:
          </div>
          <div style={{ 
            fontSize: '1.75rem', 
            fontWeight: 700, 
            color: 'var(--text-white)'
          }}>
            {userBalance.toFixed(4)} USDT
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 'var(--spacing-md)',
          background: 'rgba(255, 255, 255, 0.1)',
          padding: 'var(--spacing-md)',
          borderRadius: 'var(--radius-md)'
        }}>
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
              Today's commission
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

      {/* Grab Button */}
      <div style={{ 
        padding: 'var(--spacing-lg)',
        background: 'var(--bg-card)'
      }}>
        <button
          onClick={() => handleGrab(tasks[currentTaskIndex]?.id)}
          disabled={tasks[currentTaskIndex]?.status !== 'available'}
          style={{
            width: '100%',
            padding: 'var(--spacing-lg)',
            background: tasks[currentTaskIndex]?.status === 'available' 
              ? 'var(--text-primary)' 
              : 'var(--bg-hover)',
            color: 'var(--text-white)',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            fontWeight: 700,
            fontSize: '1.125rem',
            cursor: tasks[currentTaskIndex]?.status === 'available' ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s ease'
          }}
        >
          Grab the order immediately
        </button>

        {/* Hint Section */}
        <div style={{ 
          marginTop: 'var(--spacing-md)',
          padding: 'var(--spacing-md)',
          background: 'var(--bg-hover)',
          borderRadius: 'var(--radius-md)'
        }}>
          <div style={{ 
            fontSize: '0.875rem', 
            fontWeight: 600, 
            color: 'var(--text-primary)',
            marginBottom: 'var(--spacing-xs)'
          }}>
            Hint:
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            1: Commission is earned based on your VIP tier rate.
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            2: Complete tasks sequentially. Each completed task unlocks the next one.
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            3: Some combo orders may require recharge if they exceed your current balance.
          </div>
        </div>
      </div>

      {/* Day Complete Banner */}
      {isDayComplete && (
        <div style={{ 
          background: 'var(--color-success)', 
          color: 'var(--text-white)',
          padding: 'var(--spacing-lg)',
          textAlign: 'center',
          fontWeight: 700,
          fontSize: '1rem'
        }}>
          🎉 Day Complete! All tasks finished. Come back tomorrow for new tasks!
        </div>
      )}

      {/* Tasks List */}
      <div style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: 'var(--spacing-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-md)'
      }}>
        {tasks.map((task) => {
          const isLocked = task.status === 'locked'
          const isCompleted = task.status === 'completed'
          const isCombo = task.type === 'combo'
          const isRechargeRequired = task.status === 'recharge_required'

          return (
            <div
              key={task.id}
              style={{
                background: isCompleted 
                  ? 'var(--bg-hover)' 
                  : isCombo 
                  ? 'var(--bg-card)' 
                  : 'var(--bg-card)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--spacing-lg)',
                boxShadow: 'var(--shadow-sm)',
                border: isCompleted 
                  ? '2px solid var(--color-success)' 
                  : isCombo
                  ? '2px solid var(--color-secondary)'
                  : '1px solid var(--border-light)',
                opacity: isLocked ? 0.5 : 1,
                pointerEvents: isLocked ? 'none' : 'auto',
                position: 'relative'
              }}
            >
              {/* Task Header */}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: 'var(--spacing-md)',
                paddingBottom: 'var(--spacing-sm)',
                borderBottom: '1px solid var(--border-light)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                  <span style={{ 
                    fontWeight: 700, 
                    fontSize: '1rem', 
                    color: 'var(--text-primary)' 
                  }}>
                    Task #{task.taskNumber}
                  </span>
                  <span style={{
                    background: isCombo ? 'var(--color-secondary)' : 'var(--color-primary)',
                    color: 'var(--text-white)',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    padding: '0.25rem 0.5rem',
                    borderRadius: 'var(--radius-full)'
                  }}>
                    {isCombo ? 'Combo Order' : 'Single Order'}
                  </span>
                  {task.rechargeRequired && !isCompleted && (
                    <span style={{
                      background: 'var(--color-warning-dark)',
                      color: 'var(--text-white)',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      padding: '0.25rem 0.5rem',
                      borderRadius: 'var(--radius-full)'
                    }}>
                      Recharge May Be Required
                    </span>
                  )}
                </div>
                {isCompleted && (
                  <span style={{ fontSize: '1.5rem' }}>✓</span>
                )}
                {isLocked && (
                  <span style={{ fontSize: '1.5rem' }}>🔒</span>
                )}
              </div>

              {/* Products */}
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: 'var(--spacing-sm)',
                marginBottom: 'var(--spacing-md)'
              }}>
                {task.products.map((product) => (
                  <div 
                    key={product.id}
                    style={{ 
                      display: 'flex', 
                      gap: 'var(--spacing-md)', 
                      alignItems: 'center',
                      padding: 'var(--spacing-sm)',
                      background: 'var(--bg-hover)',
                      borderRadius: 'var(--radius-md)'
                    }}
                  >
                    <div style={{ 
                      flexShrink: 0, 
                      width: '60px', 
                      height: '60px', 
                      borderRadius: 'var(--radius-md)', 
                      overflow: 'hidden', 
                      background: 'var(--bg-main)' 
                    }}>
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={60}
                        height={60}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="60" height="60"%3E%3Crect fill="%23ddd" width="60" height="60"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999"%3ENo Image%3C/text%3E%3C/svg%3E'
                        }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ 
                        fontWeight: 600, 
                        color: 'var(--text-primary)', 
                        margin: '0 0 0.25rem 0', 
                        fontSize: '0.875rem' 
                      }}>
                        {product.name}
                      </p>
                      <p style={{ 
                        color: 'var(--text-secondary)', 
                        margin: 0, 
                        fontSize: '0.75rem' 
                      }}>
                        ${product.unitPrice.toFixed(2)} × {product.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Details */}
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: 'var(--spacing-sm)',
                marginBottom: 'var(--spacing-md)',
                paddingTop: 'var(--spacing-md)',
                borderTop: '1px solid var(--border-light)'
              }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center' 
                }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Order Amount:
                  </span>
                  <span style={{ 
                    fontSize: '0.875rem', 
                    fontWeight: 600, 
                    color: 'var(--text-primary)' 
                  }}>
                    ${task.orderAmount.toFixed(2)}
                  </span>
                </div>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center' 
                }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Commission:
                  </span>
                  <span style={{ 
                    fontSize: '0.875rem', 
                    fontWeight: 600, 
                    color: 'var(--color-success)' 
                  }}>
                    +${task.commission.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              {!isLocked && !isCompleted && (
                <div>
                  {task.status === 'grabbed' && (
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
                        transition: 'all 0.2s ease',
                        opacity: submitting ? 0.6 : 1
                      }}
                      onMouseEnter={(e) => {
                        if (!submitting) {
                          e.target.style.opacity = '0.9'
                          e.target.style.transform = 'translateY(-1px)'
                          e.target.style.boxShadow = 'var(--shadow-md)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!submitting) {
                          e.target.style.opacity = '1'
                          e.target.style.transform = 'translateY(0)'
                          e.target.style.boxShadow = 'none'
                        }
                      }}
                    >
                      {submitting ? 'Submitting...' : 'Submit Order'}
                    </button>
                  )}

                  {isRechargeRequired && (
                    <div>
                      <div style={{ 
                        padding: 'var(--spacing-md)',
                        background: 'var(--bg-hover)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: 'var(--spacing-sm)',
                        textAlign: 'center'
                      }}>
                        <p style={{ 
                          fontSize: '0.875rem', 
                          color: 'var(--text-secondary)',
                          margin: '0 0 var(--spacing-sm) 0'
                        }}>
                          Please recharge first, then you can complete this order.
                        </p>
                        <p style={{ 
                          fontSize: '1rem', 
                          fontWeight: 700, 
                          color: 'var(--color-warning-dark)',
                          margin: 0
                        }}>
                          Shortfall: ${task.rechargeShortfall.toFixed(2)}
                        </p>
                      </div>
                      <button
                        onClick={handleRecharge}
                        style={{
                          width: '100%',
                          padding: 'var(--spacing-md)',
                          background: 'var(--color-warning-dark)',
                          color: 'var(--text-white)',
                          border: 'none',
                          borderRadius: 'var(--radius-md)',
                          fontWeight: 700,
                          fontSize: '1rem',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.opacity = '0.9'
                          e.target.style.transform = 'translateY(-1px)'
                          e.target.style.boxShadow = 'var(--shadow-md)'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.opacity = '1'
                          e.target.style.transform = 'translateY(0)'
                          e.target.style.boxShadow = 'none'
                        }}
                      >
                        Recharge Now
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Completed Message */}
              {isCompleted && (
                <div style={{ 
                  padding: 'var(--spacing-md)',
                  background: 'var(--color-success)',
                  color: 'var(--text-white)',
                  borderRadius: 'var(--radius-md)',
                  textAlign: 'center',
                  fontWeight: 600
                }}>
                  ✓ Task Completed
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
