'use client'

import BottomNavbar from '@/components/BottomNavbar'
import { ArrowLeft, Crown, Star, Gift, Zap } from 'lucide-react'
import Link from 'next/link'

export default function VipBenefitsPage() {
  const benefits = [
    { icon: Star, title: 'Higher Commission', desc: 'Earn up to 15% more on each task' },
    { icon: Gift, title: 'Exclusive Bonuses', desc: 'Monthly rewards and special gifts' },
    { icon: Zap, title: 'Priority Support', desc: '24/7 dedicated customer service' },
    { icon: Crown, title: 'VIP Badge', desc: 'Show your premium status' },
  ]

  return (
    <div className="min-h-screen pb-24" style={{ background: 'var(--bg-main)' }}>
      <div className="max-w-screen-xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/user" className="p-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-6 h-6" style={{ color: 'var(--text-primary)' }} />
          </Link>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            VIP Benefits
          </h1>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon
            return (
              <div key={index} className="card p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-warning flex items-center justify-center flex-shrink-0">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>
                      {benefit.title}
                    </h3>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {benefit.desc}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <BottomNavbar />
    </div>
  )
}
