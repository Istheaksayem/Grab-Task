'use client'

import { Home, FileText, Zap, MessageCircle, User } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function BottomNavbar() {
  const pathname = usePathname()

  const navItems = [
    { name: 'HOME', icon: Home, href: '/home', color: 'text-purple-600' },
    { name: 'ORDER', icon: FileText, href: '/order', color: 'text-gray-600' },
    { name: 'GRAB', icon: Zap, href: '/grab', color: 'text-white', isSpecial: true },
    { name: 'SERVICE', icon: MessageCircle, href: '/service', color: 'text-gray-600' },
    { name: 'USER', icon: User, href: '/user', color: 'text-gray-600' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="flex items-center justify-around h-20 relative">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon

            if (item.isSpecial) {
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex flex-col items-center justify-center -mt-8"
                >
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <span className="text-xs font-medium text-gray-600 mt-1">
                    {item.name}
                  </span>
                </Link>
              )
            }

            return (
              <Link
                key={item.name}
                href={item.href}
                className="flex flex-col items-center justify-center flex-1 h-full group"
              >
                <Icon
                  className={`w-6 h-6 transition-colors ${
                    isActive ? 'text-purple-600' : 'text-gray-400 group-hover:text-gray-600'
                  }`}
                />
                <span
                  className={`text-xs font-medium mt-1 transition-colors ${
                    isActive ? 'text-purple-600' : 'text-gray-400 group-hover:text-gray-600'
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
