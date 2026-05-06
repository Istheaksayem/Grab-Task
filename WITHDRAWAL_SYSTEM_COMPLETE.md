# ✅ Withdrawal System - Complete Implementation

## সম্পূর্ণ সিস্টেম তৈরি হয়েছে!

### কি করা হয়েছে:

## 1. Backend API Routes ✅

### Withdrawal Routes Created:
- `POST /api/withdrawal/request` - User submits withdrawal
- `GET /api/withdrawal/history/:userId` - User's withdrawal history
- `GET /api/admin/withdrawals` - All withdrawals (Admin)
- `GET /api/admin/withdrawals/stats/summary` - Statistics
- `PUT /api/admin/withdrawals/:id/approve` - Approve withdrawal
- `PUT /api/admin/withdrawals/:id/reject` - Reject withdrawal

### Key Features:
✅ **Balance Check** - Verifies sufficient balance before request
✅ **Balance Deduction** - Uses `$inc: -amount` to deduct from balance
✅ **Transaction Safety** - Rollback on failure
✅ **Admin Approval Required** - Balance only deducted after approval
✅ **Rejection Handling** - Balance NOT deducted if rejected

## 2. MongoDB Collection ✅

### Created: `backend/createWithdrawalCollection.js`

Run this to create collection:
```bash
cd backend
node createWithdrawalCollection.js
```

### Collection Structure:
```javascript
{
  userId: ObjectId,
  userEmail: String,
  userName: String,
  amount: Number,
  withdrawalMethod: String,
  accountDetails: {
    accountNumber: String,
    accountName: String,
    bankName: String (optional)
  },
  status: "pending" | "approved" | "rejected",
  requestedAt: Date,
  approvedAt: Date | null,
  approvedBy: String | null,
  rejectedAt: Date | null,
  rejectedBy: String | null,
  rejectionReason: String | null
}
```

## 3. Frontend - User Withdrawal Page ✅

### File: `frontend/src/app/withdraw/page.jsx`

### Features:
✅ **Real Balance Display** - Shows actual user balance from TanStack Query
✅ **Pending Badge** - Shows count of pending withdrawals
✅ **Withdrawal Methods** - Bank Transfer, Mobile Money
✅ **Account Details Form** - Account name, number, bank name
✅ **Quick Amount Selection** - Pre-defined amounts
✅ **Balance Validation** - Cannot withdraw more than available
✅ **Minimum Amount** - $100 minimum
✅ **Real API Integration** - Submits to backend
✅ **TanStack Query** - Auto-refresh balance

### User Flow:
```
1. User opens withdraw page
2. Sees current balance
3. Selects withdrawal method
4. Enters account details
5. Enters amount
6. Submits request
7. Request saved as "pending"
8. Balance NOT deducted yet
9. Waits for admin approval
```

## 4. Frontend - Admin Withdrawal Management ✅

### File: `frontend/src/app/admin/withdrawals/page.jsx`

### Features:
✅ **Real-Time Data** - Auto-refresh every 5 seconds
✅ **Statistics Dashboard** - Pending, Approved, Rejected counts & amounts
✅ **Tab Filters** - All, Pending, Approved, Rejected
✅ **Search Function** - Search by name, email, ID
✅ **Approve Button** - One-click approval
✅ **Reject Modal** - Requires rejection reason
✅ **Account Details Display** - Shows user's account info
✅ **Status Badges** - Color-coded status indicators

### Admin Flow:
```
1. Admin opens withdrawal management
2. Sees all pending withdrawals
3. Reviews user details & amount
4. Clicks "Approve" or "Reject"
5. If approve:
   - Balance deducted from user
   - Status changed to "approved"
6. If reject:
   - Balance NOT deducted
   - Reason saved
   - Status changed to "rejected"
```

## 5. Custom Hooks Updated ✅

### File: `frontend/src/hooks/useUserBalance.js`

### New Hook Added:
```javascript
export function usePendingWithdrawals() {
  // Checks for pending withdrawals every 3 seconds
  // Auto-refreshes balance when status changes
  // Returns: withdrawals, pendingCount, hasPending
}
```

### Integration:
- ✅ Withdrawal page uses `usePendingWithdrawals()`
- ✅ Balance card uses `useUserBalance()`
- ✅ Auto-refresh on approval/rejection
- ✅ TanStack Query handles caching

---

## Complete System Flow

### User Withdrawal Request:
```
User Dashboard
    ↓
Click "Withdraw"
    ↓
Enter amount & account details
    ↓
Submit request
    ↓
MongoDB: status = "pending"
    ↓
Balance: NO CHANGE (still available)
    ↓
TanStack Query detects pending
    ↓
Shows "Pending" badge
```

### Admin Approval:
```
Admin Dashboard
    ↓
Withdrawal Management
    ↓
See pending request
    ↓
Click "Approve"
    ↓
Backend: $inc: { balance: -amount }
    ↓
MongoDB: status = "approved"
    ↓
User balance DEDUCTED
    ↓
TanStack Query auto-refresh (3-5 seconds)
    ↓
User sees updated balance
    ↓
"Pending" badge disappears
```

### Admin Rejection:
```
Admin Dashboard
    ↓
Withdrawal Management
    ↓
See pending request
    ↓
Click "Reject"
    ↓
Enter rejection reason
    ↓
MongoDB: status = "rejected"
    ↓
Balance: NO CHANGE (not deducted)
    ↓
User can see rejection reason
```

---

## Setup Instructions

### Step 1: Create Withdrawal Collection
```bash
cd backend
node createWithdrawalCollection.js
```

Expected output:
```
✅ Connected to MongoDB
✅ Created "withdrawals" collection
✅ Created indexes
🎉 Setup complete!
```

### Step 2: Restart Backend Server
```bash
cd backend
node server.js
```

Verify routes:
```
✅ POST /api/withdrawal/request
✅ GET /api/withdrawal/history/:userId
✅ GET /api/admin/withdrawals
✅ PUT /api/admin/withdrawals/:id/approve
✅ PUT /api/admin/withdrawals/:id/reject
```

### Step 3: Restart Frontend Server
```bash
cd frontend
npm run dev
```

---

## Testing Guide

### Test Case 1: User Withdrawal Request
1. ✅ User login করুন
2. ✅ Balance check করুন (e.g., $1000)
3. ✅ Withdraw page এ যান
4. ✅ $500 withdrawal request করুন
5. ✅ Account details fill করুন
6. ✅ Submit করুন
7. ✅ "1 Pending" badge দেখবেন
8. ✅ Balance এখনও $1000 (NOT deducted yet)

### Test Case 2: Admin Approval
1. ✅ Admin login করুন
2. ✅ Withdrawal Management এ যান
3. ✅ Pending tab এ $500 request দেখবেন
4. ✅ User details verify করুন
5. ✅ "Approve" button click করুন
6. ✅ Confirmation message দেখবেন
7. ✅ User dashboard check করুন
8. ✅ **3-5 সেকেন্ডের মধ্যে** balance $1000 → $500 হবে
9. ✅ "Pending" badge চলে যাবে

### Test Case 3: Admin Rejection
1. ✅ User $300 withdrawal request করুন
2. ✅ Admin Withdrawal Management এ যান
3. ✅ "Reject" button click করুন
4. ✅ Rejection reason লিখুন: "Insufficient documents"
5. ✅ Submit করুন
6. ✅ User dashboard check করুন
7. ✅ Balance unchanged থাকবে ($500)
8. ✅ "Pending" badge চলে যাবে

### Test Case 4: Insufficient Balance
1. ✅ User balance $500
2. ✅ $1000 withdrawal request করার চেষ্টা করুন
3. ✅ Error message দেখবেন: "Insufficient balance"
4. ✅ Request submit হবে না

### Test Case 5: Multiple Withdrawals
1. ✅ User balance $2000
2. ✅ $500 withdrawal request → Pending
3. ✅ $300 withdrawal request → Pending
4. ✅ "2 Pending" badge দেখবেন
5. ✅ Admin 1st approve করুন → Balance $1500
6. ✅ "1 Pending" badge হবে
7. ✅ Admin 2nd approve করুন → Balance $1200
8. ✅ Badge চলে যাবে

---

## API Examples

### 1. Submit Withdrawal Request
```javascript
POST /api/withdrawal/request

Body:
{
  "userId": "507f1f77bcf86cd799439011",
  "email": "user@example.com",
  "amount": 500,
  "withdrawalMethod": "Bank Transfer",
  "accountDetails": {
    "accountName": "John Doe",
    "accountNumber": "1234567890",
    "bankName": "ABC Bank"
  }
}

Response:
{
  "success": true,
  "message": "Withdrawal request submitted successfully",
  "data": {
    "requestId": "507f1f77bcf86cd799439012",
    "amount": 500,
    "status": "pending"
  }
}
```

### 2. Approve Withdrawal
```javascript
PUT /api/admin/withdrawals/:id/approve

Body:
{
  "adminEmail": "admin@example.com"
}

Response:
{
  "success": true,
  "message": "Withdrawal approved successfully",
  "data": {
    "withdrawalId": "507f1f77bcf86cd799439012",
    "amount": 500,
    "newBalance": 1500,
    "approvedAt": "2024-05-05T10:30:00.000Z"
  }
}
```

### 3. Reject Withdrawal
```javascript
PUT /api/admin/withdrawals/:id/reject

Body:
{
  "adminEmail": "admin@example.com",
  "reason": "Insufficient documents"
}

Response:
{
  "success": true,
  "message": "Withdrawal request rejected",
  "data": {
    "withdrawalId": "507f1f77bcf86cd799439012",
    "status": "rejected",
    "reason": "Insufficient documents"
  }
}
```

---

## Database Operations

### Balance Deduction (Approve):
```javascript
// MongoDB operation
db.collection('users').updateOne(
  { _id: userId },
  { 
    $inc: { balance: -500 },  // Deduct $500
    $set: { updatedAt: new Date() }
  }
)

// Result: balance 1000 → 500
```

### Balance Unchanged (Reject):
```javascript
// Only update withdrawal status
db.collection('withdrawals').updateOne(
  { _id: withdrawalId },
  { 
    $set: { 
      status: 'rejected',
      rejectionReason: 'Insufficient documents'
    }
  }
)

// User balance remains unchanged
```

---

## TanStack Query Integration

### Auto-Refresh Flow:
```javascript
// Every 3 seconds
usePendingWithdrawals() checks withdrawal status

// If status changes from "pending" to "approved/rejected"
→ Invalidates user data query
→ Fetches fresh balance from MongoDB
→ Updates NextAuth session
→ UI re-renders with new balance

// User sees update within 3-5 seconds
// No manual refresh needed!
```

---

## Comparison: Recharge vs Withdrawal

### Recharge System:
```
User requests → Admin approves → Balance INCREASES
$0 → $1000 (ADD)
MongoDB: $inc: { balance: +1000 }
```

### Withdrawal System:
```
User requests → Admin approves → Balance DECREASES
$1000 → $500 (DEDUCT)
MongoDB: $inc: { balance: -500 }
```

### Both Use TanStack Query:
✅ Auto-refresh every 3-5 seconds
✅ Pending status detection
✅ Instant UI updates
✅ No server restart needed

---

## Files Created/Modified

### Backend:
1. ✅ `backend/server.js` - Added withdrawal routes
2. ✅ `backend/createWithdrawalCollection.js` - NEW collection script

### Frontend:
1. ✅ `frontend/src/hooks/useUserBalance.js` - Added `usePendingWithdrawals()`
2. ✅ `frontend/src/app/withdraw/page.jsx` - Complete rewrite with API
3. ✅ `frontend/src/app/admin/withdrawals/page.jsx` - Complete rewrite with API

---

## Security Features

✅ **Balance Validation** - Cannot withdraw more than available
✅ **Admin Approval Required** - No automatic withdrawals
✅ **Transaction Rollback** - Reverts on failure
✅ **Audit Trail** - Tracks who approved/rejected
✅ **Reason Required** - Must provide rejection reason
✅ **Real-Time Sync** - TanStack Query keeps data fresh

---

## Success Criteria

✅ User can submit withdrawal request
✅ Request saved as "pending" in MongoDB
✅ Balance NOT deducted until approval
✅ Admin can see all pending withdrawals
✅ Admin can approve → Balance deducted
✅ Admin can reject → Balance unchanged
✅ User sees updated balance within 3-5 seconds
✅ No localhost restart needed
✅ TanStack Query handles auto-refresh
✅ Pending badge shows count
✅ Statistics dashboard works
✅ Search & filter functional

---

## Next Steps (Optional Enhancements)

### 1. Email Notifications
- Send email when withdrawal approved/rejected
- Notify admin of new withdrawal requests

### 2. Withdrawal Limits
- Daily withdrawal limit per user
- Maximum withdrawal amount
- Minimum balance requirement

### 3. Transaction History
- User can view withdrawal history
- Download transaction receipts
- Export to PDF/CSV

### 4. Multi-Currency Support
- Support multiple currencies
- Currency conversion
- Exchange rate tracking

---

## Conclusion

🎉 **Withdrawal System সম্পূর্ণ হয়েছে!**

✅ User withdrawal request করতে পারবে
✅ Admin approve/reject করতে পারবে
✅ Balance automatic update হবে (3-5 seconds)
✅ TanStack Query দিয়ে instant update
✅ কোনো localhost restart লাগবে না
✅ Recharge এর মতোই smooth experience

**এখন test করুন এবং enjoy করুন!** 🚀

---

**Status**: ✅ COMPLETE
**Technology**: TanStack Query + MongoDB + NextAuth
**Update Speed**: 3-5 seconds (automatic)
**Balance Operation**: Deduction on approval
