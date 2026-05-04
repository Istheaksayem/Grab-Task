'use client'

import BalanceCard from '@/components/BalanceCard'
import QuickActions from '@/components/QuickActions'
import TransactionList from '@/components/TransactionList'
import BottomNavbar from '@/components/BottomNavbar'

export default function HomePage() {
  // Sample data for recharge transactions
  const rechargeTransactions = [
    {
      id: 1,
      amount: '500.00',
      date: '2026-05-04T10:30:00',
      status: 'completed',
    },
    {
      id: 2,
      amount: '1,000.00',
      date: '2026-05-03T15:45:00',
      status: 'completed',
    },
    {
      id: 3,
      amount: '250.00',
      date: '2026-05-02T09:20:00',
      status: 'pending',
    },
  ]

  // Sample data for withdrawal transactions
  const withdrawalTransactions = [
    {
      id: 1,
      amount: '300.00',
      date: '2026-05-04T14:15:00',
      status: 'completed',
    },
    {
      id: 2,
      amount: '150.00',
      date: '2026-05-03T11:30:00',
      status: 'pending',
    },
    {
      id: 3,
      amount: '500.00',
      date: '2026-05-01T16:45:00',
      status: 'failed',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Main Content Container */}
      <div className="max-w-screen-xl mx-auto px-4 py-6 space-y-6">
        {/* Balance Card */}
        <BalanceCard />

        {/* Quick Actions Grid */}
        <QuickActions />

        {/* Transaction Lists - Side by Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TransactionList
            title="Recharge List"
            transactions={rechargeTransactions}
            type="recharge"
          />
          <TransactionList
            title="Withdrawal List"
            transactions={withdrawalTransactions}
            type="withdrawal"
          />
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavbar />
    </div>
  )
}
