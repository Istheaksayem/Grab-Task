# 🚀 Recharge System Setup - Quick Start

## ✅ Complete Setup in 3 Steps

### Step 1: Create MongoDB Collection

```bash
cd backend
node createRechargeCollection.js
```

**Expected Output:**
```
🔄 Connecting to MongoDB...
✅ Connected to database: GrabDB
✅ Created "recharges" collection with validation
✅ Created indexes on recharges collection
✅ Inserted sample recharge data
🎉 Recharge collection setup complete!
```

### Step 2: Start Backend Server

```bash
cd backend
npm run dev
```

**Expected Output:**
```
🚀 Server is running on port 5000
✅ Connected to MongoDB successfully
```

### Step 3: Start Frontend Server

```bash
cd frontend
npm run dev
```

**Expected Output:**
```
✓ Ready in 2s
○ Local: http://localhost:3000
```

---

## 🧪 Testing the System

### Test 1: User Submits Recharge Request

1. **Login as User:**
   - Go to: `http://localhost:3000/login`
   - Login with your credentials

2. **Submit Recharge:**
   - Go to: `http://localhost:3000/recharge`
   - Enter amount: `1000`
   - Select payment method: `ERC20`
   - Click "SUBMIT RECHARGE REQUEST"
   - ✅ Should see success message

3. **View History:**
   - Click the help icon (?) on recharge page
   - ✅ Should see your request with "PENDING" status

### Test 2: Admin Approves Request

1. **Login as Admin:**
   - Go to: `http://localhost:3000/login`
   - Login with admin credentials

2. **View Pending Requests:**
   - Go to: `http://localhost:3000/admin/recharge`
   - ✅ Should see the pending request in the table

3. **Approve Request:**
   - Click the green checkmark (✓) button
   - Confirm approval
   - ✅ Should see success message with new balance

4. **Verify Balance Updated:**
   - Check user's balance in database
   - ✅ Balance should be increased by the recharge amount

### Test 3: Admin Rejects Request

1. **Submit Another Request** (as user)
2. **Go to Admin Dashboard**
3. **Click Red X button** on the request
4. **Enter rejection reason:** "Invalid payment proof"
5. **Click "Reject Request"**
6. ✅ Request status should change to "REJECTED"

---

## 📊 Check MongoDB Data

### View Recharges Collection:

```javascript
// In MongoDB Compass or Shell
use GrabDB

// View all recharges
db.recharges.find().pretty()

// View pending requests
db.recharges.find({ status: "pending" }).pretty()

// View approved requests
db.recharges.find({ status: "approved" }).pretty()

// Count by status
db.recharges.aggregate([
  { $group: { _id: "$status", count: { $sum: 1 } } }
])
```

---

## 🎯 Features Working

### User Features:
- ✅ Submit recharge request
- ✅ View recharge history
- ✅ See request status (Pending/Approved/Rejected)
- ✅ Real-time balance display
- ✅ Payment method selection
- ✅ Quick amount selection

### Admin Features:
- ✅ View all recharge requests
- ✅ Filter by status (Pending/Approved/Rejected)
- ✅ Search by user/email/ID
- ✅ Approve requests (auto-updates user balance)
- ✅ Reject requests with reason
- ✅ View statistics dashboard
- ✅ Real-time data refresh

---

## 🔄 Complete Flow Example

### Scenario: User Recharges $1000

1. **User Action:**
   ```
   User logs in → Goes to /recharge → Enters $1000 → 
   Selects ERC20 → Submits request
   ```

2. **Database:**
   ```javascript
   {
     userId: ObjectId("..."),
     userEmail: "user@example.com",
     amount: 1000,
     status: "pending",
     requestedAt: ISODate("2026-05-05T10:30:00Z")
   }
   ```

3. **Admin Action:**
   ```
   Admin logs in → Goes to /admin/recharge → 
   Sees pending request → Clicks approve
   ```

4. **System Updates:**
   ```javascript
   // Recharge document updated:
   {
     status: "approved",
     approvedAt: ISODate("2026-05-05T11:00:00Z"),
     approvedBy: "admin@example.com"
   }
   
   // User document updated:
   {
     balance: 1455.78  // Previous: 455.78 + 1000
   }
   ```

5. **User Sees:**
   ```
   Balance updated from $455.78 to $1,455.78
   Request status changed to "APPROVED"
   ```

---

## 🐛 Troubleshooting

### Issue: Collection not created
**Solution:**
```bash
cd backend
node createRechargeCollection.js
```

### Issue: "User not found" when approving
**Check:**
1. User exists in `users` collection
2. `userId` in recharge matches user's `_id`

### Issue: Balance not updating
**Check:**
1. Backend console for errors
2. MongoDB connection is active
3. User document has `balance` field

### Issue: Requests not showing in admin
**Check:**
1. Backend is running on port 5000
2. Frontend API URL is correct in `.env`
3. MongoDB has data in `recharges` collection

---

## 📝 API Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/recharge/request` | User submits request |
| GET | `/api/recharge/history/:userId` | User's history |
| GET | `/api/admin/recharges?status=pending` | Admin views requests |
| PUT | `/api/admin/recharges/:id/approve` | Admin approves |
| PUT | `/api/admin/recharges/:id/reject` | Admin rejects |
| GET | `/api/admin/recharges/stats/summary` | Statistics |

---

## ✅ Verification Checklist

- [ ] MongoDB collection `recharges` created
- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] User can submit recharge request
- [ ] Request appears in admin dashboard
- [ ] Admin can approve request
- [ ] User balance updates after approval
- [ ] Admin can reject request with reason
- [ ] Statistics show correct counts
- [ ] Search and filter work in admin panel

---

## 🎉 Success!

If all tests pass, your recharge system is fully functional!

**User Flow:** Submit Request → Wait for Approval → Balance Updated
**Admin Flow:** View Requests → Review → Approve/Reject → User Notified

---

**Need Help?** Check `RECHARGE_SYSTEM_GUIDE.md` for detailed documentation.
