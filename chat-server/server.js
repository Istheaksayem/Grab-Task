require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const connectDB = require('./src/config/db');
const { socketAuthMiddleware } = require('./src/middleware/auth');
const chatHandler = require('./src/socket/chatHandler');

// Import routes
const authRoutes = require('./src/routes/auth');
const messageRoutes = require('./src/routes/messages');

const app = express();
const server = http.createServer(app);

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  path: process.env.SOCKET_PATH || '/socket.io',
});

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Health check route
app.get('/', (req, res) => {
  res.json({
    message: 'GrabTask Chat Server',
    version: '1.0.0',
    status: 'Running',
    endpoints: {
      health: 'GET /health',
      auth: {
        chatLogin: 'POST /api/auth/chat-login',
        verify: 'GET /api/auth/verify',
      },
      messages: {
        getMessages: 'GET /api/messages',
        getSupportMessages: 'GET /api/messages/support',
        markRead: 'PUT /api/messages/:id/read',
        deleteMessage: 'DELETE /api/messages/:id',
        unreadCount: 'GET /api/messages/unread/count',
      },
      socket: {
        path: process.env.SOCKET_PATH || '/socket.io',
        events: [
          'send_message',
          'typing_start',
          'typing_stop',
          'mark_read',
        ],
      },
    },
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);

// Notification emit endpoint for backend to trigger real-time admin notifications
app.post('/api/notifications/emit', (req, res) => {
  const { event, data } = req.body;
  if (!event || !data) {
    return res.status(400).json({ success: false, message: 'Event and data are required' });
  }
  io.to('admin_room').emit(event, data);
  console.log(`📢 Emitted real-time notification event '${event}' to admin_room:`, data);
  res.json({ success: true, message: 'Notification emitted to admin_room' });
});

// Socket.IO authentication middleware
io.use(socketAuthMiddleware);

// Socket.IO chat handler
chatHandler(io);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Start server
const PORT = process.env.PORT || 3001;

async function startServer() {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start server
    server.listen(PORT, () => {
      console.log('');
      console.log('🚀 ================================');
      console.log(`💬 Chat Server is running`);
      console.log(`📍 Port: ${PORT}`);
      console.log(`🌐 URL: http://localhost:${PORT}`);
      console.log(`🔌 Socket.IO: ws://localhost:${PORT}${process.env.SOCKET_PATH || '/socket.io'}`);
      console.log(`🔒 CORS Origin: ${process.env.CORS_ORIGIN || 'http://localhost:3000'}`);
      console.log('🚀 ================================');
      console.log('');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  
  // Close Socket.IO connections
  io.close(() => {
    console.log('✅ Socket.IO connections closed');
  });

  // Close server
  server.close(() => {
    console.log('✅ HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 SIGTERM received, shutting down...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

// Start the server
startServer();

module.exports = { app, server, io };
