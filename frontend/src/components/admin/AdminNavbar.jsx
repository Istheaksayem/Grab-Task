'use client';

import { useState, useEffect } from 'react';
import { Bell, Search, User, Settings, LogOut, Menu } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/hooks/useSocket';
import toast from 'react-hot-toast';

export default function AdminNavbar({ toggleSidebar }) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { socket, connected } = useSocket();
  const router = useRouter();

  // Fetch initial pending recharges and withdrawals from backend
  useEffect(() => {
    const fetchInitialNotifications = async () => {
      try {
        const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const [rechargeRes, withdrawRes] = await Promise.all([
          fetch(`${BACKEND_URL}/api/admin/recharges?status=pending`),
          fetch(`${BACKEND_URL}/api/admin/withdrawals?status=pending`)
        ]);

        let initialNotifs = [];

        if (rechargeRes.ok) {
          const rechargeData = await rechargeRes.json();
          if (rechargeData.success && rechargeData.data) {
            const rechargeNotifs = rechargeData.data.map(r => ({
              id: r._id,
              text: `Pending recharge request of $${r.amount} from ${r.userName || r.userEmail?.split('@')[0]}`,
              time: new Date(r.requestedAt).toLocaleDateString() + ' ' + new Date(r.requestedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
              unread: true,
              type: 'recharge',
              amount: r.amount,
              requestedAt: r.requestedAt
            }));
            initialNotifs = [...initialNotifs, ...rechargeNotifs];
          }
        }

        if (withdrawRes.ok) {
          const withdrawData = await withdrawRes.json();
          if (withdrawData.success && withdrawData.data) {
            const withdrawNotifs = withdrawData.data.map(w => ({
              id: w._id,
              text: `Pending withdrawal request of $${w.amount} from ${w.userName || w.userEmail?.split('@')[0]}`,
              time: new Date(w.requestedAt).toLocaleDateString() + ' ' + new Date(w.requestedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
              unread: true,
              type: 'withdrawal',
              amount: w.amount,
              requestedAt: w.requestedAt
            }));
            initialNotifs = [...initialNotifs, ...withdrawNotifs];
          }
        }

        // Sort by requestedAt descending
        initialNotifs.sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt));
        setNotifications(initialNotifs);
        setUnreadCount(initialNotifs.length);
      } catch (error) {
        console.error('Failed to fetch initial notifications:', error);
      }
    };

    fetchInitialNotifications();
  }, []);

  // Listen for real-time notifications via socket.io
  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (newNotif) => {
      console.log('🔔 Real-time notification received:', newNotif);
      setNotifications((prev) => [newNotif, ...prev]);
      setUnreadCount((prev) => prev + 1);
      toast.success(newNotif.text, {
        icon: newNotif.type === 'withdrawal' ? '💸' : '💰',
        duration: 5000,
      });
    };

    socket.on('new_notification', handleNewNotification);

    return () => {
      socket.off('new_notification', handleNewNotification);
    };
  }, [socket]);

  const handleNotificationClick = (notif) => {
    // Mark as read in local state
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, unread: false } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
    setShowNotifications(false);

    // Navigate to respective page
    if (notif.type === 'recharge') {
      router.push('/admin/recharge');
    } else if (notif.type === 'withdrawal') {
      router.push('/admin/withdrawals');
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left Section - Mobile Menu + Search */}
        <div className="flex items-center gap-4 flex-1">
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-all"
          >
            <Menu size={20} className="text-gray-600" />
          </button>

          {/* Search Bar */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search users, orders, tasks..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-all"
            >
              <Bell size={20} className="text-gray-600" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                <div className="px-4 py-2 border-b border-gray-200 flex justify-between items-center">
                  <h3 className="font-semibold text-gray-900">Notifications</h3>
                  {unreadCount > 0 && (
                    <button 
                      onClick={() => {
                        setNotifications(prev => prev.map(n => ({...n, unread: false})));
                        setUnreadCount(0);
                      }}
                      className="text-xs text-purple-600 hover:text-purple-700 font-medium"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-gray-500 text-sm">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => handleNotificationClick(notif)}
                        className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                          notif.unread ? 'bg-purple-50/50 border-l-4 border-purple-500' : ''
                        }`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                            notif.type === 'withdrawal' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {notif.type === 'withdrawal' ? 'Withdrawal' : 'Recharge'}
                          </span>
                          {notif.unread && <span className="w-2 h-2 bg-purple-600 rounded-full"></span>}
                        </div>
                        <p className="text-sm text-gray-900 font-medium">{notif.text}</p>
                        <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                      </div>
                    ))
                  )}
                </div>
                <div className="px-4 py-2 border-t border-gray-200 text-center">
                  <Link 
                    href="/admin/recharge" 
                    onClick={() => setShowNotifications(false)}
                    className="text-sm text-purple-600 hover:text-purple-700 font-semibold inline-block py-1"
                  >
                    View All Requests
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg transition-all"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                <User size={18} className="text-white" />
              </div>
              <div className="text-left hidden md:block">
                <p className="text-sm font-semibold text-gray-900">Admin User</p>
                <p className="text-xs text-gray-500">Super Admin</p>
              </div>
            </button>

            {/* Dropdown Menu */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                <Link
                  href="/admin/profile"
                  className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-gray-700"
                >
                  <User size={16} />
                  <span className="text-sm">Profile</span>
                </Link>
                <Link
                  href="/admin/settings"
                  className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-gray-700"
                >
                  <Settings size={16} />
                  <span className="text-sm">Settings</span>
                </Link>
                <hr className="my-2" />
                <button className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-red-600 w-full">
                  <LogOut size={16} />
                  <span className="text-sm">Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
