# 🔐 Role-Based Access Control - Complete Guide

## ✅ System Overview

Your application now has **role-based access control**:
- **Admin users** → Redirected to `/admin` dashboard
- **Regular users** → Redirected to `/home` dashboard

---

## 🎯 How It Works

### 1. User Roles

**Two roles in the system:**
- `role: "admin"` - Admin users (full access)
- `role: "user"` - Regular users (limited access)

### 2. Login Flow

```
User enters credentials → Login → Check role → Redirect

If role = "admin" → /admin (Admin Dashboard)
If role = "user" → /home (User Dashboard)
```

### 3. Route Protection

**Admin Routes (Protected):**
- `/admin/*` - Only accessible by admin users
- Regular users redirected to `/home`

**User Routes (Protected):**
- `/home`, `/user`, `/recharge`, etc.
- Only accessible by authenticated users

**Public Routes:**
- `/login`, `/register` - Accessible by everyone

---

## 🚀 Setup Instructions

### Step 1: Create Admin User

```bash
cd backend
node createAdminUser.js
```

**Output:**
```
🎉 Admin user created successfully!

📝 Admin Credentials:
   Email: admin@grabtask.com
   Password: admin123456
   Role: admin

⚠️  IMPORTANT: Change the password after first login!
```

### Step 2: Start Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

---

## 🧪 Testing

### Test 1: Admin Login

1. **Go to:** `http://localhost:3000/login`
2. **Enter:**
   - Email: `admin@grabtask.com`
   - Password: `admin123456`
3. **Click:** Login
4. **Result:** ✅ Redirected to `/admin` (Admin Dashboard)

### Test 2: Regular User Login

1. **Register new user:** `http://localhost:3000/register`
2. **Login with user credentials**
3. **Result:** ✅ Redirected to `/home` (User Dashboard)

### Test 3: Access Control

**As Regular User:**
- Try to access: `http://localhost:3000/admin`
- **Result:** ✅ Redirected to `/home` (Access Denied)

**As Admin:**
- Access: `http://localhost:3000/admin`
- **Result:** ✅ Admin Dashboard loads

---

## 📊 User Database Schema

### Admin User:
```javascript
{
  _id: ObjectId("..."),
  email: "admin@grabtask.com",
  password: "hashed_password",
  name: "Admin",
  role: "admin",  // ✅ Admin role
  balance: 0,
  status: "active",
  createdAt: ISODate("...")
}
```

### Regular User:
```javascript
{
  _id: ObjectId("..."),
  email: "user@example.com",
  password: "hashed_password",
  name: "User Name",
  role: "user",  // ✅ User role (default)
  balance: 0,
  status: "active",
  createdAt: ISODate("...")
}
```

---

## 🔒 Middleware Protection

### File: `frontend/src/middleware.js`

**Admin Route Protection:**
```javascript
if (isAdminRoute) {
  // Not authenticated
  if (!token) {
    return redirect('/login')
  }
  
  // Not admin role
  if (token.role !== 'admin') {
    return redirect('/home')  // ✅ Redirect to user dashboard
  }
  
  // Admin user - allow access
  return next()
}
```

**User Route Protection:**
```javascript
if (isProtectedRoute && !token) {
  return redirect('/login')
}
```

---

## 📱 Login Page Logic

### File: `frontend/src/app/login/page.jsx`

```javascript
const onSubmit = async (data) => {
  const res = await signIn('credentials', {
    email: data.email,
    password: data.password,
    redirect: false,
  })

  if (res?.error) {
    setError('Invalid email or password')
  } else {
    // Get session to check role
    const response = await fetch('/api/auth/session')
    const session = await response.json()
    
    // Redirect based on role
    if (session?.user?.role === 'admin') {
      router.push('/admin')  // ✅ Admin dashboard
    } else {
      router.push('/home')   // ✅ User dashboard
    }
  }
}
```

---

## 🎯 Access Matrix

| Route | Public | User | Admin |
|-------|--------|------|-------|
| `/` | ✅ (→ /login) | ✅ (→ /home) | ✅ (→ /admin) |
| `/login` | ✅ | ✅ (→ /home) | ✅ (→ /admin) |
| `/register` | ✅ | ✅ (→ /home) | ✅ (→ /admin) |
| `/home` | ❌ | ✅ | ✅ |
| `/user` | ❌ | ✅ | ✅ |
| `/recharge` | ❌ | ✅ | ✅ |
| `/admin` | ❌ | ❌ (→ /home) | ✅ |
| `/admin/recharge` | ❌ | ❌ (→ /home) | ✅ |
| `/admin/users` | ❌ | ❌ (→ /home) | ✅ |

---

## 🔄 Complete Flow Examples

### Example 1: Admin Login

```
1. Admin goes to /login
2. Enters: admin@grabtask.com / admin123456
3. Clicks Login
4. System checks role: "admin"
5. Redirects to: /admin ✅
6. Admin sees: Admin Dashboard with all management tools
```

### Example 2: User Login

```
1. User goes to /login
2. Enters: user@example.com / password123
3. Clicks Login
4. System checks role: "user"
5. Redirects to: /home ✅
6. User sees: User Dashboard with balance, recharge, etc.
```

### Example 3: User Tries Admin Access

```
1. User logged in (role: "user")
2. User tries to access: /admin/recharge
3. Middleware checks role: "user" (not admin)
4. Redirects to: /home ✅
5. User sees: User Dashboard (access denied)
```

### Example 4: Not Logged In

```
1. Guest tries to access: /admin
2. Middleware checks: No token
3. Redirects to: /login?callbackUrl=/admin
4. After login as admin: Redirects back to /admin ✅
```

---

## 🛠️ How to Create More Admins

### Method 1: Using Script (Recommended)

Edit `backend/createAdminUser.js`:
```javascript
const adminEmail = 'newadmin@grabtask.com';
const adminPassword = 'securepassword123';
```

Run:
```bash
cd backend
node createAdminUser.js
```

### Method 2: MongoDB Direct Update

```javascript
// In MongoDB Compass or Shell
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { role: "admin" } }
)
```

### Method 3: Registration + Manual Update

1. User registers normally
2. Admin updates role in database
3. User logs out and logs in again
4. Now has admin access

---

## 🔐 Security Features

1. **JWT Token Validation**
   - Every request validated
   - Token contains user role

2. **Middleware Protection**
   - Server-side route protection
   - Cannot bypass with URL manipulation

3. **Role-Based Redirects**
   - Automatic redirect based on role
   - No manual navigation needed

4. **Session Management**
   - Secure session storage
   - Role persists across pages

---

## 📝 Environment Variables

Make sure these are set in `frontend/.env`:

```env
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## 🐛 Troubleshooting

### Issue: Admin redirected to /home

**Check:**
1. User role in database is "admin"
2. Session contains role field
3. Middleware is checking role correctly

**Solution:**
```javascript
// Check in MongoDB
db.users.findOne({ email: "admin@grabtask.com" })
// Should show: role: "admin"
```

### Issue: User can access admin routes

**Check:**
1. Middleware is running
2. Token validation is working
3. Role check is correct

**Solution:**
```bash
# Restart frontend server
cd frontend
npm run dev
```

### Issue: Login redirects to wrong page

**Check:**
1. Session API returns correct role
2. Login page logic is correct
3. Browser cache cleared

**Solution:**
```bash
# Clear browser cache
# Or use incognito mode
```

---

## ✅ Verification Checklist

- [ ] Admin user created in database
- [ ] Admin user has `role: "admin"`
- [ ] Regular users have `role: "user"` (or undefined)
- [ ] Admin login redirects to `/admin`
- [ ] User login redirects to `/home`
- [ ] Users cannot access `/admin` routes
- [ ] Admins can access all routes
- [ ] Middleware protection working
- [ ] Session contains role information

---

## 🎉 Success!

Your application now has complete role-based access control:

- ✅ **Admin users** → Full access to admin dashboard
- ✅ **Regular users** → Access to user features only
- ✅ **Automatic redirects** based on role
- ✅ **Secure route protection** with middleware
- ✅ **Session-based authentication** with role persistence

**System is production ready!** 🚀

---

## 📞 Quick Reference

**Admin Credentials (Default):**
- Email: `admin@grabtask.com`
- Password: `admin123456`
- Role: `admin`

**Create Admin:**
```bash
cd backend
node createAdminUser.js
```

**Check User Role:**
```javascript
db.users.findOne({ email: "user@example.com" }, { role: 1 })
```

**Update User to Admin:**
```javascript
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { role: "admin" } }
)
```
