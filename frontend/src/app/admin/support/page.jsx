'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useSocket } from '@/hooks/useSocket';
import {
  Send,
  Search,
  User,
  CheckCheck,
  Clock,
  RefreshCw,
  MessageSquare,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';

const CHAT_SERVER_URL = process.env.NEXT_PUBLIC_CHAT_SERVER_URL || 'http://localhost:3001';

export default function LiveSupport() {
  const { data: session } = useSession();
  const { socket, connected, chatToken } = useSocket();
  const [usersWithMessages, setUsersWithMessages] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load users with messages
  const loadUsersWithMessages = () => {
    if (!socket || !connected) return;
    
    socket.emit('get_users_with_messages');
  };

  useEffect(() => {
    if (socket && connected) {
      loadUsersWithMessages();
    }
  }, [socket, connected]);

  // Load messages for selected user
  const loadUserMessages = async (userId) => {
    if (!chatToken) return;

    try {
      const response = await fetch(
        `${CHAT_SERVER_URL}/api/messages?isSupport=true&limit=100`,
        {
          headers: {
            Authorization: `Bearer ${chatToken}`,
          },
        }
      );

      const result = await response.json();
      
      if (result.success) {
        // Filter messages for this user
        const userMessages = result.data.filter(
          (msg) =>
            msg.sender._id === userId ||
            msg.sender === userId ||
            msg.receiver?._id === userId ||
            msg.receiver === userId
        );
        setMessages(userMessages);
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    // Users with messages response
    socket.on('users_with_messages', (data) => {
      if (data.success) {
        setUsersWithMessages(data.users);
        setLoading(false);
      }
    });

    // New support message
    socket.on('new_support_message', (newMessage) => {
      // Add to users list if not exists
      const userExists = usersWithMessages.find(
        (u) => u.userId === newMessage.userId
      );
      
      if (!userExists) {
        loadUsersWithMessages();
      }

      // If this user is selected, add message to chat
      if (selectedUser?.userId === newMessage.userId) {
        setMessages((prev) => [...prev, newMessage]);
      }

      // Show notification
      toast.success(`New message from ${newMessage.senderName}`, {
        icon: '💬',
      });
    });

    // Message sent confirmation
    socket.on('message_sent', (data) => {
      if (data.success) {
        setMessages((prev) => [...prev, data.message]);
        setMessage('');
      }
    });

    // Message error
    socket.on('message_error', (data) => {
      toast.error(data.message || 'Failed to send message');
    });

    // Typing indicator
    socket.on('user_typing', (data) => {
      if (!data.isAdmin && data.userId === selectedUser?.userId) {
        setIsTyping(true);
      }
    });

    socket.on('user_stopped_typing', (data) => {
      if (data.userId === selectedUser?.userId) {
        setIsTyping(false);
      }
    });

    // Room joined confirmation
    socket.on('room_joined', (data) => {
      console.log('Joined room:', data.roomId);
    });

    return () => {
      socket.off('users_with_messages');
      socket.off('new_support_message');
      socket.off('message_sent');
      socket.off('message_error');
      socket.off('user_typing');
      socket.off('user_stopped_typing');
      socket.off('room_joined');
    };
  }, [socket, selectedUser, usersWithMessages]);

  // Handle user selection
  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setMessages([]);
    setLoading(true);
    
    // Join user's room
    if (socket && connected) {
      socket.emit('join_room', { userId: user.userId });
    }
    
    // Load messages
    loadUserMessages(user.userId);
  };

  // Handle typing
  const handleTyping = () => {
    if (!socket || !connected || !selectedUser) return;

    socket.emit('typing_start', { receiverId: selectedUser.userId });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing_stop', { receiverId: selectedUser.userId });
    }, 2000);
  };

  // Send message
  const handleSendMessage = () => {
    if (!message.trim() || !socket || !connected || !selectedUser) return;

    socket.emit('send_message', {
      content: message.trim(),
      receiverId: selectedUser.userId,
      type: 'text',
    });

    socket.emit('typing_stop', { receiverId: selectedUser.userId });
  };

  // Handle Enter key
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Filter users
  const filteredUsers = usersWithMessages.filter((user) =>
    user.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.userEmail?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate stats
  const activeChats = usersWithMessages.filter((u) => u.isOnline).length;
  const totalUnread = usersWithMessages.reduce((sum, u) => sum + (u.unreadCount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Live Chat / Support</h1>
          <p className="text-gray-500 mt-1">Manage user support requests</p>
        </div>
        <div className="flex gap-3">
          {connected ? (
            <span className="badge badge-success">Connected</span>
          ) : (
            <span className="badge badge-secondary">Connecting...</span>
          )}
          <span className="badge badge-info">
            <Users size={14} className="mr-1" />
            {activeChats} Online
          </span>
          {totalUnread > 0 && (
            <span className="badge badge-warning">{totalUnread} Unread</span>
          )}
          <button
            onClick={loadUsersWithMessages}
            className="btn btn-outline-secondary btn-sm flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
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
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search users..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                />
              </div>
            </div>

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto">
              {loading && filteredUsers.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                    <p className="text-sm text-gray-500 mt-2">Loading...</p>
                  </div>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center px-4">
                    <MessageSquare size={48} className="text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">No conversations yet</p>
                  </div>
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <div
                    key={user.userId}
                    onClick={() => handleSelectUser(user)}
                    className={`p-4 border-b border-gray-100 cursor-pointer transition-colors ${
                      selectedUser?.userId === user.userId
                        ? 'bg-purple-50'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                          {user.userName?.charAt(0) || 'U'}
                        </div>
                        {user.isOnline && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-semibold text-gray-900 text-sm truncate">
                            {user.userName || 'Unknown User'}
                          </h4>
                          {user.unreadCount > 0 && (
                            <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                              {user.unreadCount}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 truncate mb-1">
                          {user.userEmail}
                        </p>
                        <p className="text-sm text-gray-600 truncate">
                          {user.lastMessage || 'No messages'}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {user.lastMessageTime
                            ? new Date(user.lastMessageTime).toLocaleString()
                            : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Conversation Panel */}
          <div className="flex-1 flex flex-col">
            {selectedUser ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-200 bg-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {selectedUser.userName?.charAt(0) || 'U'}
                        </div>
                        {selectedUser.isOnline && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {selectedUser.userName || 'Unknown User'}
                        </h3>
                        <p className="text-xs text-gray-500">{selectedUser.userEmail}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                  {loading ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-gray-500">No messages yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map((msg) => {
                        const isOwnMessage =
                          msg.sender._id === session?.user?.id ||
                          msg.sender === session?.user?.id;

                        return (
                          <div
                            key={msg._id}
                            className={`flex ${
                              isOwnMessage ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            <div
                              className={`max-w-md ${
                                isOwnMessage
                                  ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                                  : 'bg-white text-gray-900 border border-gray-200'
                              } rounded-lg p-3 shadow-sm`}
                            >
                              {!isOwnMessage && (
                                <p className="text-xs font-semibold mb-1 opacity-70">
                                  {msg.sender.name || msg.senderName}
                                </p>
                              )}

                              {msg.type === 'image' && msg.attachments?.[0]?.url && (
                                <img
                                  src={msg.attachments[0].url}
                                  alt="Attachment"
                                  className="rounded-lg mb-2 max-w-full"
                                />
                              )}

                              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>

                              <div className="flex items-center justify-between mt-1 gap-2">
                                <p
                                  className={`text-xs ${
                                    isOwnMessage ? 'text-white/70' : 'text-gray-500'
                                  }`}
                                >
                                  {new Date(msg.createdAt).toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </p>
                                {isOwnMessage && (
                                  <div>
                                    {msg.status === 'read' ? (
                                      <CheckCheck size={14} className="text-white/70" />
                                    ) : msg.status === 'delivered' ? (
                                      <CheckCheck size={14} className="text-white/50" />
                                    ) : (
                                      <Clock size={14} className="text-white/50" />
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {isTyping && (
                        <div className="flex justify-start">
                          <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm">
                            <div className="flex gap-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                              <div
                                className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                                style={{ animationDelay: '0.2s' }}
                              ></div>
                              <div
                                className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                                style={{ animationDelay: '0.4s' }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>

                {/* Message Input */}
                <div className="p-4 border-t border-gray-200 bg-white">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        handleTyping();
                      }}
                      onKeyPress={handleKeyPress}
                      placeholder={
                        connected ? 'Type your message...' : 'Connecting...'
                      }
                      disabled={!connected}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100"
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!message.trim() || !connected}
                      className="btn btn-gradient-primary flex items-center gap-2 disabled:opacity-50"
                    >
                      <Send size={18} />
                      Send
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full bg-gray-50">
                <div className="text-center">
                  <MessageSquare size={64} className="text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    No conversation selected
                  </h3>
                  <p className="text-sm text-gray-500">
                    Select a user from the list to start chatting
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
