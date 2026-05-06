# Authentication Setup Guide

## ✅ Complete NextAuth Authentication System

Apnar project e NextAuth diye complete authentication system setup kora hoyeche MongoDB backend er sathe.

## 🎯 Features

- ✅ User Registration with invitation code
- ✅ User Login with email & password
- ✅ Password hashing with bcryptjs
- ✅ JWT-based session management
- ✅ Protected routes with middleware
- ✅ Auto redirect after login/logout
- ✅ Error handling & validation
- ✅ Show/Hide password toggle

## 📁 Project Structure

```
├── backend/
│   ├── server.js              # Express server with auth routes
│   ├── .env                   # MongoDB connection
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/auth/[...nextauth]/route.js  # NextAuth API handler
│   │   │   ├── login/page.jsx                    # Login page
│   │   │   ├── register/page.jsx                 # Register page
│   │   │   └── layout.js                         # Root layout with SessionProvider
│   │   ├── components/
│   │   │   └── SessionProvider.jsx               # Session wrapper
│   │   ├── auth.js                               # NextAuth configuration
│   │   └── middleware.js                         # Route protection
│   └── .env                   # NextAuth & API URL config
```

## 🚀 How to Run

### 1. Backend Setup

```bash
cd backend
npm install
npm run dev
```

Backend will run on: `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on: `http://localhost:3000`

## 🔐 API Endpoints

### Backend Authentication Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/user/:email` | Get user by email |

### Request Examples

**Register:**
```json
POST http://localhost:5000/api/auth/register
{
  "email": "user@example.com",
  "password": "123456",
  "invitationCode": "INVITE123"
}
```

**Login:**
```json
POST http://localhost:5000/api/auth/login
{
  "email": "user@example.com",
  "password": "123456"
}
```

## 🔒 Protected Routes

Middleware automatically protects these routes:
- `/home`
- `/dashboard`
- `/user`
- `/admin`

Jodi user login na kore, automatically `/login` page e redirect hobe.

## 📝 Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb+srv://...
DB_NAME=GrabDB
```

### Frontend (.env)
```env
NEXTAUTH_SECRET=vyp5McE5jP/jo7SH59hSHv2ffFEUu0ExrlSIvN0/jl0
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## 🎨 How to Use in Components

### Get Session Data

```jsx
'use client'
import { useSession } from 'next-auth/react'

export default function MyComponent() {
  const { data: session, status } = useSession()
  
  if (status === 'loading') return <div>Loading...</div>
  if (status === 'unauthenticated') return <div>Not logged in</div>
  
  return (
    <div>
      <p>Welcome, {session.user.name}</p>
      <p>Email: {session.user.email}</p>
      <p>VIP Tier: {session.user.vipTier}</p>
      <p>Balance: ${session.user.balance}</p>
    </div>
  )
}
```

### Logout Button

```jsx
'use client'
import { signOut } from 'next-auth/react'

export default function LogoutButton() {
  return (
    <button onClick={() => signOut({ callbackUrl: '/login' })}>
      Logout
    </button>
  )
}
```

### Server-side Session Check

```jsx
import { auth } from '@/auth'

export default async function ServerComponent() {
  const session = await auth()
  
  if (!session) {
    return <div>Not authenticated</div>
  }
  
  return <div>Welcome {session.user.name}</div>
}
```

## 🔧 Customization

### Change Invitation Code Logic

`backend/server.js` file e:
```javascript
// Line ~50
// Validate invitation code (customize this)
if (!invitationCode || invitationCode.trim().length === 0) {
  return res.status(400).json({
    success: false,
    message: 'Invalid invitation code'
  });
}
```

### Add More User Fields

Registration e extra fields add korte:
1. `frontend/src/app/register/page.jsx` - Form e field add koro
2. `backend/server.js` - `/api/auth/register` route e field accept koro
3. MongoDB e save koro

## 🐛 Troubleshooting

### Backend connection error
- MongoDB URI check koro
- MongoDB Atlas e IP whitelist kora ache kina check koro

### Frontend authentication not working
- Backend server running ache kina check koro
- CORS properly configured ache kina check koro
- `.env` file properly set ache kina check koro

### Session not persisting
- Browser cookies enabled ache kina check koro
- `NEXTAUTH_SECRET` properly set ache kina check koro

## 📚 Next Steps

1. ✅ Authentication complete
2. Add email verification
3. Add password reset functionality
4. Add OAuth providers (Google, Facebook)
5. Add 2FA (Two-Factor Authentication)
6. Add rate limiting for security

## 🎉 Testing

1. Backend server run koro: `cd backend && npm run dev`
2. Frontend server run koro: `cd frontend && npm run dev`
3. Browser e jao: `http://localhost:3000/register`
4. Ekta account create koro
5. Login page e jao ebong login koro
6. Successfully `/home` page e redirect hobe

---

**Created by:** Kiro AI Assistant
**Date:** 2026
