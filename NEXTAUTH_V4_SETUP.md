# NextAuth v4 Setup - Fixed! ✅

## Problem Solved
The error was caused by using NextAuth v5 syntax with NextAuth v4. The project has `next-auth@4.24.14` installed, which uses a different API structure.

## Changes Made

### 1. ✅ Created Pages API Route
**File:** `frontend/src/pages/api/auth/[...nextauth].js`

NextAuth v4 uses the Pages Router API structure, not App Router.

### 2. ✅ Removed Old Files
- Deleted `frontend/src/app/api/auth/[...nextauth]/route.js` (v5 style)
- Deleted `frontend/src/auth.js` (v5 style)

### 3. ✅ Created Helper Library
**File:** `frontend/src/lib/auth.js`

For server-side session access:
```javascript
import { getSession } from '@/lib/auth'

const session = await getSession()
```

### 4. ✅ Updated Middleware
**File:** `frontend/src/middleware.js`

Simplified and removed unnecessary NextAuth API routes from public routes.

## How to Use NextAuth v4

### Client-Side (React Components)

```jsx
'use client'
import { useSession, signIn, signOut } from 'next-auth/react'

export default function MyComponent() {
  const { data: session, status } = useSession()
  
  if (status === 'loading') {
    return <div>Loading...</div>
  }
  
  if (status === 'unauthenticated') {
    return (
      <button onClick={() => signIn()}>
        Sign In
      </button>
    )
  }
  
  return (
    <div>
      <p>Welcome, {session.user.name}!</p>
      <p>Email: {session.user.email}</p>
      <p>VIP Tier: {session.user.vipTier}</p>
      <p>Balance: ${session.user.balance}</p>
      <button onClick={() => signOut()}>
        Sign Out
      </button>
    </div>
  )
}
```

### Server-Side (Server Components)

```jsx
import { getSession } from '@/lib/auth'

export default async function ServerComponent() {
  const session = await getSession()
  
  if (!session) {
    return <div>Not authenticated</div>
  }
  
  return (
    <div>
      <h1>Welcome {session.user.name}</h1>
      <p>This is a server component</p>
    </div>
  )
}
```

### API Routes

```javascript
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/pages/api/auth/[...nextauth]"

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  
  // Your API logic here
  res.json({ user: session.user })
}
```

## Testing Steps

1. **Start Backend:**
```bash
cd backend
npm run dev
```

2. **Start Frontend:**
```bash
cd frontend
npm run dev
```

3. **Test Flow:**
   - Go to `http://localhost:3000/register`
   - Create an account
   - Login at `http://localhost:3000/login`
   - You'll be redirected to `/home`

## Key Differences: NextAuth v4 vs v5

| Feature | v4 | v5 |
|---------|----|----|
| API Route Location | `pages/api/auth/[...nextauth].js` | `app/api/auth/[...nextauth]/route.js` |
| Export Style | `export default NextAuth(options)` | `export const { handlers, auth } = NextAuth(options)` |
| Config Export | `authOptions` object | `auth` function |
| Session Hook | `useSession()` | `useSession()` (same) |
| Server Session | `getServerSession(req, res, authOptions)` | `auth()` |

## Environment Variables

Make sure these are set in `frontend/.env`:

```env
NEXTAUTH_SECRET=vyp5McE5jP/jo7SH59hSHv2ffFEUu0ExrlSIvN0/jl0
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Troubleshooting

### Error: "Cannot destructure property 'GET'"
✅ **Fixed!** This was caused by using v5 syntax with v4.

### Session not working
- Make sure `SessionProvider` wraps your app in `layout.js`
- Check that `NEXTAUTH_SECRET` is set in `.env`
- Clear browser cookies and try again

### Login redirects to error page
- Check backend is running on port 5000
- Verify MongoDB connection
- Check browser console for errors

## Upgrade to v5 (Optional)

If you want to upgrade to NextAuth v5 in the future:

```bash
cd frontend
npm install next-auth@beta
```

Then follow the v5 migration guide: https://authjs.dev/guides/upgrade-to-v5

---

**Status:** ✅ Working with NextAuth v4
**Last Updated:** 2026
