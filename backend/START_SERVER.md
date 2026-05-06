# 🚀 Backend Server - Quick Start Guide

## ✅ Server is Now Complete!

Your backend server is ready with all API routes.

---

## 🏃 Start the Server

### Option 1: Normal Start
```bash
cd backend
npm start
```

### Option 2: Development Mode (Auto-reload)
```bash
cd backend
npm run dev
```

---

## 🧪 Test the Server

### 1. Check if Server is Running

Open your browser and visit:
```
http://localhost:5000
```

You should see:
```json
{
  "message": "GrabTask API Server",
  "version": "1.0.0",
  "status": "Ready",
  "database": "grabtask",
  "endpoints": { ... }
}
```

### 2. Health Check
```
http://localhost:5000/health
```

Expected response:
```json
{
  "status": "OK",
  "message": "Server is running",
  "database": "Connected",
  "timestamp": "2026-05-05T..."
}
```

### 3. Test MongoDB Connection
```
http://localhost:5000/api/test
```

Expected response:
```json
{
  "success": true,
  "message": "MongoDB is working perfectly!",
  "database": "grabtask",
  "collections": ["users", "recharges", ...],
  "stats": { ... }
}
```

---

## 📡 Available API Endpoints

### Basic Routes
- `GET /` - API information
- `GET /health` - Health check
- `GET /api/test` - MongoDB test

### User Routes
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Statistics
- `GET /api/stats` - Get platform statistics

---

## 🧪 Quick Test Commands

### Using cURL:

```bash
# Test health
curl http://localhost:5000/health

# Test MongoDB
curl http://localhost:5000/api/test

# Get all users
curl http://localhost:5000/api/users

# Create a user
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "phone": "+1234567890"
  }'

# Get statistics
curl http://localhost:5000/api/stats
```

---

## 🔧 Troubleshooting

### Issue: Port 5000 already in use

**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change port in .env
PORT=5001
```

### Issue: MongoDB connection error

**Solution:**
1. Check `.env` file has correct MongoDB URI
2. Verify IP is whitelisted in MongoDB Atlas
3. Check database user permissions

### Issue: "Cannot GET /"

**Solution:**
- Make sure server is running
- Check console for errors
- Verify port number

---

## 📊 Expected Console Output

When server starts successfully:
```
🔄 Connecting to MongoDB...
📍 Database: grabtask
✅ Connected to MongoDB successfully
📦 Using database: grabtask
🚀 Server is running on port 5000
📍 API URL: http://localhost:5000

✨ MongoDB connected! You can now create your API routes.
```

---

## 🎯 Next Steps

1. ✅ Server is running
2. ✅ MongoDB is connected
3. ✅ API routes are working
4. 🔜 Create collections: `npm run setup`
5. 🔜 Test all endpoints
6. 🔜 Connect frontend to backend

---

## 📝 Environment Variables

Make sure your `.env` file has:

```env
PORT=5000
MONGODB_URI="mongodb+srv://grabDB:9BsztBD8C2RHkWVY@cluster0.ba90y0b.mongodb.net/grabtask?retryWrites=true&w=majority&appName=Cluster0"
DB_NAME=grabtask
```

---

## 🔥 Common Commands

```bash
# Start server
npm start

# Start with auto-reload
npm run dev

# Setup database collections
npm run setup

# Stop server
Ctrl + C
```

---

## ✨ Your Backend is Ready!

Server URL: `http://localhost:5000`

Test it now! 🚀
