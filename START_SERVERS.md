# 🚀 How to Start Your Application

## Quick Start Guide

### Step 1: Open Two Terminals

You need **TWO separate terminals** (or terminal tabs):
- Terminal 1: For Backend
- Terminal 2: For Frontend

---

## Terminal 1 - Backend Server

```bash
# Navigate to backend folder
cd backend

# Start the backend server
npm start
```

**Wait for these messages:**
```
🔄 Connecting to MongoDB...
📍 Database: GrabDB
✅ Connected to MongoDB successfully
📦 Using database: GrabDB
🚀 Server is running on port 5000
📍 API URL: http://localhost:5000
```

**✅ Backend is ready when you see all these messages!**

---

## Terminal 2 - Frontend Server

**IMPORTANT: Only start frontend AFTER backend is running!**

```bash
# Navigate to frontend folder
cd frontend

# Start the frontend server
npm run dev
```

**Wait for these messages:**
```
▲ Next.js 16.2.4
- Local:        http://localhost:3000
- Network:      http://192.168.x.x:3000

✓ Ready in X.Xs
```

**✅ Frontend is ready when you see "Ready"!**

---

## Step 2: Open Browser

```
http://localhost:3000
```

---

## ✅ Verification

### Check Backend:
Open in browser: `http://localhost:5000/`

Should see:
```json
{
  "message": "GrabTask API Server",
  "version": "1.0.0",
  "status": "Ready"
}
```

### Check Frontend:
Open in browser: `http://localhost:3000/`

Should see the login page.

---

## 🐛 Troubleshooting

### Problem: Backend won't start

**Error**: `Port 5000 is already in use`

**Solution**:
```bash
# Find what's using port 5000
lsof -i :5000

# Kill that process
kill -9 <PID>

# Or change port in backend/.env
PORT=5001
```

### Problem: MongoDB connection failed

**Error**: `MongoDB connection error: querySrv ECONNREFUSED`

**Solution**:
1. Check `backend/.env` file
2. Make sure MongoDB URI has no quotes
3. Verify password is correct
4. Check IP is whitelisted in MongoDB Atlas

### Problem: Frontend shows CLIENT_FETCH_ERROR

**Solution**:
1. Make sure backend is running FIRST
2. Check backend console for errors
3. Verify backend shows "Server is running on port 5000"
4. Restart frontend after backend is ready

---

## 📋 Startup Checklist

Before starting:
- [ ] MongoDB Atlas is accessible
- [ ] `backend/.env` file exists with correct MongoDB URI
- [ ] `frontend/.env` file exists with correct API URL
- [ ] Node.js is installed
- [ ] Dependencies are installed (`npm install` in both folders)

Starting:
- [ ] Open Terminal 1
- [ ] Navigate to `backend` folder
- [ ] Run `npm start`
- [ ] Wait for "Connected to MongoDB successfully"
- [ ] Wait for "Server is running on port 5000"
- [ ] Open Terminal 2
- [ ] Navigate to `frontend` folder
- [ ] Run `npm run dev`
- [ ] Wait for "Ready"
- [ ] Open browser to `http://localhost:3000`

---

## 🎯 Common Mistakes

### ❌ Starting frontend before backend
**Result**: CLIENT_FETCH_ERROR

**Fix**: Always start backend FIRST, wait for it to connect to MongoDB, THEN start frontend.

### ❌ Closing backend terminal
**Result**: Frontend can't connect to API

**Fix**: Keep both terminals open while developing.

### ❌ Wrong .env files
**Result**: Connection errors

**Fix**: Check both `.env` files have correct values.

---

## 💡 Pro Tips

1. **Use Terminal Tabs**: Most terminals support tabs (Ctrl+Shift+T)
2. **Keep Terminals Open**: Don't close them while developing
3. **Check Logs**: Always check backend console for errors
4. **Restart Order**: If restarting, stop frontend first, then backend
5. **Browser Console**: Press F12 to see frontend errors

---

## 🔄 Restart Sequence

If you need to restart everything:

### Step 1: Stop Everything
```bash
# In both terminals, press:
Ctrl + C
```

### Step 2: Start Backend
```bash
# Terminal 1
cd backend
npm start
# Wait for MongoDB connection
```

### Step 3: Start Frontend
```bash
# Terminal 2
cd frontend
npm run dev
# Wait for "Ready"
```

---

## ✅ Success Indicators

**Backend Terminal:**
```
✅ Connected to MongoDB successfully
🚀 Server is running on port 5000
```

**Frontend Terminal:**
```
✓ Ready in X.Xs
```

**Browser:**
- Can access `http://localhost:3000`
- Login page loads
- No errors in console (F12)

---

## 🎉 You're Ready!

When you see all success indicators:
1. ✅ Backend connected to MongoDB
2. ✅ Backend server running
3. ✅ Frontend server ready
4. ✅ Browser shows login page

**Start using your application!** 🚀

---

## 📞 Need Help?

If you're still having issues:
1. Check `NEXTAUTH_ERROR_FIX.md` for detailed troubleshooting
2. Make sure both `.env` files are correct
3. Verify MongoDB connection string
4. Check firewall/antivirus isn't blocking ports
5. Try restarting your computer (last resort)

**Most common fix**: Start backend FIRST, wait for MongoDB connection, THEN start frontend! 💡
