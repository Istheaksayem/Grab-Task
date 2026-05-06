'use client'

import BottomNavbar from '@/components/BottomNavbar'
import { ArrowLeft, Copy, Share2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export default function ReferralPage() {
  const [copied, setCopied] = useState(false)
  const referralCode = 'GRAB2024XYZ'
  const referralLink = `https://grabtask.tech/register?ref=${referralCode}`

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen pb-24" style={{ background: 'var(--bg-main)' }}>
      <div className="max-w-screen-xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/user" className="p-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-6 h-6" style={{ color: 'var(--text-primary)' }} />
          </Link>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Referral Program
          </h1>
        </div>

        {/* Referral Card */}
        <div className="card p-6 bg-gradient-success text-white">
          <h2 className="text-xl font-bold mb-2">Invite Friends & Earn</h2>
          <p className="text-sm opacity-90 mb-4">
            Share your referral code and earn bonus commissions for every friend who joins!
          </p>
          
          <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 border border-white/30">
            <p className="text-xs opacity-75 mb-2">Your Referral Link</p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={referralLink}
                readOnly
                className="flex-1 bg-white/10 border border-white/30 rounded-lg px-3 py-2 text-sm"
              />
              <button
                onClick={handleCopy}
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
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="card p-5 text-center">
            <p className="text-3xl font-bold mb-1" style={{ color: 'var(--color-success)' }}>
              24
            </p>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Total Referrals
            </p>
          </div>
          <div className="card p-5 text-center">
            <p className="text-3xl font-bold mb-1" style={{ color: 'var(--color-primary)' }}>
              $1,250
            </p>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Total Earned
            </p>
          </div>
        </div>
      </div>
      <BottomNavbar />
    </div>
  )
}
