'use client'

import BottomNavbar from '@/components/BottomNavbar'

export default function GrabPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-800">Grab Orders</h1>
        <p className="text-gray-600 mt-2">Start grabbing orders to earn commission.</p>
      </div>
      <BottomNavbar />
    </div>
  )
}
