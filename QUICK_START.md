# ⚡ Quick Start Guide

## 🚀 Start in 3 Steps

### 1️⃣ Start Backend
```bash
cd backend
npm run dev
```
✅ Should see: `🚀 Server is running on port 5000`

### 2️⃣ Start Frontend
```bash
cd frontend
npm run dev
```
✅ Should see: `✓ Ready in X ms`

### 3️⃣ Test
Open browser: `http://localhost:3000/register`

---

## 🔐 Test Credentials

**Register:**
- Email: `test@example.com`
- Password: `123456`
- Invitation: `TEST123`

**Login:**
- Email: `test@example.com`
- Password: `123456`

---

## 📍 Important URLs

| URL | Description |
|-----|-------------|
| `http://localhost:3000` | Frontend home |
| `http://localhost:3000/register` | Registration page |
| `http://localhost:3000/login` | Login page |
| `http://localhost:3000/home` | Protected home page |
| `http://localhost:3000/api/auth/session` | Check session (JSON) |
| `http://localhost:5000` | Backend API |

---

## 🛠️ Quick Fixes

### Error: CLIENT_FETCH_ERROR
```bash
cd frontend
rm -rf .next
npm run dev
```

### Error: MongoDB connection
Check `backend/.env` → MongoDB URI

### Error: CORS
Check `backend/server.js` → CORS origin

---

## 📝 Environment Files

### backend/.env
```env
PORT=5000
MONGODB_URI=mongodb+srv://...
DB_NAME=GrabDB
```

### frontend/.env
```env
NEXTAUTH_SECRET=vyp5McE5jP/jo7SH59hSHv2ffFEUu0ExrlSIvN0/jl0
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## 🎯 Key Files

| File | Purpose |
|------|---------|
| `backend/server.js` | Auth API routes |
| `frontend/src/app/api/auth/[...nextauth]/route.js` | NextAuth config |
| `frontend/src/app/login/page.jsx` | Login page |
| `frontend/src/app/register/page.jsx` | Register page |
| `frontend/src/middleware.js` | Route protection |

---

## ✅ Success Checklist

- [ ] Backend running (port 5000)
- [ ] Frontend running (port 3000)
- [ ] MongoDB connected
- [ ] Can register user
- [ ] Can login
- [ ] Redirects to /home
- [ ] Session persists

---

## 🆘 Need Help?

1. Check `AUTHENTICATION_SUMMARY.md` - Complete guide
2. Check `TEST_AUTHENTICATION.md` - Testing guide
3. Check `NEXTAUTH_FIXED.md` - Error solutions

---

**Status:** ✅ Ready to use!
