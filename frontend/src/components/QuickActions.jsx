'use client'

import {
  Wallet,
  ArrowDownToLine,
  UserPlus,
  Users,
  FileText,
  Sparkles,
} from 'lucide-react'
import Link from 'next/link'

export default function QuickActions() {
  const actions = [
    {
      name: 'Recharge',
      icon: Wallet,
      href: '/recharge',
      bgColor: 'bg-blue-100',
      iconColor: 'text-blue-600',
    },
    {
      name: 'Withdraw',
      icon: ArrowDownToLine,
      href: '/withdraw',
      bgColor: 'bg-green-100',
      iconColor: 'text-green-600',
    },
    {
      name: 'Invite',
      icon: UserPlus,
      href: '/invite',
      bgColor: 'bg-purple-100',
      iconColor: 'text-purple-600',
    },
    {
      name: 'Team Report',
      icon: Users,
      href: '/team',
      bgColor: 'bg-orange-100',
      iconColor: 'text-orange-600',
    },
    {
      name: 'Withdrawal Record',
      icon: FileText,
      href: '/withdrawal-record',
      bgColor: 'bg-red-100',
      iconColor: 'text-red-600',
    },
    {
      name: 'Activity Center',
      icon: Sparkles,
      href: '/activity',
      bgColor: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
    },
  ]

  return (
    <div className="grid grid-cols-3 gap-4">
      {actions.map((action) => {
        const Icon = action.icon
        return (
          <Link
            key={action.name}
            href={action.href}
            className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all transform hover:scale-105 active:scale-95"
          >
            <div className="flex flex-col items-center text-center gap-3">
              <div
                className={`w-14 h-14 rounded-full ${action.bgColor} flex items-center justify-center`}
              >
                <Icon className={`w-7 h-7 ${action.iconColor}`} />
              </div>
              <span className="text-sm font-medium text-gray-700">
                {action.name}
              </span>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
