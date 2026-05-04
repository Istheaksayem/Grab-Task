'use client'

import { TrendingUp, ShoppingBag } from 'lucide-react'

export default function BalanceCard() {
  return (
    <div className="bg-gradient-to-r from-purple-600 via-purple-500 to-blue-600 rounded-3xl p-6 text-white shadow-xl">
      {/* Available Balance */}
      <div className="mb-6">
        <p className="text-sm opacity-90 mb-2">Available Balance</p>
        <h1 className="text-4xl font-bold tracking-tight">$12,458.50</h1>
        <p className="text-xs opacity-75 mt-1">≈ 12,458.50 USDT</p>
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
          <p className="text-2xl font-bold">$245.80</p>
          <p className="text-xs opacity-75 mt-1">+12.5% from yesterday</p>
        </div>

        {/* Completed Orders */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <span className="text-xs opacity-90">Completed Orders</span>
          </div>
          <p className="text-2xl font-bold">48</p>
          <p className="text-xs opacity-75 mt-1">8 pending orders</p>
        </div>
      </div>
    </div>
  )
}
