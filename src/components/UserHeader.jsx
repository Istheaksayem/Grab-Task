'use client'

import { Copy, Star, RefreshCw } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

export default function UserHeader({ user }) {
  const [copied, setCopied] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const { data: session, update } = useSession()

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

  const handleCopyInviteCode = () => {
    navigator.clipboard.writeText(user.inviteCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-gradient-primary rounded-3xl p-6 text-white shadow-xl">
      {/* User Info Section */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="relative">
            <img
              src={user.avatar || '/default-avatar.png'}
              alt={user.username}
              className="w-16 h-16 rounded-full border-4 border-white/30"
              onError={(e) => {
                e.target.src = 'https://ui-avatars.com/api/?name=' + user.username + '&background=random'
              }}
            />
            {user.isVip && (
              <div className="absolute -bottom-1 -right-1 bg-gradient-warning rounded-full p-1">
                <Star className="w-4 h-4 text-white fill-white" />
              </div>
            )}
          </div>

          {/* Username & VIP Badge */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xl font-bold">{user.username}</h2>
              {user.isVip && (
                <span className="badge-warning text-xs px-2 py-1">
                  VIP {user.vipLevel}
                </span>
              )}
            </div>
            <p className="text-sm opacity-90">ID: {user.userId}</p>
          </div>
        </div>

        {/* Credit Score */}
        <div className="text-right">
          <p className="text-xs opacity-75 mb-1">Credit Score</p>
          <p className="text-2xl font-bold">{user.creditScore}</p>
        </div>
      </div>

      {/* Invitation Code */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs opacity-75 mb-1">Invitation Code</p>
            <p className="text-lg font-semibold">{user.inviteCode}</p>
          </div>
          <button
            onClick={handleCopyInviteCode}
            className="bg-white/20 hover:bg-white/30 rounded-lg p-2 transition-all"
          >
            <Copy className="w-5 h-5" />
          </button>
        </div>
        {copied && (
          <p className="text-xs text-green-300 mt-2 animate-fade-in">
            ✓ Copied to clipboard!
          </p>
        )}
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        {/* Available Balance */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs opacity-75">Available Balance</p>
            <button
              onClick={refreshBalance}
              disabled={refreshing}
              className="p-1 hover:bg-white/10 rounded-lg transition-all"
              title="Refresh balance"
            >
              <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            </button>
          </div>
          <p className="text-xl font-bold">${user.availableBalance}</p>
          <p className="text-xs opacity-75 mt-1">≈ {user.availableBalance} USDT</p>
        </div>

        {/* Frozen Amount */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <p className="text-xs opacity-75 mb-1">Frozen Amount</p>
          <p className="text-xl font-bold">${user.frozenAmount}</p>
          <p className="text-xs opacity-75 mt-1">≈ {user.frozenAmount} USDT</p>
        </div>
      </div>
    </div>
  )
}
