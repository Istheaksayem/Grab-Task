'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import BottomNavbar from '@/components/BottomNavbar'
import UserHeader from '@/components/UserHeader'
import ActionGrid from '@/components/ActionGrid'
import InfoCard from '@/components/InfoCard'
import { Crown, Gift } from 'lucide-react'

export default function UserPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  // Redirect if not authenticated
  if (status === 'unauthenticated') {
    router.push('/login')
    return null
  }

  // Loading state
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-main)' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Real user data from session
  const userData = {
    username: session?.user?.name || session?.user?.email?.split('@')[0] || 'User',
    userId: session?.user?.id || 'N/A',
    avatar: null,
    isVip: session?.user?.vipTier !== 'Regular',
    vipLevel: session?.user?.vipTier === 'VIP 1' ? 1 : 
              session?.user?.vipTier === 'VIP 2' ? 2 : 
              session?.user?.vipTier === 'VIP 3' ? 3 : 0,
    inviteCode: 'GRAB2024XYZ', // You can add this to user schema later
    creditScore: 850, // You can add this to user schema later
    availableBalance: (session?.user?.balance || 0).toFixed(2),
    frozenAmount: '0.00', // You can add this to user schema later
  }

  return (
    <div className="min-h-screen pb-24" style={{ background: 'var(--bg-main)' }}>
      <div className="max-w-screen-xl mx-auto px-4 py-6 space-y-6">
        {/* User Header Card */}
        <UserHeader user={userData} />

        {/* Action Grid Menu */}
        <div>
          <h2 className="text-lg font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Quick Actions
          </h2>
          <ActionGrid />
        </div>

        {/* Info Cards Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            More Services
          </h2>

          <InfoCard
            icon={Crown}
            title="VIP Benefits"
            subtitle="Unlock exclusive rewards and higher commission rates"
            href="/vip-benefits"
            iconBgColor="bg-gradient-warning"
            iconColor="text-white"
          />

          <InfoCard
            icon={Gift}
            title="Referral Program"
            subtitle="Invite friends and earn bonus commissions"
            href="/referral"
            iconBgColor="bg-gradient-success"
            iconColor="text-white"
          />
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavbar />
    </div>
  )
}
