# ✅ NextAuth Error Fixed!

## Problem
```
[next-auth][error][CLIENT_FETCH_ERROR]
"Unexpected token '<', "<!DOCTYPE "... is not valid JSON"
```

## Root Cause
This error occurs when NextAuth tries to fetch from `/api/auth/*` but receives an HTML page instead of JSON. This happened because:

1. We initially created the NextAuth handler in `pages/api/auth/[...nextauth].js` (Pages Router)
2. But the app uses App Router (`src/app/`)
3. Next.js App Router doesn't automatically serve Pages API routes
4. So NextAuth was getting a 404 HTML page instead of the API response

## Solution ✅

### Created App Router API Route
**File:** `frontend/src/app/api/auth/[...nextauth]/route.js`

This is the correct location for API routes in Next.js App Router (13+).

```javascript
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions = {
  // ... configuration
};

const handler = NextAuth(authOptions);

// IMPORTANT: Export as GET and POST for App Router
export { handler as GET, handler as POST };
```

### Key Points:
1. ✅ File location: `src/app/api/auth/[...nextauth]/route.js`
2. ✅ Export `authOptions` for reuse
3. ✅ Export handler as both `GET` and `POST`
4. ✅ Removed old Pages API file

## File Structure (Correct)

```
frontend/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── auth/
│   │   │       └── [...nextauth]/
│   │   │           └── route.js          ✅ NextAuth handler
│   │   ├── login/
│   │   │   └── page.jsx                  ✅ Login page
│   │   ├── register/
│   │   │   └── page.jsx                  ✅ Register page
│   │   └── layout.js                     ✅ Root layout with SessionProvider
│   ├── components/
│   │   └── SessionProvider.jsx           ✅ Client-side session wrapper
│   ├── lib/
│   │   └── auth.js                       ✅ Server-side auth helpers
│   └── middleware.js                     ✅ Route protection
└── .env                                  ✅ Environment variables
```

## Testing Steps

### 1. Make Sure Backend is Running
```bash
cd backend
npm run dev
```
Should see: `🚀 Server is running on port 5000`

### 2. Start Frontend
```bash
cd frontend
npm run dev
```
Should see: `✓ Ready in X ms`

### 3. Test Authentication Flow

**A. Register New User:**
1. Go to: `http://localhost:3000/register`
2. Fill in:
   - Email: `test@example.com`
   - Password: `123456`
   - Confirm Password: `123456`
   - Invitation Code: `TEST123`
3. Click "Register"
4. Should see success message and redirect to login

**B. Login:**
1. Go to: `http://localhost:3000/login`
2. Enter credentials:
   - Email: `test@example.com`
   - Password: `123456`
3. Click "Login"
4. Should redirect to `/home`

**C. Check Session:**
Open browser console and run:
```javascript
fetch('/api/auth/session').then(r => r.json()).then(console.log)
```

Should see:
```json
{
  "user": {
    "id": "...",
    "email": "test@example.com",
    "name": "test",
    "role": "user",
    "vipTier": "Regular",
    "balance": 0
  },
  "expires": "..."
}
```

## How to Use in Your Components

### Client Component (with useSession)

```jsx
'use client'
import { useSession, signOut } from 'next-auth/react'

export default function ProfilePage() {
  const { data: session, status } = useSession()
  
  if (status === 'loading') {
    return <div>Loading...</div>
  }
  
  if (status === 'unauthenticated') {
    return <div>Please login</div>
  }
  
  return (
    <div>
      <h1>Welcome, {session.user.name}!</h1>
      <p>Email: {session.user.email}</p>
      <p>VIP Tier: {session.user.vipTier}</p>
      <p>Balance: ${session.user.balance}</p>
      
      <button onClick={() => signOut({ callbackUrl: '/login' })}>
        Logout
      </button>
    </div>
  )
}
```

### Server Component (with getSession)

```jsx
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const session = await getSession()
  
  if (!session) {
    redirect('/login')
  }
  
  return (
    <div>
      <h1>Dashboard</h1>
      <p>User: {session.user.name}</p>
    </div>
  )
}
```

### API Route (with getServerSession)

```javascript
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { NextResponse } from "next/server"

export async function GET(request) {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }
  
  return NextResponse.json({
    message: 'Success',
    user: session.user
  })
}
```

## Environment Variables

Make sure these are set in `frontend/.env`:

```env
NEXTAUTH_SECRET=vyp5McE5jP/jo7SH59hSHv2ffFEUu0ExrlSIvN0/jl0
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Common Issues & Solutions

### Issue: Still getting CLIENT_FETCH_ERROR
**Solution:**
1. Stop the dev server (Ctrl+C)
2. Delete `.next` folder: `rm -rf .next`
3. Restart: `npm run dev`

### Issue: Session is null
**Solution:**
1. Check browser cookies (should have `next-auth.session-token`)
2. Clear cookies and login again
3. Check `NEXTAUTH_SECRET` is set in `.env`

### Issue: Login redirects to error page
**Solution:**
1. Check backend is running on port 5000
2. Check MongoDB connection in backend
3. Check browser console for errors
4. Verify credentials are correct

### Issue: CORS error
**Solution:**
Backend `server.js` should have:
```javascript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));
```

## Verification Checklist

- ✅ Backend running on port 5000
- ✅ Frontend running on port 3000
- ✅ MongoDB connected
- ✅ `.env` files configured
- ✅ Can access `/api/auth/session` (returns JSON, not HTML)
- ✅ Can register new user
- ✅ Can login with credentials
- ✅ Redirects to `/home` after login
- ✅ Session persists on page refresh
- ✅ Can logout

## Next Steps

1. ✅ Authentication working
2. Add user profile page
3. Add password change functionality
4. Add email verification
5. Add forgot password feature
6. Add OAuth providers (Google, GitHub)

---

**Status:** ✅ FIXED - NextAuth working with App Router
**Last Updated:** 2026
