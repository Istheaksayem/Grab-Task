# Admin Dashboard Testing Checklist

## Pre-Testing Setup

### ✅ Step 1: Start Backend
```bash
cd backend
npm start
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
Ready on http://localhost:3000
```

---

## Test Cases

### ✅ Test 1: Dashboard Loads with Real Data

**Steps:**
1. Open browser: http://localhost:3000/login
2. Login as admin:
   - Email: `admin@grabtask.com`
   - Password: `admin123456`
3. Should redirect to: http://localhost:3000/admin

**Expected Result:**
- ✅ Dashboard loads without errors
- ✅ Stats cards show real numbers (not 12,543, ₹45,231, etc.)
- ✅ Revenue chart displays
- ✅ Quick stats panel shows numbers
- ✅ Recent activity table appears

**If Failed:**
- Check browser console (F12) for errors
- Verify backend is running
- Check MongoDB connection

---

### ✅ Test 2: Stats Cards Show Real Data

**Steps:**
1. Look at the 4 stats cards at top
2. Note the numbers

**Expected Result:**
- **Total Users:** Should match actual user count in MongoDB
- **Total Revenue:** Should match sum of approved recharges
- **Total Orders:** Should show 0 (placeholder)
- **Pending Withdrawals:** Should match sum of pending recharges

**Verify in MongoDB:**
```javascript
// In MongoDB Compass or Atlas
db.users.countDocuments() // Should match Total Users
db.recharges.aggregate([
  { $match: { status: 'approved' } },
  { $group: { _id: null, total: { $sum: '$amount' } } }
]) // Should match Total Revenue
```

---

### ✅ Test 3: Time Range Filter Works

**Steps:**
1. Note current stats (default: Last 7 Days)
2. Change to "Last 24 Hours"
3. Wait for data to load
4. Change to "Last 30 Days"
5. Change to "Last 90 Days"

**Expected Result:**
- ✅ Stats cards update when time range changes
- ✅ Revenue chart updates
- ✅ Growth percentages recalculate
- ✅ Loading state shows briefly

**If Failed:**
- Check Network tab (F12) for API calls
- Verify `/api/admin/dashboard/stats?timeRange=...` is called
- Check backend logs

---

### ✅ Test 4: Revenue Chart Shows Real Data

**Steps:**
1. Look at the revenue chart (left side, large card)
2. Hover over bars
3. Check total revenue at bottom

**Expected Result:**
- ✅ Bars show real revenue amounts
- ✅ Hover shows exact amount
- ✅ Total revenue matches sum of bars
- ✅ Growth percentage displayed
- ✅ Day labels correct (Mon, Tue, Wed, etc.)

**Verify:**
- If no recharges approved → All bars should be $0
- If recharges exist → Bars should show amounts

---

### ✅ Test 5: Quick Stats Panel

**Steps:**
1. Look at right side panel "Quick Stats"
2. Note the 4 numbers

**Expected Result:**
- **Active Users:** Users with balance > 0
- **Completed Today:** Recharges approved today
- **Pending KYC:** Users with pending KYC
- **VIP Members:** Users with VIP tier

**Test:**
1. Create a new user with balance
2. Refresh dashboard
3. Active Users should increase by 1

---

### ✅ Test 6: Recent Activity Table

**Steps:**
1. Scroll down to "Recent Activity" table
2. Check if transactions are shown

**Expected Result:**
- ✅ Shows last 10 recharge transactions
- ✅ User names from database
- ✅ Correct status badges (pending/approved/rejected)
- ✅ Time ago format ("2 minutes ago", "1 hour ago")
- ✅ Order IDs start with #RCH-

**If Empty:**
- Message: "No recent activity found"
- This is correct if no recharges exist

---

### ✅ Test 7: Auto-Refresh Works

**Steps:**
1. Note current data in Recent Activity
2. In another tab, approve a recharge as admin
3. Wait 30 seconds
4. Check Recent Activity table

**Expected Result:**
- ✅ Table automatically updates after 30 seconds
- ✅ New transaction appears at top
- ✅ No page reload needed

---

### ✅ Test 8: Manual Refresh Button

**Steps:**
1. Click "Refresh" button in header
2. Watch the button

**Expected Result:**
- ✅ Button shows spinning icon
- ✅ All data refreshes
- ✅ Stats cards update
- ✅ Chart updates
- ✅ Recent activity updates
- ✅ No errors in console

---

### ✅ Test 9: Loading States

**Steps:**
1. Clear browser cache (Ctrl+Shift+Delete)
2. Reload dashboard
3. Watch loading states

**Expected Result:**
- ✅ Initial loading: "Loading dashboard..." with spinner
- ✅ Revenue chart: Spinner while loading
- ✅ Quick stats: Spinner while loading
- ✅ Recent activity: Spinner while loading
- ✅ All load and display data

---

### ✅ Test 10: Empty States

**Steps:**
1. Use a fresh database with no recharges
2. Load dashboard

**Expected Result:**
- ✅ Stats show 0 values
- ✅ Revenue chart shows "No revenue data available"
- ✅ Recent activity shows "No recent activity found"
- ✅ Helpful messages displayed
- ✅ No errors or crashes

---

### ✅ Test 11: Growth Calculations

**Steps:**
1. Note current Total Revenue and growth %
2. Approve a recharge
3. Refresh dashboard
4. Check if growth % updated

**Expected Result:**
- ✅ Revenue increases
- ✅ Growth % recalculates
- ✅ Trend indicator correct (↑ or ↓)

---

### ✅ Test 12: Responsive Design

**Steps:**
1. Open DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Select iPhone/Android
4. Check dashboard layout

**Expected Result:**
- ✅ Stats cards stack vertically on mobile
- ✅ Chart remains visible
- ✅ Table scrolls horizontally
- ✅ All buttons accessible
- ✅ Text readable

---

### ✅ Test 13: Multiple Time Ranges

**Steps:**
1. Select "Last 24 Hours"
2. Note Total Revenue
3. Select "Last 7 Days"
4. Note Total Revenue (should be higher)
5. Select "Last 30 Days"
6. Note Total Revenue (should be even higher)

**Expected Result:**
- ✅ Revenue increases with longer time range
- ✅ Growth % changes
- ✅ Chart shows more days for longer ranges

---

### ✅ Test 14: API Endpoints

**Test directly with curl or Postman:**

```bash
# Test stats endpoint
curl http://localhost:5000/api/admin/dashboard/stats?timeRange=7d

# Test quick stats
curl http://localhost:5000/api/admin/dashboard/quick-stats

# Test revenue chart
curl http://localhost:5000/api/admin/dashboard/revenue-chart?timeRange=7d

# Test recent activity
curl http://localhost:5000/api/admin/dashboard/recent-activity?limit=10
```

**Expected Result:**
- ✅ All return JSON with `success: true`
- ✅ Data structure matches expected format
- ✅ No errors

---

### ✅ Test 15: Browser Console

**Steps:**
1. Open browser console (F12)
2. Go to Console tab
3. Load dashboard

**Expected Result:**
- ✅ No red errors
- ✅ No warnings about missing data
- ✅ API calls successful (check Network tab)

**If Errors:**
- Check error message
- Verify backend is running
- Check MongoDB connection
- Verify environment variables

---

## Performance Tests

### ✅ Test 16: Load Time

**Steps:**
1. Clear cache
2. Reload dashboard
3. Note load time

**Expected Result:**
- ✅ Dashboard loads in < 3 seconds
- ✅ Stats appear quickly
- ✅ Chart renders smoothly

---

### ✅ Test 17: Multiple Refreshes

**Steps:**
1. Click refresh button 10 times rapidly
2. Watch for errors

**Expected Result:**
- ✅ No crashes
- ✅ No duplicate data
- ✅ Handles multiple requests gracefully

---

## Data Integrity Tests

### ✅ Test 18: Verify MongoDB Data

**Steps:**
1. Open MongoDB Compass/Atlas
2. Check users collection
3. Check recharges collection
4. Compare with dashboard numbers

**Expected Result:**
- ✅ Dashboard numbers match MongoDB
- ✅ No discrepancies
- ✅ Calculations correct

---

### ✅ Test 19: Real-Time Updates

**Steps:**
1. Open dashboard in Browser 1
2. Open admin recharge page in Browser 2
3. Approve a recharge in Browser 2
4. Wait 30 seconds in Browser 1

**Expected Result:**
- ✅ Recent activity updates automatically
- ✅ New transaction appears
- ✅ Stats update on manual refresh

---

### ✅ Test 20: Edge Cases

**Test these scenarios:**

#### No Users
- Database with 0 users
- Dashboard should show 0 everywhere

#### No Recharges
- Users exist but no recharges
- Revenue should be $0.00

#### All Pending
- All recharges are pending
- Revenue should be $0.00
- Pending Withdrawals should show total

#### All Rejected
- All recharges rejected
- Revenue should be $0.00

**Expected Result:**
- ✅ No crashes
- ✅ Appropriate messages
- ✅ Correct calculations

---

## Final Checklist

Before marking as complete:

- [ ] All 20 tests pass
- [ ] No console errors
- [ ] No dummy data visible
- [ ] All numbers from MongoDB
- [ ] Time range filter works
- [ ] Refresh button works
- [ ] Auto-refresh works
- [ ] Loading states work
- [ ] Empty states work
- [ ] Responsive on mobile
- [ ] API endpoints working
- [ ] Growth calculations correct
- [ ] Recent activity updates
- [ ] Chart displays correctly

---

## Success Criteria

✅ **Dashboard is fully functional when:**
1. All stats show real MongoDB data
2. No hardcoded/dummy numbers
3. Time range filter updates data
4. Revenue chart shows real revenue
5. Recent activity shows real transactions
6. Auto-refresh works
7. Manual refresh works
8. No errors in console
9. Responsive design works
10. Empty states handled gracefully

---

## Common Issues & Solutions

### Issue 1: Stats show 0 everywhere
**Solution:**
- Check if users/recharges exist in MongoDB
- Verify MongoDB connection
- Check backend logs

### Issue 2: Chart not loading
**Solution:**
- Check Network tab for failed API calls
- Verify `/api/admin/dashboard/revenue-chart` endpoint
- Check backend logs for errors

### Issue 3: Recent activity empty
**Solution:**
- Check if recharges exist in database
- Verify recharges have `requestedAt` field
- Check backend aggregation query

### Issue 4: Growth % shows NaN
**Solution:**
- Check if previous period data exists
- Verify date calculations in backend
- Check for division by zero

---

## 🎉 If All Tests Pass

**Congratulations!** 🎊

Admin dashboard is fully functional with:
- ✅ Real MongoDB data
- ✅ No dummy data
- ✅ Dynamic calculations
- ✅ Auto-refresh
- ✅ Professional UI

**Ready for production!** 🚀
