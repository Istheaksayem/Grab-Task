'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ChevronLeft } from 'lucide-react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function TaskPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, status, update } = useSession()

  const platformName = searchParams.get('platform') || 'Amazon'
  const vipLevelParam = searchParams.get('vipLevel') || ''

  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState([])
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0)
  const [completedCount, setCompletedCount] = useState(0)
  const [totalCommissionEarned, setTotalCommissionEarned] = useState(0)
  const [balance, setBalance] = useState(0)
  const [commissionRate, setCommissionRate] = useState(4)
  const [lockedInOrders, setLockedInOrders] = useState(0)
  
  const [grabbing, setGrabbing] = useState(false)

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams()
    params.set('platform', platformName)
    if (vipLevelParam) params.set('vipLevel', vipLevelParam)
    return params.toString()
  }, [platformName, vipLevelParam])

  const fetchTasks = useCallback(async () => {
    if (!session?.user?.id) return

    try {
      setLoading(true)
      const res = await fetch(
        `${API_URL}/api/tasks/${session.user.id}?${buildQuery()}`
      )
      const json = await res.json()

      if (json.success) {
        const data = json.data
        setTasks(data.tasks || [])
        setCurrentTaskIndex(data.currentTaskIndex ?? 0)
        setCompletedCount(data.completedCount ?? 0)
        setTotalCommissionEarned(data.totalCommissionEarned ?? 0)
        setBalance(data.balance ?? 0)
        setLockedInOrders(data.lockedInOrders ?? 0)
        setCommissionRate(data.commissionRate ?? 4)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [session?.user?.id, buildQuery])

  useEffect(() => {
    if (session?.user?.id) {
      fetchTasks()
    }
  }, [session?.user?.id, fetchTasks])

  const handleGrab = async () => {
    if (grabbing) return
    const currentTask = tasks[currentTaskIndex]
    
    if (!currentTask) {
      alert("No available tasks.")
      return
    }

    if (currentTask.status === 'grabbed') {
      // If already grabbed, try to submit it
      handleSubmit(currentTask.id)
      return
    }

    if (currentTask.status !== 'available') {
      alert("Current task is not available to grab.")
      return
    }

    try {
      setGrabbing(true)
      const res = await fetch(
        `${API_URL}/api/tasks/${session.user.id}/grab/${currentTask.id}?${buildQuery()}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' } }
      )
      const json = await res.json()

      if (json.success) {
        // Successfully grabbed, now we should submit it automatically or show a popup
        // For now, let's just refresh the state and show a success message
        fetchTasks()
        alert('Order grabbed successfully! Click again to submit.')
      } else {
        alert(json.message || 'Failed to grab order')
      }
    } catch (err) {
      alert(err.message || 'Failed to grab order')
    } finally {
      setGrabbing(false)
    }
  }

  const handleSubmit = async (taskId) => {
    try {
      setGrabbing(true)
      const res = await fetch(
        `${API_URL}/api/tasks/${session.user.id}/submit/${taskId}?${buildQuery()}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' } }
      )
      const json = await res.json()

      if (json.success) {
        fetchTasks()
        await update({
          ...session,
          user: { ...session.user, balance: json.data.balance },
        })
        alert('Order submitted successfully!')
      } else {
        alert(json.message || 'Failed to submit order')
      }
    } catch (err) {
      alert(err.message || 'Failed to submit order')
    } finally {
      setGrabbing(false)
    }
  }

  if (status === 'loading' || loading) {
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

  const isDayComplete = tasks.length > 0 && completedCount === tasks.length
  const currentTask = tasks[currentTaskIndex]
  const buttonText = isDayComplete
    ? 'All tasks completed'
    : currentTask?.status === 'grabbed'
      ? 'Submit Order'
      : grabbing
        ? 'Processing...'
        : 'Grab the order immediately'

  return (
    <div className="min-h-screen font-sans" style={{ background: 'var(--bg-main)' }}>
      {/* Header Area */}
      <div className="bg-gradient-primary text-white pb-16">
        {/* Navbar */}
        <div className="flex items-center justify-between p-4 relative">
          <button 
            onClick={() => router.push('/grab')} 
            className="p-1 z-10 hover:bg-white/10 rounded-full transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="absolute left-0 right-0 text-center text-lg font-semibold">
            {platformName}
          </div>
          <div className="w-6 z-10" /> {/* Empty spacer for alignment */}
        </div>

        {/* Balance Area */}
        <div className="px-6 pt-4 pb-12">
          <div className="text-sm opacity-90 mb-1">Account Balance:</div>
          <div className="text-3xl font-bold">
            {Number(balance || session?.user?.balance || 0).toFixed(4)} USDT
          </div>
        </div>
      </div>

      {/* Main Content Area (Overlapping Header) */}
      <div className="px-4 -mt-12">
        {/* Stats Card */}
        <div className="card mb-8">
          <div className="grid grid-cols-2 gap-y-8 text-center">
            
            {/* Stat 1 */}
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{completedCount}</span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Today's Times</span>
            </div>

            {/* Stat 2 */}
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{totalCommissionEarned.toFixed(4)}USDT</span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Today's commission</span>
            </div>

            {/* Stat 3 */}
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                {currentTask?.rechargeShortfall ? currentTask.rechargeShortfall.toFixed(4) : '0'}USDT
              </span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Cash gap between tasks</span>
            </div>

            {/* Stat 4 */}
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>0USDT</span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Yesterday's buy commission</span>
            </div>

            {/* Stat 5 */}
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>0USDT</span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Yesterday's team commission</span>
            </div>

            {/* Stat 6 */}
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{lockedInOrders.toFixed(4)}USDT</span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Money frozen in accounts</span>
            </div>

          </div>
        </div>

        {/* Grab Button */}
        <div className="flex justify-center mb-10">
          <button
            onClick={handleGrab}
            disabled={isDayComplete || grabbing}
            className={`w-full max-w-sm py-4 px-6 rounded-full text-white text-lg font-medium transition-all shadow-md ${
              isDayComplete || grabbing
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-primary hover:opacity-90'
            }`}
          >
            {buttonText}
          </button>
        </div>

        {/* Hints */}
        <div className="px-2 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          <div className="mb-1">Hint:</div>
          <div>1: {commissionRate}% of the amount of completed transactions earned.</div>
          <div>2: The system sends tasks randomly. Complete them as soon as possible after matching them, so as to avoid hanging all the time.</div>
        </div>
      </div>
    </div>
  )
}
