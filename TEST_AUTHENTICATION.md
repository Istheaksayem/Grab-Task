# 🧪 Authentication Testing Guide

## Quick Test Checklist

### ✅ Step 1: Start Backend
```bash
cd backend
npm run dev
```

**Expected Output:**
```
🔄 Connecting to MongoDB...
✅ Connected to MongoDB successfully
🚀 Server is running on port 5000
```

### ✅ Step 2: Start Frontend
```bash
cd frontend
npm run dev
```

**Expected Output:**
```
✓ Ready in 2s
○ Local: http://localhost:3000
```

### ✅ Step 3: Test NextAuth API Endpoint

Open browser and go to:
```
http://localhost:3000/api/auth/session
```

**Expected Response (before login):**
```json
{}
```

**If you see HTML or error:** NextAuth is not configured correctly.

### ✅ Step 4: Test Registration

1. Go to: `http://localhost:3000/register`
2. Fill the form:
   ```
   Email: test@example.com
   Password: 123456
   Confirm Password: 123456
   Invitation Code: TEST123
   ```
3. Click "Register"

**Expected:**
- ✅ Green success message appears
- ✅ Redirects to `/login` after 2 seconds

**If error appears:**
- Check backend console for errors
- Check browser console (F12)
- Verify MongoDB is connected

### ✅ Step 5: Test Login

1. Go to: `http://localhost:3000/login`
2. Enter credentials:
   ```
   Email: test@example.com
   Password: 123456
   ```
3. Click "Login"

**Expected:**
- ✅ Redirects to `/home` immediately
- ✅ No error messages

**If error appears:**
- Red error message: "Invalid email or password"
  - Check if user was created in MongoDB
  - Verify password is correct
- Console error: Check browser console (F12)

### ✅ Step 6: Verify Session

After successful login, go to:
```
http://localhost:3000/api/auth/session
```

**Expected Response:**
```json
{
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "test@example.com",
    "name": "test",
    "role": "user",
    "vipTier": "Regular",
    "balance": 0
  },
  "expires": "2026-06-05T12:00:00.000Z"
}
```

### ✅ Step 7: Test Protected Routes

Try accessing:
```
http://localhost:3000/home
```

**If logged in:** ✅ Page loads
**If not logged in:** ✅ Redirects to `/login`

### ✅ Step 8: Test Logout

In browser console (F12), run:
```javascript
fetch('/api/auth/signout', { method: 'POST' })
  .then(() => window.location.href = '/login')
```

**Expected:**
- ✅ Redirects to login page
- ✅ Session is cleared
- ✅ Accessing `/home` redirects to `/login`

## 🐛 Troubleshooting

### Problem: "CLIENT_FETCH_ERROR"

**Symptoms:**
```
[next-auth][error][CLIENT_FETCH_ERROR]
"Unexpected token '<', "<!DOCTYPE "... is not valid JSON"
```

**Solution:**
1. Stop dev server (Ctrl+C)
2. Delete `.next` folder:
   ```bash
   cd frontend
   rm -rf .next
   # or on Windows:
   rmdir /s .next
   ```
3. Restart:
   ```bash
   npm run dev
   ```

### Problem: "Invalid email or password"

**Check:**
1. User exists in MongoDB:
   ```bash
   # In MongoDB Compass or Atlas
   # Check GrabDB.users collection
   ```
2. Password was hashed correctly
3. Backend is running and accessible

**Test backend directly:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}'
```

**Expected:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": "...",
    "email": "test@example.com",
    ...
  }
}
```

### Problem: Session not persisting

**Check:**
1. Browser cookies enabled
2. `NEXTAUTH_SECRET` is set in `.env`
3. No browser extensions blocking cookies

**Verify cookies:**
1. Open DevTools (F12)
2. Go to Application > Cookies
3. Should see: `next-auth.session-token`

### Problem: CORS error

**Symptoms:**
```
Access to fetch at 'http://localhost:5000/api/auth/login' 
from origin 'http://localhost:3000' has been blocked by CORS
```

**Solution:**
Check `backend/server.js`:
```javascript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));
```

### Problem: MongoDB connection error

**Symptoms:**
```
❌ MongoDB connection error
```

**Check:**
1. MongoDB URI in `backend/.env`
2. IP whitelist in MongoDB Atlas
3. Database user permissions
4. Network connection

## 📊 Test Results Template

Use this to track your testing:

```
✅ Backend started successfully
✅ Frontend started successfully
✅ /api/auth/session returns JSON
✅ Registration works
✅ User created in MongoDB
✅ Login works
✅ Session persists
✅ Protected routes redirect
✅ Logout works

Issues found:
- None

Notes:
- All tests passed
```

## 🎯 Quick Debug Commands

### Check if backend is running:
```bash
curl http://localhost:5000
```

### Check if NextAuth API is accessible:
```bash
curl http://localhost:3000/api/auth/session
```

### Test registration:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test2@example.com",
    "password":"123456",
    "invitationCode":"TEST123"
  }'
```

### Test login:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test2@example.com",
    "password":"123456"
  }'
```

## ✅ Success Criteria

Your authentication is working correctly if:

1. ✅ No console errors
2. ✅ Can register new users
3. ✅ Can login with credentials
4. ✅ Session persists on refresh
5. ✅ Protected routes redirect when not logged in
6. ✅ Can access protected routes when logged in
7. ✅ Can logout successfully

---

**All tests passing?** 🎉 Your authentication system is ready!
