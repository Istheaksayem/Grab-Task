# 🚀 Quick Setup - Withdrawal System

## এখন যা করতে হবে:

### Step 1: Create Withdrawal Collection
```bash
cd backend
node createWithdrawalCollection.js
```

**Expected Output:**
```
🔄 Connecting to MongoDB...
✅ Connected to database: grabtask
✅ Created "withdrawals" collection with validation
✅ Created indexes on withdrawals collection
🎉 Withdrawal collection setup complete!
```

### Step 2: Restart Backend Server
```bash
# Backend terminal এ Ctrl+C চাপুন, তারপর:
cd backend
node server.js
```

**Verify:**
```
✅ Connected to MongoDB
🚀 Server is running on port 5000
```

### Step 3: Restart Frontend Server
```bash
# Frontend terminal এ Ctrl+C চাপুন, তারপর:
cd frontend
npm run dev
```

**Verify:**
```
✓ Ready in 2s
○ Local: http://localhost:3000
```

---

## Test করুন:

### Test 1: User Withdrawal Request
1. Browser এ `http://localhost:3000` open করুন
2. User login করুন
3. Withdraw page এ যান
4. $500 withdrawal request করুন
5. Account details fill করুন
6. Submit করুন
7. ✅ "1 Pending" badge দেখবেন

### Test 2: Admin Approval
1. নতুন tab এ admin login করুন
2. Withdrawal Management এ যান
3. Pending withdrawal দেখবেন
4. "Approve" button click করুন
5. User dashboard tab এ ফিরে যান
6. ✅ **3-5 সেকেন্ডের মধ্যে** balance update হবে!

---

## কিভাবে কাজ করবে:

```
User Withdrawal Request
    ↓
Status: "pending"
Balance: NO CHANGE (still available)
    ↓
Admin Approves
    ↓
Balance: DEDUCTED (e.g., $1000 → $500)
Status: "approved"
    ↓
TanStack Query Auto-Refresh (3-5 seconds)
    ↓
User Dashboard: Balance Updated!
    ↓
✅ কোনো localhost restart লাগবে না!
```

---

## Features:

✅ **Automatic Balance Update** - 3-5 সেকেন্ডের মধ্যে
✅ **Pending Badge** - Shows withdrawal count
✅ **Admin Approval Required** - Balance deducted after approval
✅ **Rejection Handling** - Balance NOT deducted if rejected
✅ **TanStack Query** - Smart caching & auto-refresh
✅ **No Server Restart** - Instant updates

---

## Troubleshooting:

### Issue: Collection creation failed
**Solution:**
```bash
# Check MongoDB connection
cd backend
node server.js
# Should see: ✅ Connected to MongoDB
```

### Issue: Balance not updating
**Solution:**
1. Check browser console (F12) for errors
2. Verify backend is running (port 5000)
3. Check Network tab for API calls
4. Wait 3-5 seconds for auto-refresh

### Issue: "Pending" badge not showing
**Solution:**
1. Refresh the page
2. Check withdrawal was submitted successfully
3. Verify MongoDB has the withdrawal record

---

**Ready to test!** 🎉
