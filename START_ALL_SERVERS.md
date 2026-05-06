# 🚀 Start All Servers - Quick Guide

## Complete System Startup

To run the complete GrabTask application with real-time chat, you need to start **3 servers**:

---

## 📋 Prerequisites

1. **MongoDB** must be running
2. **Node.js** installed
3. All dependencies installed (`npm install` in each folder)

---

## 🔥 Quick Start (3 Terminals)

### Terminal 1: Chat Server
```bash
cd chat-server
npm start
```
✅ Runs on: `http://localhost:3001`
✅ Handles: Real-time chat with Socket.IO

---

### Terminal 2: Backend Server
```bash
cd backend
npm start
```
✅ Runs on: `http://localhost:5000`
✅ Handles: Authentication, recharge, withdrawal, admin APIs

---

### Terminal 3: Frontend
```bash
cd frontend
npm run dev
```
✅ Runs on: `http://localhost:3000`
✅ Handles: User interface, admin dashboard

---

## ✅ Verify Everything is Running

Open your browser and check:

1. **Frontend**: http://localhost:3000
   - Should show the login page
   
2. **Backend**: http://localhost:5000
   - Should show "GrabTask Backend API is running"
   
3. **Chat Server**: http://localhost:3001
   - Should show "GrabTask Chat Server" with endpoints

---

## 🧪 Test the Chat System

### As User:
1. Login at http://localhost:3000
2. Click **Service** in bottom navbar
3. Send a message
4. See admin online/offline status

### As Admin:
1. Login with admin account
2. Go to **Admin → Support**
3. See user messages
4. Reply in real-time

---

## 🐛 Troubleshooting

### MongoDB not running?
```bash
# Windows
net start MongoDB

# Mac/Linux
sudo systemctl start mongod
```

### Port already in use?
```bash
# Find and kill process on port 3000
npx kill-port 3000

# Find and kill process on port 5000
npx kill-port 5000

# Find and kill process on port 3001
npx kill-port 3001
```

### Dependencies not installed?
```bash
# Install all dependencies
cd backend && npm install
cd ../frontend && npm install
cd ../chat-server && npm install
```

---

## 📝 Environment Variables

Make sure these files exist:

### `backend/.env`
```env
MONGODB_URI=mongodb://localhost:27017/grabtask
JWT_SECRET=your-secret-key
PORT=5000
```

### `frontend/.env`
```env
NEXTAUTH_SECRET=vyp5McE5jP/jo7SH59hSHv2ffFEUu0ExrlSIvN0/jl0
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_CHAT_SERVER_URL=http://localhost:3001
```

### `chat-server/.env`
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/grabtask-chat
JWT_SECRET=your-chat-secret-key
CORS_ORIGIN=http://localhost:3000
SOCKET_PATH=/socket.io
NODE_ENV=development
```

---

## 🎯 Startup Order (Important!)

**Always start in this order:**

1. **MongoDB** (must be running first)
2. **Chat Server** (port 3001)
3. **Backend Server** (port 5000)
4. **Frontend** (port 3000)

---

## 🛑 Stop All Servers

Press `Ctrl + C` in each terminal to stop the servers.

---

## 🔄 Restart After Code Changes

### Frontend Changes
- Next.js auto-reloads (no restart needed)

### Backend Changes
```bash
# Stop with Ctrl+C, then:
npm start
```

### Chat Server Changes
```bash
# Stop with Ctrl+C, then:
npm start
```

---

## ✅ System Status Check

All systems running correctly when you see:

```
✅ MongoDB: Connected
✅ Chat Server: Running on port 3001
✅ Backend: Running on port 5000
✅ Frontend: Running on port 3000
✅ Socket.IO: Connected
```

---

## 🎉 You're Ready!

Once all servers are running:
- Users can login and use the app
- Real-time chat works
- Admin dashboard is accessible
- All features are functional

Happy coding! 🚀
