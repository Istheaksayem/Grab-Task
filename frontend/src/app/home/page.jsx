'use client'

import BalanceCard from '@/components/BalanceCard'
import QuickActions from '@/components/QuickActions'
import AutoScrollList from '@/components/AutoScrollList'
import BottomNavbar from '@/components/BottomNavbar'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Main Content Container */}
      <div className="max-w-screen-xl mx-auto px-4 py-6 space-y-6">
        {/* Balance Card */}
        <BalanceCard />

        {/* Quick Actions Grid */}
        <QuickActions />

        {/* Auto-Scrolling Withdrawal & Recharge List */}
        <AutoScrollList />
      </div>

      {/* Bottom Navigation */}
      <BottomNavbar />
    </div>
  )
}
