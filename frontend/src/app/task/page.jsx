'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import BottomNavbar from '@/components/BottomNavbar'

export default function TaskPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, status } = useSession()
  
  // Get platform info from URL
  const platformName = searchParams.get('platform') || 'Amazon'
  const vipLevel = searchParams.get('vipLevel') || 'VIP 1'
  
  // Get user data from session
  const userBalance = session?.user?.balance || 0
  const userName = session?.user?.name || 'User'
  
  // State management
  const [currentDay, setCurrentDay] = useState(1)
  const [balance, setBalance] = useState(0)
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0)
  
  // Update balance when session changes
  useEffect(() => {
    if (session?.user?.balance) {
      setBalance(session.user.balance)
    }
  }, [session])
  
  // Generate 25 tasks with mock data
  const [tasks, setTasks] = useState([
    // Task 1 - Available
    {
      id: 1,
      taskNumber: 1,
      type: 'single',
      status: 'available',
      products: [
        {
          id: 1,
          name: 'Wireless Mouse',
          image: '/placeholder-product.jpg',
          unitPrice: 25.99,
          quantity: 1
        }
      ],
      orderAmount: 25.99,
      commission: 1.04,
      rechargeRequired: false,
      rechargeShortfall: 0
    },
    // Task 2 - Locked
    {
      id: 2,
      taskNumber: 2,
      type: 'single',
      status: 'locked',
      products: [
        {
          id: 2,
          name: 'USB Cable',
          image: '/placeholder-product.jpg',
          unitPrice: 12.99,
          quantity: 1
        }
      ],
      orderAmount: 12.99,
      commission: 0.52,
      rechargeRequired: false,
      rechargeShortfall: 0
    },
    // Task 3 - Locked (Combo Order)
    {
      id: 3,
      taskNumber: 3,
      type: 'combo',
      status: 'locked',
      products: [
        {
          id: 3,
          name: 'Keyboard',
          image: '/placeholder-product.jpg',
          unitPrice: 45.99,
          quantity: 1
        },
        {
          id: 4,
          name: 'Mouse Pad',
          image: '/placeholder-product.jpg',
          unitPrice: 15.99,
          quantity: 2
        }
      ],
      orderAmount: 77.97,
      commission: 3.12,
      rechargeRequired: false,
      rechargeShortfall: 0
    },
    // Task 4 - Locked (Recharge Required)
    {
      id: 4,
      taskNumber: 4,
      type: 'single',
      status: 'locked',
      products: [
        {
          id: 5,
          name: 'Gaming Headset',
          image: '/placeholder-product.jpg',
          unitPrice: 89.99,
          quantity: 1
        }
      ],
      orderAmount: 89.99,
      commission: 3.60,
      rechargeRequired: true,
      rechargeShortfall: 59.99
    },
    // Generate remaining 21 tasks
    ...Array.from({ length: 21 }, (_, i) => ({
      id: i + 5,
      taskNumber: i + 5,
      type: i % 3 === 0 ? 'combo' : 'single',
      status: 'locked',
      products: i % 3 === 0 ? [
        {
          id: (i + 5) * 10,
          name: `Product ${i + 5}A`,
          image: '/placeholder-product.jpg',
          unitPrice: 20 + (i * 2),
          quantity: 1
        },
        {
          id: (i + 5) * 10 + 1,
          name: `Product ${i + 5}B`,
          image: '/placeholder-product.jpg',
          unitPrice: 15 + i,
          quantity: 2
        }
      ] : [
        {
          id: (i + 5) * 10,
          name: `Product ${i + 5}`,
          image: '/placeholder-product.jpg',
          unitPrice: 30 + (i * 3),
          quantity: 1
        }
      ],
      orderAmount: i % 3 === 0 ? (20 + (i * 2)) + ((15 + i) * 2) : 30 + (i * 3),
      commission: i % 3 === 0 ? ((20 + (i * 2)) + ((15 + i) * 2)) * 0.04 : (30 + (i * 3)) * 0.04,
      rechargeRequired: i % 7 === 0,
      rechargeShortfall: i % 7 === 0 ? 50 + (i * 5) : 0
    }))
  ])

  // Calculate completed tasks
  const completedTasks = tasks.filter(task => task.status === 'completed').length
  const progressPercentage = (completedTasks / 25) * 100

  // Check if day is complete
  const isDayComplete = completedTasks === 25

  // Handle Grab button click
  const handleGrab = (taskId) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        // Check if balance is sufficient
        if (balance < task.orderAmount) {
          return { ...task, status: 'recharge_required' }
        }
        return { ...task, status: 'grabbed' }
      }
      return task
    }))
  }

  // Handle Submit Order button click
  const handleSubmit = (taskId) => {
    const task = tasks.find(t => t.id === taskId)
    if (!task) return

    // Deduct order amount and add commission
    const newBalance = balance - task.orderAmount + task.commission
    setBalance(newBalance)

    // Mark task as completed
    setTasks(tasks.map((t, index) => {
      if (t.id === taskId) {
        return { ...t, status: 'completed' }
      }
      // Unlock next task
      if (index === tasks.findIndex(task => task.id === taskId) + 1) {
        return { ...t, status: 'available' }
      }
      return t
    }))

    // Update current task index
    setCurrentTaskIndex(currentTaskIndex + 1)
  }

  // Handle Recharge button click
  const handleRecharge = () => {
    router.push('/recharge')
  }

  // Handle back button
  const handleBack = () => {
    router.push('/grab')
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
            {balance.toFixed(4)} USDT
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
              {balance.toFixed(2)} USDT
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-white)', opacity: 0.7 }}>
              Today's tasks
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-white)' }}>
              0 USDT
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-white)', opacity: 0.7 }}>
              Today's commission
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-white)' }}>
              0 USDT
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-white)', opacity: 0.7 }}>
              Yesterday's team commission
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-white)' }}>
              0 USDT
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-white)', opacity: 0.7 }}>
              Money frozen in accounts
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
            1: 4% of the amount of completed transactions earned.
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            2: The system sends tasks randomly. Complete them as soon as possible after matching them, so as to avoid hanging all the time.
          </div>
        </div>
      </div>

      {/* Day Complete Banner */}
      {isDayComplete && (
        <div style={{ 
          background: 'var(--color-warning-dark)', 
          color: 'var(--text-white)',
          padding: 'var(--spacing-lg)',
          textAlign: 'center',
          fontWeight: 700,
          fontSize: '1rem'
        }}>
          Day {currentDay} Complete! Day {currentDay + 1} is now unlocked.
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
                      style={{
                        width: '100%',
                        padding: 'var(--spacing-md)',
                        background: 'var(--text-primary)',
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
                      Submit Order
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
