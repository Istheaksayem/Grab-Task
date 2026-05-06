# 💬 GrabTask Chat Server

Real-time chat server built with Socket.IO, Express, and MongoDB for the GrabTask platform.

## 🚀 Features

- ✅ Real-time messaging with Socket.IO
- ✅ User-to-user chat
- ✅ Support chat (user to admin/support)
- ✅ Message status (sent, delivered, read)
- ✅ Typing indicators
- ✅ Online/offline status
- ✅ Message history
- ✅ Unread message count
- ✅ JWT authentication
- ✅ MongoDB persistence
- ✅ CORS enabled
- ✅ RESTful API endpoints

---

## 📦 Installation

### Step 1: Install Dependencies

```bash
cd chat-server
npm install
```

### Step 2: Configure Environment

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=3001
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CORS_ORIGIN=http://localhost:3000
```

### Step 3: Start Server

```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

---

## 🔌 API Endpoints

### Authentication

#### POST /api/auth/chat-login
Get chat authentication token.

**Request**:
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "role": "user"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Chat authentication successful",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user",
      "status": "online"
    }
  }
}
```

#### GET /api/auth/verify
Verify authentication token.

**Headers**:
```
Authorization: Bearer <token>
```

---

### Messages

#### GET /api/messages
Get user's messages.

**Query Parameters**:
- `limit`: Number of messages (default: 50)
- `skip`: Skip messages (default: 0)
- `isSupport`: Filter support messages (true/false)

**Headers**:
```
Authorization: Bearer <token>
```

#### GET /api/messages/support
Get support messages.

#### PUT /api/messages/:id/read
Mark message as read.

#### DELETE /api/messages/:id
Delete message.

#### GET /api/messages/unread/count
Get unread message count.

---

## 🔌 Socket.IO Events

### Client → Server

#### `send_message`
Send a new message.

**Payload**:
```javascript
{
  content: "Hello!",
  receiverId: "user_id", // null for support
  isSupport: false,
  type: "text",
  attachments: []
}
```

#### `typing_start`
Notify that user is typing.

**Payload**:
```javascript
{
  receiverId: "user_id" // null for support
}
```

#### `typing_stop`
Notify that user stopped typing.

#### `mark_read`
Mark message as read.

**Payload**:
```javascript
{
  messageId: "message_id"
}
```

---

### Server → Client

#### `message_sent`
Confirmation that message was sent.

#### `new_message`
New message received.

#### `new_support_message`
New support message (for admin/support).

#### `user_typing`
User is typing.

#### `user_stopped_typing`
User stopped typing.

#### `message_read`
Message was read by recipient.

#### `online_users`
List of online users.

#### `message_error`
Error sending message.

---

## 💻 Client Integration

### 1. Install Socket.IO Client

```bash
npm install socket.io-client
```

### 2. Connect to Chat Server

```javascript
import { io } from 'socket.io-client';

// Get chat token first
const response = await fetch('http://localhost:3001/api/auth/chat-login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    name: 'John Doe',
    role: 'user'
  })
});

const { data } = await response.json();
const token = data.token;

// Connect to Socket.IO
const socket = io('http://localhost:3001', {
  auth: { token },
  path: '/socket.io'
});

// Listen for connection
socket.on('connect', () => {
  console.log('Connected to chat server');
});

// Listen for new messages
socket.on('new_message', (message) => {
  console.log('New message:', message);
});

// Send message
socket.emit('send_message', {
  content: 'Hello!',
  receiverId: null, // null for support
  isSupport: true,
  type: 'text'
});
```

---

## 🗂️ Project Structure

```
chat-server/
├── src/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── models/
│   │   ├── User.js            # User model
│   │   └── Message.js         # Message model
│   ├── routes/
│   │   ├── auth.js            # Auth routes
│   │   └── messages.js        # Message routes
│   ├── socket/
│   │   └── chatHandler.js     # Socket.IO handlers
│   └── middleware/
│       └── auth.js            # Auth middleware
├── server.js                  # Main server file
├── .env                       # Environment variables
├── .env.example               # Example env file
├── package.json               # Dependencies
└── README.md                  # This file
```

---

## 🔒 Security

- JWT authentication for all connections
- Token verification on Socket.IO connection
- User authorization for message access
- CORS configuration
- Environment variables for secrets

---

## 📊 Database Models

### User Model
```javascript
{
  email: String (unique),
  name: String,
  role: String (user/admin/support),
  avatar: String,
  status: String (online/offline/away),
  lastSeen: Date,
  socketId: String,
  timestamps: true
}
```

### Message Model
```javascript
{
  sender: ObjectId (ref: User),
  senderEmail: String,
  senderName: String,
  receiver: ObjectId (ref: User),
  receiverEmail: String,
  content: String,
  type: String (text/image/file/system),
  status: String (sent/delivered/read),
  isSupport: Boolean,
  attachments: Array,
  readAt: Date,
  deletedBy: Array,
  timestamps: true
}
```

---

## 🧪 Testing

### Test Health Endpoint
```bash
curl http://localhost:3001/health
```

### Test Chat Login
```bash
curl -X POST http://localhost:3001/api/auth/chat-login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User","role":"user"}'
```

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process using port 3001
lsof -i :3001

# Kill process
kill -9 <PID>
```

### MongoDB Connection Failed
1. Check MongoDB URI in `.env`
2. Verify IP is whitelisted in MongoDB Atlas
3. Check network connection

### Socket.IO Connection Failed
1. Check CORS origin in `.env`
2. Verify token is valid
3. Check firewall settings

---

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3001 |
| MONGODB_URI | MongoDB connection string | - |
| JWT_SECRET | JWT secret key | - |
| CORS_ORIGIN | Allowed CORS origin | http://localhost:3000 |
| SOCKET_PATH | Socket.IO path | /socket.io |
| NODE_ENV | Environment | development |

---

## 🚀 Deployment

### Production Checklist
- [ ] Set strong JWT_SECRET
- [ ] Configure production MongoDB URI
- [ ] Set NODE_ENV=production
- [ ] Configure CORS_ORIGIN
- [ ] Enable HTTPS
- [ ] Set up process manager (PM2)
- [ ] Configure firewall
- [ ] Set up monitoring

---

## 📄 License

MIT

---

## 👨‍💻 Author

GrabTask Team

---

## 🎉 Ready to Use!

Your chat server is now ready! Start the server and integrate it with your frontend application.

```bash
npm run dev
```

Visit: `http://localhost:3001`
