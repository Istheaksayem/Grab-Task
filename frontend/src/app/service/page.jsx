'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useSocket } from '@/hooks/useSocket';
import BottomNavbar from '@/components/BottomNavbar';
import {
  Send,
  Paperclip,
  Image as ImageIcon,
  X,
  CheckCheck,
  Clock,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import toast from 'react-hot-toast';

const CHAT_SERVER_URL = process.env.NEXT_PUBLIC_CHAT_SERVER_URL || 'http://localhost:3001';

export default function ServicePage() {
  const { data: session } = useSession();
  const { socket, connected, chatToken } = useSocket();
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [adminOnline, setAdminOnline] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load chat history
  useEffect(() => {
    if (!chatToken || !session?.user?.id) return;

    const loadMessages = async () => {
      try {
        const response = await fetch(`${CHAT_SERVER_URL}/api/messages/support?limit=100`, {
          headers: {
            Authorization: `Bearer ${chatToken}`,
          },
        });

        const result = await response.json();
        
        if (result.success) {
          // Backend already filters messages by user ID
          // No need for additional filtering here
          setMessages(result.data);
          console.log(`✅ Loaded ${result.data.length} messages for user ${session.user.email}`);
        }
      } catch (error) {
        console.error('Failed to load messages:', error);
        toast.error('Failed to load chat history');
      } finally {
        setLoading(false);
      }
    };

    loadMessages();
  }, [chatToken, session]);

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    // Admin status
    socket.on('admin_status', (data) => {
      setAdminOnline(data.online);
      if (data.online) {
        toast.success(`${data.adminName || 'Admin'} is now online`, {
          icon: '👨‍💼',
        });
      }
    });

    // New message from admin
    socket.on('new_message', (newMessage) => {
      if (!newMessage) return;
      
      console.log('📨 New message received:', newMessage);
      
      // Socket.IO room system ensures message is for current user
      // No need for additional filtering
      setMessages((prev) => [...prev, newMessage]);
      
      // Mark as read if message is from someone else
      const senderId = newMessage.sender?._id || newMessage.sender;
      const currentUserId = session?.user?.id;
      
      if (senderId !== currentUserId && newMessage._id) {
        socket.emit('mark_read', { messageId: newMessage._id });
      }
    });

    // Message sent confirmation
    socket.on('message_sent', (data) => {
      if (data.success && data.message) {
        // Message always belongs to current user (they just sent it)
        // No need to check sender ID
        setMessages((prev) => [...prev, data.message]);
        setMessage('');
        setSelectedImage(null);
        setImagePreview(null);
        console.log('✅ Message sent successfully');
      }
    });

    // Message error
    socket.on('message_error', (data) => {
      // Only log if there's actual error data
      if (data && Object.keys(data).length > 0) {
        console.error('❌ Message error:', data);
      }
      
      // Handle empty error object
      const errorMessage = data?.message || 'Failed to send message';
      
      // Only show toast if there's a real error message
      if (data?.message) {
        toast.error(errorMessage);
      }
      
      setUploading(false); // Reset uploading state on error
    });

    // Admin joined
    socket.on('admin_joined', (data) => {
      toast.success(`${data.adminName} joined the chat`, {
        icon: '👨‍💼',
      });
    });

    // Typing indicator
    socket.on('user_typing', (data) => {
      if (data.isAdmin) {
        setIsTyping(true);
      }
    });

    socket.on('user_stopped_typing', (data) => {
      if (data.userId !== session?.user?.id) {
        setIsTyping(false);
      }
    });

    // Online status
    socket.on('online_status', (data) => {
      setAdminOnline(data.adminOnline);
    });

    // Messages read by admin
    socket.on('messages_read_by_admin', (data) => {
      console.log('✅ Admin read your messages:', data);
      
      // Update all messages to 'read' status
      setMessages((prev) =>
        prev.map((msg) => {
          const isOwnMessage = msg.sender._id === session?.user?.id || msg.sender === session?.user?.id;
          if (isOwnMessage && msg.status !== 'read') {
            return { ...msg, status: 'read', readAt: data.timestamp };
          }
          return msg;
        })
      );
    });

    return () => {
      socket.off('admin_status');
      socket.off('new_message');
      socket.off('message_sent');
      socket.off('message_error');
      socket.off('admin_joined');
      socket.off('user_typing');
      socket.off('user_stopped_typing');
      socket.off('online_status');
      socket.off('messages_read_by_admin');
    };
  }, [socket, session]);

  // Handle typing
  const handleTyping = () => {
    if (!socket || !connected) return;

    socket.emit('typing_start', {});

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 2 seconds
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing_stop', {});
    }, 2000);
  };

  // Handle image selection
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    setSelectedImage(file);
    
    // Create preview using FileReader
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
      console.log('✅ Image preview created');
    };
    reader.onerror = () => {
      toast.error('Failed to read image file');
      setSelectedImage(null);
    };
    reader.readAsDataURL(file);
  };

  // Upload image to ImgBB
  const uploadImageToImgBB = async (file) => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
      
      if (!apiKey) {
        console.warn('⚠️ ImgBB API key not configured, using base64');
        return null;
      }

      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${apiKey}`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) {
        console.warn('⚠️ ImgBB upload failed, using base64');
        return null;
      }

      const data = await response.json();
      
      if (!data.success || !data.data?.url) {
        console.warn('⚠️ No image URL in response, using base64');
        return null;
      }

      console.log('✅ Image uploaded to ImgBB:', data.data.url);
      return data.data.url;
    } catch (error) {
      console.warn('⚠️ ImgBB error, using base64:', error.message);
      return null;
    }
  };

  // Send message
  const handleSendMessage = async () => {
    if ((!message.trim() && !selectedImage) || !socket || !connected) {
      console.warn('⚠️ Cannot send message:', {
        hasMessage: !!message.trim(),
        hasImage: !!selectedImage,
        hasSocket: !!socket,
        connected,
      });
      return;
    }

    let imageUrl = null;
    let messageType = 'text';

    // If image is selected, try ImgBB first, fallback to base64
    if (selectedImage) {
      setUploading(true);
      try {
        console.log('📤 Uploading image to ImgBB...');
        
        // Try ImgBB upload
        imageUrl = await uploadImageToImgBB(selectedImage);
        
        // If ImgBB fails, use base64
        if (!imageUrl && imagePreview) {
          console.log('📤 Using base64 image');
          imageUrl = imagePreview;
        }
        
        messageType = 'image';
        console.log('✅ Image ready to send');
      } catch (error) {
        console.error('❌ Image processing error:', error);
        // Fallback to base64
        if (imagePreview) {
          console.log('📤 Fallback to base64');
          imageUrl = imagePreview;
          messageType = 'image';
        } else {
          toast.error('Failed to process image. Please try again.');
          setUploading(false);
          return;
        }
      }
      setUploading(false);
    }

    console.log('📤 Sending message:', {
      content: message.trim() || (imageUrl ? 'Sent an image' : ''),
      type: messageType,
      hasImage: !!imageUrl,
    });

    // Send message via socket
    socket.emit('send_message', {
      content: message.trim() || (imageUrl ? 'Sent an image' : ''),
      type: messageType,
      imageUrl,
      fileName: selectedImage?.name,
    });

    // Stop typing
    socket.emit('typing_stop', {});
  };

  // Handle Enter key
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Leave a message form (when admin offline)
  const [offlineMessage, setOfflineMessage] = useState('');
  const [offlineEmail, setOfflineEmail] = useState(session?.user?.email || '');

  const handleLeaveMessage = async () => {
    if (!offlineMessage.trim()) {
      toast.error('Please enter a message');
      return;
    }

    try {
      // Send as regular message - admin will see it when they come online
      if (socket && connected) {
        socket.emit('send_message', {
          content: `[Offline Message] ${offlineMessage}`,
          type: 'text',
        });
        
        toast.success('Message sent! Admin will respond when online.');
        setOfflineMessage('');
      } else {
        toast.error('Unable to send message. Please try again later.');
      }
    } catch (error) {
      console.error('Leave message error:', error);
      toast.error('Failed to send message');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-24 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading chat...</p>
        </div>
        <BottomNavbar />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-screen-xl mx-auto">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white">
                <MessageSquare size={20} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Customer Support</h1>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      adminOnline ? 'bg-green-500' : 'bg-gray-400'
                    }`}
                  ></div>
                  <p className="text-xs text-gray-600">
                    {adminOnline ? 'Admin Online' : 'Admin Offline'}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {connected ? (
                <span className="badge badge-success text-xs">Connected</span>
              ) : (
                <span className="badge badge-secondary text-xs">Connecting...</span>
              )}
            </div>
          </div>
        </div>

        {/* Messages Container */}
        <div className="px-4 py-4" style={{ height: 'calc(100vh - 240px)', overflowY: 'auto' }}>
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <MessageSquare size={64} className="text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No messages yet</h3>
              <p className="text-sm text-gray-500">
                Start a conversation with our support team
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => {
                const isOwnMessage = msg.sender._id === session?.user?.id || msg.sender === session?.user?.id;
                
                return (
                  <div
                    key={msg._id}
                    className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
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
                          {msg.sender.name || 'Support'}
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

        {/* Offline Message Form */}
        {!adminOnline && messages.length === 0 && (
          <div className="px-4 pb-4">
            <div className="card bg-yellow-50 border-yellow-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="text-yellow-600 flex-shrink-0 mt-1" size={20} />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-2">Admin is currently offline</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Leave a message and we'll get back to you as soon as possible.
                  </p>
                  <textarea
                    value={offlineMessage}
                    onChange={(e) => setOfflineMessage(e.target.value)}
                    placeholder="Type your message here..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm mb-2"
                    rows={3}
                  />
                  <button
                    onClick={handleLeaveMessage}
                    disabled={!connected}
                    className="btn btn-gradient-primary btn-sm w-full"
                  >
                    Send Message
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Message Input */}
        <div className="fixed bottom-20 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3">
          <div className="max-w-screen-xl mx-auto">
            {/* Image Preview */}
            {imagePreview && (
              <div className="mb-2 relative inline-block">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-20 rounded-lg border border-gray-300"
                />
                <button
                  onClick={() => {
                    setSelectedImage(null);
                    setImagePreview(null);
                  }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <X size={14} />
                </button>
              </div>
            )}
            
            <div className="flex gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageSelect}
                accept="image/*"
                className="hidden"
              />
              
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={!connected || uploading}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              >
                <ImageIcon size={20} className="text-gray-600" />
              </button>
              
              <input
                type="text"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  handleTyping();
                }}
                onKeyDown={handleKeyDown}
                placeholder={connected ? 'Type your message...' : 'Connecting...'}
                disabled={!connected || uploading}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100"
              />
              
              <button
                onClick={handleSendMessage}
                disabled={(!message.trim() && !selectedImage) || !connected || uploading}
                className="btn btn-gradient-primary flex items-center gap-2 disabled:opacity-50"
              >
                {uploading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <>
                    <Send size={18} />
                    Send
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <BottomNavbar />
    </div>
  );
}
