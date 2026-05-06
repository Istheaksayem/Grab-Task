'use client';

import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';

const CHAT_SERVER_URL = process.env.NEXT_PUBLIC_CHAT_SERVER_URL || 'http://localhost:3001';

export function useSocket() {
  const { data: session } = useSession();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [chatToken, setChatToken] = useState(null);
  const socketRef = useRef(null);

  // Get chat token
  useEffect(() => {
    if (!session?.user) return;

    const getChatToken = async () => {
      try {
        console.log('🔄 Requesting chat token from:', `${CHAT_SERVER_URL}/api/auth/chat-login`);
        console.log('📤 Sending data:', {
          email: session.user.email,
          name: session.user.name,
          role: session.user.role || 'user',
        });

        const response = await fetch(`${CHAT_SERVER_URL}/api/auth/chat-login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: session.user.email,
            name: session.user.name,
            role: session.user.role || 'user',
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        console.log('📥 Chat server response:', result);
        
        if (result.success) {
          setChatToken(result.data.token);
          console.log('✅ Chat token obtained successfully');
        } else {
          console.error('❌ Failed to get chat token:', result.message);
          toast.error(`Chat authentication failed: ${result.message}`);
        }
      } catch (error) {
        console.error('❌ Chat token error:', error);
        
        // Check if it's a network error (server not running)
        if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
          console.error('🚨 Chat server is not running or not accessible at:', CHAT_SERVER_URL);
          toast.error('Chat server is offline. Please start the chat server.');
        } else {
          toast.error(`Chat connection error: ${error.message}`);
        }
      }
    };

    getChatToken();
  }, [session]);

  // Initialize socket connection
  useEffect(() => {
    if (!chatToken) return;

    // Prevent multiple connections
    if (socketRef.current?.connected) {
      return;
    }

    const newSocket = io(CHAT_SERVER_URL, {
      auth: {
        token: chatToken,
      },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    newSocket.on('connect', () => {
      console.log('✅ Socket connected:', newSocket.id);
      setConnected(true);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
      setConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setConnected(false);
    });

    newSocket.on('error', (error) => {
      console.error('Socket error:', error);
      toast.error(error.message || 'Socket error occurred');
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [chatToken]);

  return { socket, connected, chatToken };
}
