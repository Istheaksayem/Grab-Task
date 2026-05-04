'use client';

import { useState } from 'react';
import { Send, Paperclip, Search, User, Clock } from 'lucide-react';

export default function LiveSupport() {
  const [selectedChat, setSelectedChat] = useState(1);
  const [message, setMessage] = useState('');

  const chats = [
    {
      id: 1,
      user: 'John Doe',
      lastMessage: 'I need help with my withdrawal',
      time: '2 min ago',
      unread: 3,
      status: 'active',
    },
    {
      id: 2,
      user: 'Jane Smith',
      lastMessage: 'Thank you for your help!',
      time: '15 min ago',
      unread: 0,
      status: 'resolved',
    },
    {
      id: 3,
      user: 'Mike Johnson',
      lastMessage: 'My recharge is not reflecting',
      time: '1 hour ago',
      unread: 1,
      status: 'active',
    },
    {
      id: 4,
      user: 'Sarah Williams',
      lastMessage: 'How do I upgrade to VIP?',
      time: '2 hours ago',
      unread: 0,
      status: 'pending',
    },
  ];

  const messages = [
    {
      id: 1,
      sender: 'user',
      text: 'Hello, I need help with my withdrawal',
      time: '10:30 AM',
    },
    {
      id: 2,
      sender: 'admin',
      text: 'Hello! I\'d be happy to help you with your withdrawal. Can you please provide your withdrawal ID?',
      time: '10:31 AM',
    },
    {
      id: 3,
      sender: 'user',
      text: 'It\'s #WTH-2001',
      time: '10:32 AM',
    },
    {
      id: 4,
      sender: 'admin',
      text: 'Thank you. Let me check the status for you.',
      time: '10:32 AM',
    },
    {
      id: 5,
      sender: 'admin',
      text: 'I can see your withdrawal request is currently being processed. It should be completed within the next 2 hours.',
      time: '10:33 AM',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Live Chat / Support</h1>
          <p className="text-gray-500 mt-1">Manage user support requests</p>
        </div>
        <div className="flex gap-3">
          <span className="badge badge-success">3 Active Chats</span>
          <span className="badge badge-warning">1 Pending</span>
        </div>
      </div>

      {/* Chat Interface */}
      <div className="card p-0 overflow-hidden" style={{ height: '600px' }}>
        <div className="flex h-full">
          {/* User List */}
          <div className="w-80 border-r border-gray-200 flex flex-col">
            {/* Search */}
            <div className="p-4 border-b border-gray-200">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                />
              </div>
            </div>

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto">
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => setSelectedChat(chat.id)}
                  className={`p-4 border-b border-gray-100 cursor-pointer transition-colors ${
                    selectedChat === chat.id ? 'bg-purple-50' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                      {chat.user.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-semibold text-gray-900 text-sm truncate">
                          {chat.user}
                        </h4>
                        {chat.unread > 0 && (
                          <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                            {chat.unread}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 truncate">{chat.lastMessage}</p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-gray-500">{chat.time}</span>
                        <span
                          className={`badge badge-sm ${
                            chat.status === 'active'
                              ? 'badge-success'
                              : chat.status === 'pending'
                              ? 'badge-warning'
                              : 'badge-secondary'
                          }`}
                        >
                          {chat.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Conversation Panel */}
          <div className="flex-1 flex flex-col">
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 bg-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                    J
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">John Doe</h3>
                    <p className="text-xs text-gray-500">john@example.com</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="btn btn-outline-secondary btn-sm">View Profile</button>
                  <button className="btn btn-success btn-sm">Mark Resolved</button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              <div className="space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-md ${
                        msg.sender === 'admin'
                          ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                          : 'bg-white text-gray-900'
                      } rounded-lg p-3 shadow-sm`}
                    >
                      <p className="text-sm">{msg.text}</p>
                      <p
                        className={`text-xs mt-1 ${
                          msg.sender === 'admin' ? 'text-white/70' : 'text-gray-500'
                        }`}
                      >
                        {msg.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex gap-2">
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Paperclip size={20} className="text-gray-600" />
                </button>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button className="btn btn-gradient-primary flex items-center gap-2">
                  <Send size={18} />
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
