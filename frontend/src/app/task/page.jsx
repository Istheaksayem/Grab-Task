'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ChevronLeft, CheckCircle, Package } from 'lucide-react'
import BottomNavbar from '@/components/BottomNavbar'
import Loading from '@/components/loading/page'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

function TaskContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, status, update } = useSession()

  const platform = searchParams.get('platform') || 'Platform'
  const vipLevel = searchParams.get('vipLevel') || 'VIP 1'

  const [loading, setLoading] = useState(true)
  const [taskData, setTaskData] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' })

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type })
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000)
  }

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.id) {
      fetchTasks()
    }
  }, [status, session?.user?.id])

  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API_URL}/api/tasks/${session.user.id}?vipLevel=${encodeURIComponent(vipLevel)}`)
      const data = await res.json()
      if (data.success) {
        setTaskData(data.data)
      } else {
        showToast(data.message || 'Failed to load tasks', 'error')
      }
    } catch (err) {
      console.error(err)
      showToast('Error loading tasks', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleGrab = async (taskId) => {
    setActionLoading(true)
    try {
      const res = await fetch(`${API_URL}/api/tasks/${session.user.id}/grab/${taskId}`, { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        showToast('Order grabbed successfully!', 'success')
        await fetchTasks()
      } else {
        showToast(data.message || 'Failed to grab order', 'error')
      }
    } catch (err) {
      console.error(err)
      showToast('Error grabbing order', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleSubmit = async (taskId) => {
    setActionLoading(true)
    try {
      const res = await fetch(`${API_URL}/api/tasks/${session.user.id}/submit/${taskId}`, { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        showToast('Order submitted successfully!', 'success')
        // Update user session balance if needed
        if (update) update()
        // Redirect to order page after short delay so toast is visible
        setTimeout(() => router.push('/order?tab=complete'), 1000)
      } else {
        showToast(data.message || 'Failed to submit order', 'error')
      }
    } catch (err) {
      console.error(err)
      showToast('Error submitting order', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  // if (status === 'loading' || loading) {
  //   return <Loading />
  // }

  if (status === 'unauthenticated') {
    router.push('/login')
    return null
  }

  return (
    <div className="min-h-screen font-sans pb-20 bg-[var(--bg-main)]">
      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300">
          <div className={`px-4 py-2 rounded-full shadow-lg text-sm font-medium ${toast.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
            }`}>
            {toast.message}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-primary text-white pb-12">
        <div className="flex items-center justify-between p-4 relative">
          <button onClick={() => router.push('/grab')} className="p-1 z-10 hover:bg-white/10 rounded-full transition-colors">
            <ChevronLeft size={24} />
          </button>
          <div className="absolute left-0 right-0 text-center text-lg font-semibold">
            {platform} Tasks
          </div>
          <div className="w-6 z-10" />
        </div>

        <div className="px-6 pt-2 pb-6">
          <div className="flex justify-between items-end">
            <div>
              <div className="text-sm opacity-90 mb-1">Available Balance</div>
              <div className="text-3xl font-bold">
                {Number(taskData?.availableBalance ?? taskData?.userBalance ?? 0).toFixed(4)} <span className="text-lg">USDT</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm opacity-90 mb-1">Commission Earned</div>
              <div className="text-xl font-semibold text-green-200">
                +{Number(taskData?.totalCommissionEarned || 0).toFixed(4)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="px-4 -mt-6">
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="card text-center py-4 rounded-xl bg-[var(--bg-card)] shadow-sm border border-[var(--border-light)]">
            <div className="text-sm text-[var(--text-secondary)] mb-1">Tasks Completed</div>
            <div className="text-xl font-bold text-[var(--text-primary)]">
              {taskData?.completedCount || 0} / {taskData?.tasks?.length || 0}
            </div>
          </div>
          <div className="card text-center py-4 rounded-xl bg-[var(--bg-card)] shadow-sm border border-[var(--border-light)]">
            <div className="text-sm text-[var(--text-secondary)] mb-1">VIP Level</div>
            <div className="text-xl font-bold text-purple-500">{vipLevel}</div>
          </div>
        </div>

        <h2 className="text-lg font-bold mb-4 text-[var(--text-primary)] px-1">Today's Tasks</h2>

        {/* Task List */}
        <div className="space-y-4">
          {(loading || status === 'loading') ? (
            /* Skeleton Loader */
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card p-4 rounded-xl bg-[var(--bg-card)] shadow-sm border border-[var(--border-light)] flex gap-4 animate-pulse">
                <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-lg flex-shrink-0"></div>
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                  </div>
                </div>
              </div>
            ))
          ) : taskData?.tasks?.map((task, index) => {
            const product = task.products?.[0] || {}
            return (
              <div key={task.id} className="card p-4 rounded-xl bg-[var(--bg-card)] shadow-sm border border-[var(--border-light)] relative overflow-hidden">
                {task.status === 'completed' && (
                  <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none">
                    <div className="absolute transform rotate-45 bg-green-500 text-white text-[10px] font-bold py-1 right-[-35px] top-[15px] w-[120px] text-center shadow-sm">
                      COMPLETED
                    </div>
                  </div>
                )}

                <div className="flex gap-4">
                  {/* Task Image */}
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-[var(--bg-hover)] flex-shrink-0 flex items-center justify-center border border-[var(--border-light)]">
                    {product.image && !product.image.includes('placeholder') ? (
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package size={32} className="text-[var(--text-secondary)] opacity-50" />
                    )}
                  </div>

                  {/* Task Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-semibold text-sm line-clamp-2 text-[var(--text-primary)] pr-6">
                          {product.name || 'Task Item'}
                        </h3>
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mb-2 flex justify-between">
                        <span>Amount: <strong className="text-[var(--text-primary)]">{task.orderAmount} USDT</strong></span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="text-sm">
                        <span className="text-[var(--text-secondary)] text-xs">Commission: </span>
                        <span className="text-green-500 font-bold">+{task.commission} USDT</span>
                      </div>

                      {/* Actions */}
                      <div>
                        {task.status === 'available' && (
                          <button
                            disabled={actionLoading}
                            onClick={() => handleGrab(task.id)}
                            className="px-4 py-1.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm"
                          >
                            Grab
                          </button>
                        )}
                        {task.status === 'grabbed' && (
                          <button
                            disabled={actionLoading}
                            onClick={() => handleSubmit(task.id)}
                            className="px-4 py-1.5 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-semibold rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity shadow-sm animate-pulse"
                          >
                            Submit
                          </button>
                        )}
                        {task.status === 'locked' && (
                          <button disabled className="px-4 py-1.5 bg-[var(--bg-hover)] text-[var(--text-secondary)] text-sm font-semibold rounded-lg">
                            Locked
                          </button>
                        )}
                        {task.status === 'completed' && (
                          <div className="flex items-center text-green-500 mr-2">
                            <CheckCircle size={20} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}

          {!loading && status !== 'loading' && (!taskData?.tasks || taskData.tasks.length === 0) && (
            <div className="text-center py-10 text-[var(--text-secondary)] bg-[var(--bg-card)] rounded-xl border border-[var(--border-light)]">
              <Package size={48} className="mx-auto mb-3 opacity-20" />
              <p>No tasks available for this VIP level.</p>
            </div>
          )}
        </div>
      </div>
      <BottomNavbar />
    </div>
  )
}

export default function TaskPage() {
  return (
    <Suspense fallback={<Loading />}>
      <TaskContent />
    </Suspense>
  )
}
