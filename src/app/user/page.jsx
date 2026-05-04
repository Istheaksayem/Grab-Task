'use client'

import BottomNavbar from '@/components/BottomNavbar'
import UserHeader from '@/components/UserHeader'
import ActionGrid from '@/components/ActionGrid'
import InfoCard from '@/components/InfoCard'
import { Crown, Gift } from 'lucide-react'

export default function UserPage() {
  // Sample user data
  const userData = {
    username: 'jenny@3656',
    userId: 'USR123456',
    avatar: null, // Will use default
    isVip: true,
    vipLevel: 3,
    inviteCode: 'GRAB2024XYZ',
    creditScore: 850,
    availableBalance: '12,458.50',
    frozenAmount: '1,250.00',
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
