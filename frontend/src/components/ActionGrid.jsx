'use client'

import {
  Wallet,
  ArrowDownToLine,
  Sparkles,
  Users,
  FileText,
  Receipt,
  UserCircle,
  CreditCard,
  Lock,
  KeyRound,
  Globe,
  LogOut,
} from 'lucide-react'
import Link from 'next/link'

export default function ActionGrid() {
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
      name: 'Activity Center',
      icon: Sparkles,
      href: '/activity',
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
      name: 'Recharge Record',
      icon: FileText,
      href: '/recharge-record',
      bgColor: 'bg-pink-100',
      iconColor: 'text-pink-600',
    },
    {
      name: 'Withdrawal Record',
      icon: Receipt,
      href: '/withdrawal-record',
      bgColor: 'bg-red-100',
      iconColor: 'text-red-600',
    },
    {
      name: 'Account Details',
      icon: UserCircle,
      href: '/account',
      bgColor: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
    },
    {
      name: 'Wallet Management',
      icon: CreditCard,
      href: '/wallet',
      bgColor: 'bg-cyan-100',
      iconColor: 'text-cyan-600',
    },
    {
      name: 'Change Password',
      icon: Lock,
      href: '/change-password',
      bgColor: 'bg-violet-100',
      iconColor: 'text-violet-600',
    },
    {
      name: 'Modify Withdrawal Password',
      icon: KeyRound,
      href: '/modify-withdrawal-password',
      bgColor: 'bg-fuchsia-100',
      iconColor: 'text-fuchsia-600',
    },
    {
      name: 'Select Language',
      icon: Globe,
      href: '/language',
      bgColor: 'bg-teal-100',
      iconColor: 'text-teal-600',
    },
    {
      name: 'Logout',
      icon: LogOut,
      href: '/logout',
      bgColor: 'bg-gray-100',
      iconColor: 'text-gray-600',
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
            className="card flex flex-col items-center text-center gap-3 p-4 hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              transition: 'all 0.2s ease-in-out',
            }}
          >
            <div
              className={`w-12 h-12 rounded-full ${action.bgColor} flex items-center justify-center`}
            >
              <Icon className={`w-6 h-6 ${action.iconColor}`} />
            </div>
            <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
              {action.name}
            </span>
          </Link>
        )
      })}
    </div>
  )
}
