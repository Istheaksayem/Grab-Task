'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { TrendingUp, ShoppingBag, RefreshCw } from 'lucide-react'

export default function BalanceCard() {
  const { data: session, update } = useSession()
  const [refreshing, setRefreshing] = useState(false)
  
  const balance = session?.user?.balance || 0

  // Auto-refresh balance every 10 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      await refreshBalance()
    }, 10000) // 10 seconds

    return () => clearInterval(interval)
  }, [])

  const refreshBalance = async () => {
    try {
      setRefreshing(true)
      
      // Fetch updated user data
      const response = await fetch('/api/auth/update-session', {
        method: 'POST',
      })
      
      const result = await response.json()
      
      if (result.success) {
        // Update session with new data
        await update({
          ...session,
          user: {
            ...session?.user,
            ...result.user
          }
        })
      }
    } catch (error) {
      console.error('Failed to refresh balance:', error)
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <div className="bg-gradient-to-r from-purple-600 via-purple-500 to-blue-600 rounded-3xl p-6 text-white shadow-xl">
      {/* Available Balance */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm opacity-90">Available Balance</p>
          <button
            onClick={refreshBalance}
            disabled={refreshing}
            className="p-1 hover:bg-white/10 rounded-lg transition-all"
            title="Refresh balance"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>
        <h1 className="text-4xl font-bold tracking-tight">${balance.toFixed(2)}</h1>
        <p className="text-xs opacity-75 mt-1">≈ {balance.toFixed(2)} USDT</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Today's Commission */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <span className="text-xs opacity-90">Today's Commission</span>
          </div>
          <p className="text-2xl font-bold">$0.00</p>
          <p className="text-xs opacity-75 mt-1">Start completing orders</p>
        </div>

        {/* Completed Orders */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <span className="text-xs opacity-90">Completed Orders</span>
          </div>
          <p className="text-2xl font-bold">0</p>
          <p className="text-xs opacity-75 mt-1">No pending orders</p>
        </div>
      </div>
    </div>
  )
}
