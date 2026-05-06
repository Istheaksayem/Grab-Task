# 🔍 Server Status Check

## Quick Diagnostic Guide

If you're seeing "Chat authentication failed" error, follow these steps:

---

## Step 1: Check if Chat Server is Running

### Open a new terminal and run:
```bash
cd chat-server
npm start
```

### You should see:
```
🚀 ================================
💬 Chat Server is running
📍 Port: 3001
🌐 URL: http://localhost:3001
🔌 Socket.IO: ws://localhost:3001/socket.io
🔒 CORS Origin: http://localhost:3000
🚀 ================================
```

### If you see errors:
- **"Cannot find module"** → Run `npm install` first
- **"Port 3001 already in use"** → Kill the process or change port
- **"MongoDB connection failed"** → Check MongoDB is running

---

## Step 2: Test Chat Server Manually

### Open browser and visit:
```
http://localhost:3001
```

### You should see:
```json
{
  "message": "GrabTask Chat Server",
  "version": "1.0.0",
  "status": "Running",
  "endpoints": { ... }
}
```

### If you see "Cannot GET /":
- Chat server is not running
- Wrong port number
- Server crashed

---

## Step 3: Test Chat Login Endpoint

### Using curl (in terminal):
```bash
curl -X POST http://localhost:3001/api/auth/chat-login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User","role":"user"}'
```

### Expected response:
```json
{
  "success": true,
  "message": "Chat authentication successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "...",
      "email": "test@example.com",
      "name": "Test User",
      "role": "user"
    }
  }
}
```

### If you see error:
```json
{
  "success": false,
  "message": "Chat authentication failed",
  "error": "..."
}
```

Check the chat server terminal for detailed error logs.

---

## Step 4: Check MongoDB Connection

### In chat server terminal, you should see:
```
✅ MongoDB connected successfully
```

### If you see:
```
❌ MongoDB connection failed
```

**Fix:**
1. Check if MongoDB is running:
   ```bash
   # Windows
   net start MongoDB
   
   # Mac/Linux
   sudo systemctl start mongod
   ```

2. Check MongoDB URI in `chat-server/.env`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/grabtask-chat
   ```

3. Test MongoDB connection:
   ```bash
   mongosh
   ```

---

## Step 5: Check Environment Variables

### Verify `chat-server/.env` exists and contains:
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/grabtask-chat
JWT_SECRET=your-secret-key-here
CORS_ORIGIN=http://localhost:3000
SOCKET_PATH=/socket.io
NODE_ENV=development
```

### Verify `frontend/.env` contains:
```env
NEXT_PUBLIC_CHAT_SERVER_URL=http://localhost:3001
```

---

## Step 6: Check All Servers are Running

You need **3 servers** running simultaneously:

### Terminal 1: Chat Server
```bash
cd chat-server
npm start
```
✅ Should show: "Chat Server is running on port 3001"

### Terminal 2: Backend Server
```bash
cd backend
npm start
```
✅ Should show: "Server running on port 5000"

### Terminal 3: Frontend
```bash
cd frontend
npm run dev
```
✅ Should show: "Ready on http://localhost:3000"

---

## Common Issues & Solutions

### Issue 1: "Failed to fetch"
**Cause**: Chat server is not running
**Solution**: Start chat server in a new terminal

### Issue 2: "Chat authentication failed"
**Cause**: MongoDB connection error or JWT_SECRET missing
**Solution**: 
- Check MongoDB is running
- Verify JWT_SECRET in chat-server/.env
- Check chat server logs for detailed error

### Issue 3: "CORS error"
**Cause**: CORS_ORIGIN mismatch
**Solution**: 
- Verify CORS_ORIGIN=http://localhost:3000 in chat-server/.env
- Restart chat server after changing .env

### Issue 4: "Port 3001 already in use"
**Cause**: Another process is using port 3001
**Solution**:
```bash
# Find and kill process
npx kill-port 3001

# Or change port in chat-server/.env
PORT=3002
```

### Issue 5: "Cannot find module"
**Cause**: Dependencies not installed
**Solution**:
```bash
cd chat-server
npm install
```

### Issue 6: "MongoDB connection failed"
**Cause**: MongoDB not running or wrong URI
**Solution**:
- Start MongoDB service
- Check MONGODB_URI in .env
- Test connection with mongosh

---

## Quick Fix Checklist

- [ ] MongoDB is running
- [ ] Chat server is running (port 3001)
- [ ] Backend server is running (port 5000)
- [ ] Frontend is running (port 3000)
- [ ] chat-server/.env exists with correct values
- [ ] frontend/.env has NEXT_PUBLIC_CHAT_SERVER_URL
- [ ] No port conflicts
- [ ] Dependencies installed (npm install in all folders)
- [ ] No firewall blocking ports

---

## Test Everything is Working

1. Open http://localhost:3000
2. Login to the app
3. Go to Service page
4. Check browser console:
   - Should see: "🔄 Requesting chat token from: http://localhost:3001/api/auth/chat-login"
   - Should see: "✅ Chat token obtained successfully"
   - Should see: "✅ Socket connected: [socket-id]"

5. If you see these messages, everything is working! ✅

---

## Still Having Issues?

### Check Browser Console (F12)
Look for detailed error messages

### Check Chat Server Terminal
Look for error logs

### Check Network Tab (F12 → Network)
- Find the request to `/api/auth/chat-login`
- Check status code (should be 200)
- Check response body

### Restart Everything
```bash
# Stop all servers (Ctrl+C in each terminal)
# Then start in order:

# 1. Start MongoDB
# 2. Start Chat Server
cd chat-server && npm start

# 3. Start Backend
cd backend && npm start

# 4. Start Frontend
cd frontend && npm run dev
```

---

## Need More Help?

Refer to:
- `REALTIME_CHAT_COMPLETE.md` - Complete documentation
- `START_ALL_SERVERS.md` - Startup guide
- `CHAT_ARCHITECTURE.md` - Architecture details

Or check the error message in:
- Browser console (F12)
- Chat server terminal
- Backend server terminal
