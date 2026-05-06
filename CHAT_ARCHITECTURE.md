# 🏗️ Real-time Chat System - Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         GrabTask Platform                        │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐         ┌──────────────────┐
│                  │         │                  │         │                  │
│  User Frontend   │◄───────►│  Chat Server     │◄───────►│  MongoDB         │
│  (port 3000)     │         │  (port 3001)     │         │  (port 27017)    │
│                  │         │                  │         │                  │
└──────────────────┘         └──────────────────┘         └──────────────────┘
        │                            │
        │                            │
        │                            │
        ▼                            ▼
┌──────────────────┐         ┌──────────────────┐
│                  │         │                  │
│  Admin Frontend  │         │  Backend Server  │
│  (port 3000)     │         │  (port 5000)     │
│                  │         │                  │
└──────────────────┘         └──────────────────┘
```

---

## Component Architecture

### 1. Frontend Layer

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (Next.js)                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────┐         ┌────────────────────┐     │
│  │  User Chat Widget  │         │  Admin Dashboard   │     │
│  │  /service          │         │  /admin/support    │     │
│  └────────────────────┘         └────────────────────┘     │
│           │                              │                  │
│           └──────────────┬───────────────┘                  │
│                          │                                  │
│                  ┌───────▼────────┐                         │
│                  │  useSocket()   │                         │
│                  │  Custom Hook   │                         │
│                  └───────┬────────┘                         │
│                          │                                  │
│                  ┌───────▼────────┐                         │
│                  │  Socket.IO     │                         │
│                  │  Client        │                         │
│                  └────────────────┘                         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 2. Chat Server Layer

```
┌─────────────────────────────────────────────────────────────┐
│                   Chat Server (Express + Socket.IO)          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Socket.IO Server                         │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │  Authentication Middleware (JWT)               │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │  Chat Handler (Event Listeners)                │  │  │
│  │  │  - send_message                                 │  │  │
│  │  │  - join_room                                    │  │  │
│  │  │  - typing_start/stop                            │  │  │
│  │  │  - mark_read                                    │  │  │
│  │  │  - get_users_with_messages                      │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              REST API Routes                          │  │
│  │  - POST /api/auth/chat-login                         │  │
│  │  - GET  /api/auth/verify                             │  │
│  │  - GET  /api/messages                                │  │
│  │  - GET  /api/messages/support                        │  │
│  │  - PUT  /api/messages/:id/read                       │  │
│  │  - DELETE /api/messages/:id                          │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 3. Database Layer

```
┌─────────────────────────────────────────────────────────────┐
│                      MongoDB                                 │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────┐         ┌────────────────────┐     │
│  │  ChatUser          │         │  Message           │     │
│  │  Collection        │         │  Collection        │     │
│  ├────────────────────┤         ├────────────────────┤     │
│  │  - email           │         │  - sender          │     │
│  │  - name            │         │  - receiver        │     │
│  │  - role            │         │  - content         │     │
│  │  - status          │         │  - type            │     │
│  │  - lastSeen        │         │  - status          │     │
│  │  - socketId        │         │  - isSupport       │     │
│  │  - avatar          │         │  - attachments     │     │
│  └────────────────────┘         │  - readAt          │     │
│                                  │  - deletedBy       │     │
│                                  └────────────────────┘     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

### User Sends Message to Support

```
┌──────────┐                                                    ┌──────────┐
│  User    │                                                    │  Admin   │
│  Widget  │                                                    │Dashboard │
└────┬─────┘                                                    └────┬─────┘
     │                                                               │
     │ 1. Type message                                              │
     │                                                               │
     │ 2. Click Send                                                │
     │                                                               │
     │ 3. emit('send_message')                                      │
     ├──────────────────────────────────────────┐                  │
     │                                           │                  │
     │                                           ▼                  │
     │                                  ┌────────────────┐          │
     │                                  │  Chat Server   │          │
     │                                  │                │          │
     │                                  │ 4. Validate    │          │
     │                                  │ 5. Save to DB  │          │
     │                                  │ 6. Emit events │          │
     │                                  └────────┬───────┘          │
     │                                           │                  │
     │ 7. on('message_sent')                    │                  │
     │◄──────────────────────────────────────────┤                  │
     │                                           │                  │
     │ 8. Display message                        │                  │
     │                                           │                  │
     │                                           │ 9. on('new_support_message')
     │                                           ├─────────────────►│
     │                                           │                  │
     │                                           │  10. Show notification
     │                                           │                  │
     │                                           │  11. Update user list
     │                                           │                  │
```

### Admin Replies to User

```
┌──────────┐                                                    ┌──────────┐
│  Admin   │                                                    │  User    │
│Dashboard │                                                    │  Widget  │
└────┬─────┘                                                    └────┬─────┘
     │                                                               │
     │ 1. Select user                                               │
     │                                                               │
     │ 2. emit('join_room', {userId})                               │
     ├──────────────────────────────────────────┐                  │
     │                                           │                  │
     │                                           ▼                  │
     │                                  ┌────────────────┐          │
     │                                  │  Chat Server   │          │
     │                                  │                │          │
     │                                  │ 3. Join room   │          │
     │                                  │    user_123    │          │
     │                                  └────────┬───────┘          │
     │                                           │                  │
     │ 4. on('room_joined')                     │                  │
     │◄──────────────────────────────────────────┤                  │
     │                                           │                  │
     │ 5. Type message                           │                  │
     │                                           │                  │
     │ 6. emit('send_message', {receiverId})    │                  │
     ├──────────────────────────────────────────►│                  │
     │                                           │                  │
     │                                           │ 7. Save to DB    │
     │                                           │                  │
     │ 8. on('message_sent')                    │                  │
     │◄──────────────────────────────────────────┤                  │
     │                                           │                  │
     │ 9. Display message                        │                  │
     │                                           │                  │
     │                                           │ 10. on('new_message')
     │                                           ├─────────────────►│
     │                                           │                  │
     │                                           │  11. Display message
     │                                           │                  │
```

---

## Room Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Socket.IO Rooms                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │  admin_room                                         │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐         │    │
│  │  │ Admin 1  │  │ Admin 2  │  │ Admin 3  │         │    │
│  │  └──────────┘  └──────────┘  └──────────┘         │    │
│  │                                                     │    │
│  │  Purpose: Receive all new support messages         │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │  user_123                                           │    │
│  │  ┌──────────┐  ┌──────────┐                        │    │
│  │  │ User 123 │  │ Admin 1  │  (Admin joined)        │    │
│  │  └──────────┘  └──────────┘                        │    │
│  │                                                     │    │
│  │  Purpose: Private conversation between user & admin│    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │  user_456                                           │    │
│  │  ┌──────────┐  ┌──────────┐                        │    │
│  │  │ User 456 │  │ Admin 2  │  (Admin joined)        │    │
│  │  └──────────┘  └──────────┘                        │    │
│  │                                                     │    │
│  │  Purpose: Private conversation between user & admin│    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │  user_789                                           │    │
│  │  ┌──────────┐                                       │    │
│  │  │ User 789 │  (No admin joined yet)               │    │
│  │  └──────────┘                                       │    │
│  │                                                     │    │
│  │  Purpose: User's personal room, waiting for admin  │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Authentication Flow

```
┌──────────┐                                                    ┌──────────┐
│ Frontend │                                                    │  Chat    │
│          │                                                    │  Server  │
└────┬─────┘                                                    └────┬─────┘
     │                                                               │
     │ 1. User logs in via NextAuth                                 │
     │    (Main app authentication)                                 │
     │                                                               │
     │ 2. POST /api/auth/chat-login                                 │
     │    { email, name, role }                                     │
     ├──────────────────────────────────────────────────────────────►
     │                                                               │
     │                                          3. Find/Create user  │
     │                                             in ChatUser DB    │
     │                                                               │
     │                                          4. Generate JWT      │
     │                                             token (7 days)    │
     │                                                               │
     │ 5. Response: { token, user }                                 │
     │◄──────────────────────────────────────────────────────────────
     │                                                               │
     │ 6. Store token in state                                      │
     │                                                               │
     │ 7. Connect Socket.IO with token                              │
     │    io(url, { auth: { token } })                              │
     ├──────────────────────────────────────────────────────────────►
     │                                                               │
     │                                          8. Verify JWT token  │
     │                                             in middleware     │
     │                                                               │
     │                                          9. Attach user to    │
     │                                             socket object     │
     │                                                               │
     │ 10. on('connect') - Connection established                   │
     │◄──────────────────────────────────────────────────────────────
     │                                                               │
     │ 11. Ready to send/receive messages                           │
     │                                                               │
```

---

## Message Status Flow

```
Message Lifecycle:

1. SENT (Clock icon)
   ↓
   User sends message
   ↓
   Saved to database with status: 'sent'
   ↓
   
2. DELIVERED (Double checkmark, light)
   ↓
   Receiver is online and receives message
   ↓
   Status updated to: 'delivered'
   ↓
   
3. READ (Double checkmark, dark)
   ↓
   Receiver opens chat and views message
   ↓
   emit('mark_read', { messageId })
   ↓
   Status updated to: 'read'
   ↓
   readAt timestamp recorded
```

---

## Typing Indicator Flow

```
User starts typing:
1. User types in input
2. emit('typing_start')
3. Server broadcasts to receiver
4. Receiver shows typing indicator

User stops typing:
1. 2 seconds of inactivity
2. emit('typing_stop')
3. Server broadcasts to receiver
4. Receiver hides typing indicator
```

---

## Scalability Considerations

### Current Architecture (Single Server)
```
Frontend → Chat Server → MongoDB
           (Single Instance)
```

### Scalable Architecture (Future)
```
                    ┌─────────────┐
                    │   Redis     │
                    │  (Adapter)  │
                    └──────┬──────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
   ┌────▼────┐       ┌────▼────┐       ┌────▼────┐
   │ Chat    │       │ Chat    │       │ Chat    │
   │ Server 1│       │ Server 2│       │ Server 3│
   └────┬────┘       └────┬────┘       └────┬────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
                    ┌──────▼──────┐
                    │   MongoDB   │
                    │  (Replica)  │
                    └─────────────┘
```

---

## Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│  Layer 1: Transport Security                                 │
│  - HTTPS/WSS in production                                   │
│  - TLS encryption                                            │
└─────────────────────────────────────────────────────────────┘
                           │
┌─────────────────────────▼───────────────────────────────────┐
│  Layer 2: Authentication                                     │
│  - JWT tokens (7 day expiry)                                │
│  - Token validation on every socket connection              │
└─────────────────────────────────────────────────────────────┘
                           │
┌─────────────────────────▼───────────────────────────────────┐
│  Layer 3: Authorization                                      │
│  - Role-based access (user, admin, support)                 │
│  - Room access control                                       │
│  - Message ownership validation                             │
└─────────────────────────────────────────────────────────────┘
                           │
┌─────────────────────────▼───────────────────────────────────┐
│  Layer 4: Data Validation                                    │
│  - Input sanitization                                        │
│  - File type/size validation                                │
│  - XSS prevention                                            │
└─────────────────────────────────────────────────────────────┘
                           │
┌─────────────────────────▼───────────────────────────────────┐
│  Layer 5: Database Security                                  │
│  - MongoDB authentication                                    │
│  - Encrypted connections                                     │
│  - Soft delete (deletedBy array)                            │
└─────────────────────────────────────────────────────────────┘
```

---

## Performance Optimization

### Frontend
- React hooks for state management
- Memoization for expensive operations
- Virtual scrolling for long message lists
- Lazy loading of images
- Debounced typing indicators

### Backend
- MongoDB indexes on frequently queried fields
- Connection pooling
- Event-driven architecture (no polling)
- Efficient room management
- Message pagination

### Network
- WebSocket for real-time (no HTTP overhead)
- Binary protocol for efficiency
- Automatic reconnection
- Message queuing during disconnect

---

## Monitoring & Logging

```
┌─────────────────────────────────────────────────────────────┐
│  Application Logs                                            │
│  - Connection events (connect, disconnect)                   │
│  - Message events (send, receive)                           │
│  - Error events                                              │
│  - Authentication events                                     │
└─────────────────────────────────────────────────────────────┘
                           │
┌─────────────────────────▼───────────────────────────────────┐
│  Metrics                                                     │
│  - Active connections                                        │
│  - Messages per second                                       │
│  - Average response time                                     │
│  - Error rate                                                │
└─────────────────────────────────────────────────────────────┘
                           │
┌─────────────────────────▼───────────────────────────────────┐
│  Alerts                                                      │
│  - High error rate                                           │
│  - Connection failures                                       │
│  - Database issues                                           │
│  - Performance degradation                                   │
└─────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Frontend
- **Framework**: Next.js 16.2.4
- **UI Library**: React 19.2.4
- **Real-time**: Socket.IO Client
- **State Management**: React Hooks
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

### Backend (Chat Server)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Real-time**: Socket.IO Server
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT (jsonwebtoken)
- **Security**: CORS, bcryptjs

### Database
- **Primary**: MongoDB
- **Collections**: ChatUser, Message
- **Indexes**: sender, receiver, isSupport, status, createdAt

---

## Deployment Architecture (Production)

```
┌─────────────────────────────────────────────────────────────┐
│                      Load Balancer                           │
│                      (Nginx/HAProxy)                         │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
   ┌────▼────┐      ┌───▼────┐      ┌───▼────┐
   │Frontend │      │Frontend│      │Frontend│
   │Instance │      │Instance│      │Instance│
   └────┬────┘      └───┬────┘      └───┬────┘
        │               │               │
        └───────────────┼───────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
   ┌────▼────┐     ┌───▼────┐     ┌───▼────┐
   │  Chat   │     │  Chat  │     │  Chat  │
   │ Server  │     │ Server │     │ Server │
   └────┬────┘     └───┬────┘     └───┬────┘
        │              │              │
        └──────────────┼──────────────┘
                       │
              ┌────────▼────────┐
              │  MongoDB Atlas  │
              │   (Replica Set) │
              └─────────────────┘
```

---

This architecture provides:
✅ Real-time bidirectional communication
✅ Scalable room-based messaging
✅ Secure authentication & authorization
✅ Efficient data flow
✅ High performance
✅ Production-ready design
