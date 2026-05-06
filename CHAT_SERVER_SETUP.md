# ✅ Chat Server Setup - COMPLETE!

## 🎉 Chat Server Created Successfully!

A complete real-time chat server with Socket.IO has been created for your GrabTask application.

---

## 📁 Project Structure

```
chat-server/
├── src/
│   ├── config/
│   │   └── db.js                 ✅ MongoDB connection
│   ├── models/
│   │   ├── User.js               ✅ User model (chat users)
│   │   └── Message.js            ✅ Message model
│   ├── routes/
│   │   ├── auth.js               ✅ Authentication routes
│   │   └── messages.js           ✅ Message CRUD routes
│   ├── socket/
│   │   └── chatHandler.js        ✅ Socket.IO event handlers
│   └── middleware/
│       └── auth.js               ✅ JWT authentication
├── server.js                     ✅ Main server file
├── package.json                  ✅ Dependencies
├── .env                          ✅ Environment variables
├── .env.example                  ✅ Example env file
├── .gitignore                    ✅ Git ignore rules
└── README.md                     ✅ Documentation
```

---

## 🚀 Quick Start

### Step 1: Install Dependencies

```bash
cd chat-server
npm install
```

### Step 2: Start Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

### Step 3: Verify Server

Open browser: `http://localhost:3001`

You should see:
```json
{
  "message": "GrabTask Chat Server",
  "version": "1.0.0",
  "status": "Running"
}
```

---

## 🎯 Features

### ✅ Real-time Messaging
- User-to-user chat
- User-to-support chat
- Group chat support
- Message delivery status
- Read receipts

### ✅ User Management
- Online/offline status
- Last seen tracking
- User presence
- Active users list

### ✅ Message Features
- Text messages
- Image support (ready)
- File attachments (ready)
- System messages
- Message history
- Unread count
- Delete messages

### ✅ Real-time Features
- Typing indicators
- Instant delivery
- Online status updates
- Push notifications (ready)

### ✅ Security
- JWT authentication
- Token verification
- User authorization
- CORS protection

---

## 📊 API Endpoints

### Authentication

```javascript
// Get chat token
POST /api/auth/chat-login
Body: { email, name, role }

// Verify token
GET /api/auth/verify
Headers: Authorization: Bearer <token>
```

### Messages

```javascript
// Get messages
GET /api/messages?limit=50&skip=0

// Get support messages
GET /api/messages/support

// Mark as read
PUT /api/messages/:id/read

// Delete message
DELETE /api/messages/:id

// Unread count
GET /api/messages/unread/count
```

---

## 🔌 Socket.IO Events

### Client → Server

```javascript
// Send message
socket.emit('send_message', {
  content: "Hello!",
  receiverId: "user_id", // null for support
  isSupport: false,
  type: "text"
});

// Typing indicators
socket.emit('typing_start', { receiverId });
socket.emit('typing_stop', { receiverId });

// Mark as read
socket.emit('mark_read', { messageId });
```

### Server → Client

```javascript
// New message
socket.on('new_message', (message) => {
  console.log('New message:', message);
});

// Message sent confirmation
socket.on('message_sent', (data) => {
  console.log('Message sent:', data);
});

// Typing indicator
socket.on('user_typing', (data) => {
  console.log('User typing:', data.userName);
});

// Online users
socket.on('online_users', (data) => {
  console.log('Online users:', data.users);
});

// Message read
socket.on('message_read', (data) => {
  console.log('Message read:', data.messageId);
});
```

---

## 💻 Frontend Integration Example

```javascript
import { io } from 'socket.io-client';

// 1. Get chat token
const getChatToken = async (email, name, role) => {
  const response = await fetch('http://localhost:3001/api/auth/chat-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name, role })
  });
  const { data } = await response.json();
  return data.token;
};

// 2. Connect to chat server
const connectChat = (token) => {
  const socket = io('http://localhost:3001', {
    auth: { token },
    path: '/socket.io'
  });

  socket.on('connect', () => {
    console.log('✅ Connected to chat');
  });

  socket.on('new_message', (message) => {
    console.log('📨 New message:', message);
    // Update UI with new message
  });

  socket.on('online_users', (data) => {
    console.log('👥 Online users:', data.count);
    // Update online users list
  });

  return socket;
};

// 3. Send message
const sendMessage = (socket, content, receiverId = null) => {
  socket.emit('send_message', {
    content,
    receiverId,
    isSupport: receiverId === null,
    type: 'text'
  });
};

// Usage
const token = await getChatToken('user@example.com', 'John Doe', 'user');
const socket = connectChat(token);
sendMessage(socket, 'Hello from frontend!');
```

---

## 🗄️ Database Collections

### ChatUsers Collection
```javascript
{
  _id: ObjectId,
  email: "user@example.com",
  name: "John Doe",
  role: "user", // user, admin, support
  avatar: null,
  status: "online", // online, offline, away
  lastSeen: Date,
  socketId: "socket_id",
  createdAt: Date,
  updatedAt: Date
}
```

### Messages Collection
```javascript
{
  _id: ObjectId,
  sender: ObjectId,
  senderEmail: "user@example.com",
  senderName: "John Doe",
  receiver: ObjectId, // null for support
  receiverEmail: "support@example.com",
  content: "Hello!",
  type: "text", // text, image, file, system
  status: "read", // sent, delivered, read
  isSupport: false,
  attachments: [],
  readAt: Date,
  deletedBy: [],
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🧪 Testing

### Test 1: Health Check
```bash
curl http://localhost:3001/health
```

### Test 2: Get Chat Token
```bash
curl -X POST http://localhost:3001/api/auth/chat-login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User","role":"user"}'
```

### Test 3: Get Messages
```bash
curl http://localhost:3001/api/messages \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🔧 Configuration

### Environment Variables (.env)

```env
# Server
PORT=3001
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb+srv://...

# JWT
JWT_SECRET=your-secret-key

# CORS
CORS_ORIGIN=http://localhost:3000

# Socket.IO
SOCKET_PATH=/socket.io
```

---

## 📦 Dependencies

```json
{
  "express": "^4.18.2",          // Web framework
  "socket.io": "^4.6.1",         // Real-time communication
  "mongoose": "^8.0.3",          // MongoDB ODM
  "dotenv": "^16.3.1",           // Environment variables
  "cors": "^2.8.5",              // CORS middleware
  "jsonwebtoken": "^9.0.2",      // JWT authentication
  "bcryptjs": "^2.4.3"           // Password hashing
}
```

---

## 🐛 Troubleshooting

### Issue 1: Port 3001 already in use
```bash
# Find process
lsof -i :3001

# Kill process
kill -9 <PID>

# Or change port in .env
PORT=3002
```

### Issue 2: MongoDB connection failed
- Check MongoDB URI in `.env`
- Verify IP is whitelisted in MongoDB Atlas
- Check network connection

### Issue 3: Socket.IO connection failed
- Check CORS origin matches frontend URL
- Verify JWT token is valid
- Check firewall settings

---

## 🚀 Next Steps

### 1. Create Chat UI Component
Create a chat component in your frontend:
- Chat window
- Message list
- Input field
- Online users list
- Typing indicators

### 2. Integrate with Existing Auth
Use your existing NextAuth session to get chat token:
```javascript
const session = await getSession();
const token = await getChatToken(
  session.user.email,
  session.user.name,
  session.user.role
);
```

### 3. Add to User Dashboard
Add chat button/icon to user dashboard that opens chat window.

### 4. Support Dashboard
Create support dashboard for admin/support to handle user messages.

---

## 📝 Usage Example

### Complete Flow:

```javascript
// 1. User logs in to main app (NextAuth)
const session = await getSession();

// 2. Get chat token
const chatToken = await fetch('http://localhost:3001/api/auth/chat-login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: session.user.email,
    name: session.user.name,
    role: session.user.role
  })
});

// 3. Connect to chat
const socket = io('http://localhost:3001', {
  auth: { token: chatToken }
});

// 4. Listen for messages
socket.on('new_message', (message) => {
  addMessageToUI(message);
});

// 5. Send message
const sendMessage = (text) => {
  socket.emit('send_message', {
    content: text,
    receiverId: null, // null = support
    isSupport: true,
    type: 'text'
  });
};
```

---

## ✅ Checklist

- [x] Server structure created
- [x] MongoDB models defined
- [x] Authentication implemented
- [x] Socket.IO configured
- [x] Message routes created
- [x] Chat handlers implemented
- [x] Environment variables set
- [x] Documentation written
- [x] README created
- [x] .gitignore added

---

## 🎉 Summary

**Chat Server is READY!**

Features:
- ✅ Real-time messaging
- ✅ User authentication
- ✅ Message persistence
- ✅ Online status
- ✅ Typing indicators
- ✅ Read receipts
- ✅ Support chat
- ✅ RESTful API
- ✅ Socket.IO events

**Start the server:**
```bash
cd chat-server
npm install
npm run dev
```

**Server will run on:** `http://localhost:3001`

**Next:** Integrate with your frontend! 🚀
