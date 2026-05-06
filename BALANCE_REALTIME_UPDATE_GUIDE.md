# Real-Time Balance Update System

## Problem Solved
Previously, when an admin approved a recharge request, the user's balance would update in the database but not reflect in the user's dashboard until they logged out and logged back in. This was because NextAuth caches session data.

## Solution Overview
Implemented a real-time balance refresh system that:
1. **Auto-refreshes** balance every 10 seconds
2. **Manual refresh** button for instant updates
3. **Post-action refresh** after recharge submission
4. Uses NextAuth's `update()` function to refresh session data

## Implementation Details

### 1. Session Update API Route
**File:** `frontend/src/app/api/auth/update-session/route.js`

This endpoint fetches fresh user data from the backend MongoDB database and returns it to the frontend.

```javascript
POST /api/auth/update-session
```

**What it does:**
- Validates the current session
- Fetches latest user data from backend API
- Returns updated balance, vipTier, and other user info

### 2. Components with Auto-Refresh

#### BalanceCard Component
**File:** `frontend/src/components/BalanceCard.jsx`

**Features:**
- ✅ Auto-refresh every 10 seconds
- ✅ Manual refresh button with spinning icon
- ✅ Shows real-time balance from session

#### UserHeader Component
**File:** `frontend/src/components/UserHeader.jsx`

**Features:**
- ✅ Auto-refresh every 10 seconds
- ✅ Manual refresh button on balance card
- ✅ Updates available balance display

#### Recharge Page
**File:** `frontend/src/app/recharge/page.jsx`

**Features:**
- ✅ Auto-refresh every 10 seconds
- ✅ Manual refresh button on balance display
- ✅ Automatic refresh after submitting recharge request
- ✅ Shows updated balance immediately

## How It Works

### Auto-Refresh Flow
```
Every 10 seconds:
1. Component calls refreshBalance()
2. Fetch /api/auth/update-session
3. Backend fetches user from MongoDB
4. Returns fresh balance data
5. NextAuth update() merges new data into session
6. Component re-renders with new balance
```

### Manual Refresh Flow
```
User clicks refresh button:
1. Button shows spinning icon
2. Same process as auto-refresh
3. Icon stops spinning when complete
```

### Post-Approval Flow
```
Admin approves recharge:
1. Backend updates user balance in MongoDB
2. User's auto-refresh picks up change within 10 seconds
3. OR user clicks manual refresh for instant update
4. Balance updates without re-login
```

## User Experience

### Before Fix
❌ Admin approves $1000 recharge
❌ User dashboard still shows $0.00
❌ User refreshes page → still $0.00
❌ User must logout and login again → now shows $1000

### After Fix
✅ Admin approves $1000 recharge
✅ Within 10 seconds, user dashboard shows $1000
✅ OR user clicks refresh button → instantly shows $1000
✅ No logout/login required

## Testing the System

### Test Scenario 1: Auto-Refresh
1. Login as user (e.g., test@example.com)
2. Note current balance (e.g., $0.00)
3. Login as admin in another browser/tab
4. Approve a recharge request for this user
5. Wait 10 seconds
6. User dashboard automatically updates balance

### Test Scenario 2: Manual Refresh
1. Login as user
2. Submit recharge request
3. Login as admin and approve it
4. Click the refresh icon (🔄) on balance card
5. Balance updates immediately

### Test Scenario 3: Cumulative Balance
1. User starts with $0.00
2. Admin approves $1000 → Balance: $1000
3. User submits another $500 request
4. Admin approves → Balance: $1500
5. Repeat → Balance keeps adding up

## Technical Notes

### NextAuth Session Update
```javascript
const { data: session, update } = useSession()

// Update session with new data
await update({
  ...session,
  user: {
    ...session?.user,
    ...result.user
  }
})
```

### Refresh Interval
- Set to 10 seconds (10000ms)
- Can be adjusted based on needs
- Cleans up interval on component unmount

### Error Handling
- Catches fetch errors silently
- Logs errors to console
- Doesn't disrupt user experience

## Files Modified

1. ✅ `frontend/src/app/api/auth/update-session/route.js` (NEW)
2. ✅ `frontend/src/components/BalanceCard.jsx` (UPDATED)
3. ✅ `frontend/src/components/UserHeader.jsx` (UPDATED)
4. ✅ `frontend/src/app/recharge/page.jsx` (UPDATED)

## Environment Variables Required

Make sure these are set in `frontend/.env`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key
```

## Backend Requirements

The backend must have this endpoint working:
```
GET /api/auth/user/:email
```

Returns:
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "email": "user@example.com",
    "name": "User Name",
    "role": "user",
    "vipTier": "Regular",
    "balance": 1000.00
  }
}
```

## Future Enhancements

### Possible Improvements:
1. **WebSocket Integration** - Real-time push notifications when balance changes
2. **Toast Notifications** - Show "Balance updated!" message
3. **Optimistic Updates** - Update UI immediately, sync with backend
4. **Refresh on Focus** - Auto-refresh when user returns to tab
5. **Pull-to-Refresh** - Mobile gesture for manual refresh

## Troubleshooting

### Balance Not Updating?

**Check 1:** Is backend running?
```bash
cd backend
npm start
```

**Check 2:** Is frontend running?
```bash
cd frontend
npm run dev
```

**Check 3:** Check browser console for errors
- Open DevTools (F12)
- Look for fetch errors
- Check Network tab for failed requests

**Check 4:** Verify environment variables
```bash
# In frontend/.env
echo $NEXT_PUBLIC_API_URL
```

**Check 5:** Check backend logs
- Look for `/api/auth/user/:email` requests
- Verify MongoDB connection

### Still Not Working?

1. Clear browser cache and cookies
2. Logout and login again
3. Check MongoDB - verify balance is actually updated
4. Test the update-session endpoint directly:
   ```bash
   curl -X POST http://localhost:3000/api/auth/update-session \
     -H "Cookie: next-auth.session-token=YOUR_TOKEN"
   ```

## Summary

The real-time balance update system ensures users see their updated balance within 10 seconds of admin approval, or instantly with manual refresh. No more logout/login required!

**Key Features:**
- ⚡ Auto-refresh every 10 seconds
- 🔄 Manual refresh button
- 📱 Works on all pages (dashboard, recharge, etc.)
- 🎯 Cumulative balance updates
- 🔒 Secure session-based updates
- 🚀 No page reload needed
