'use client';

import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Package,
  CreditCard,
  Wallet,
  Settings as SettingsIcon,
  MessageSquare,
  Megaphone,
  BarChart3,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/admin' },
  { icon: Users, label: 'User Management', href: '/admin/users' },
  { icon: ShoppingCart, label: 'Order Management', href: '/admin/orders' },
  // { icon: Package, label: 'Product Library', href: '/admin/product-library' },
  { icon: Package, label: 'Task / Grab Config', href: '/admin/tasks' },
  { icon: CreditCard, label: 'Recharge Management', href: '/admin/recharge' },
  { icon: Wallet, label: 'Withdrawal Management', href: '/admin/withdrawals' },
  { icon: SettingsIcon, label: 'Commission Settings', href: '/admin/commission' },
  { icon: MessageSquare, label: 'Live Chat / Support', href: '/admin/support' },
  { icon: Megaphone, label: 'Announcements', href: '/admin/announcements' },
  { icon: BarChart3, label: 'Reports', href: '/admin/reports' },
  { icon: SettingsIcon, label: 'Settings', href: '/admin/settings' },
];

export default function AdminSidebar({ isOpen, setIsOpen }) {
  const pathname = usePathname();

  return (
    <aside
      className={`${isOpen ? 'w-64' : 'w-20'
        } bg-gradient-to-b from-purple-600 to-blue-600 text-white transition-all duration-300 flex flex-col relative`}
    >
      {/* Logo */}
      <div className="p-6 flex items-center justify-between border-b border-white/10">
        {isOpen ? (
          <h1 className="text-2xl font-bold">Admin Panel</h1>
        ) : (
          <h1 className="text-2xl font-bold">AP</h1>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 mt-6 px-3 overflow-y-auto">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={index}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg mb-2 transition-all ${isActive ? 'bg-white/20 shadow-lg' : 'hover:bg-white/10'
                }`}
              title={!isOpen ? item.label : ''}
            >
              <Icon size={20} />
              {isOpen && <span className="text-sm font-medium">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute bottom-6 right-3 bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-all"
      >
        {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
      </button>
    </aside>
  );
}
