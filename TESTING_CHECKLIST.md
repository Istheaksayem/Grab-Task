# Testing Checklist - Balance Update System

## Pre-Testing Setup

### 1. Start Backend Server
```bash
cd backend
npm start
```
✅ Should see: "Server running on port 5000"
✅ Should see: "MongoDB connected successfully"

### 2. Start Frontend Server
```bash
cd frontend
npm run dev
```
✅ Should see: "Ready on http://localhost:3000"

### 3. Verify Environment Variables

**Backend (.env):**
```env
MONGODB_URI=mongodb+srv://...
PORT=5000
```

**Frontend (.env):**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key
```

## Test Cases

### ✅ Test 1: Auto-Refresh (10 Second Update)

**Steps:**
1. Open Browser 1 (Chrome)
   - Go to http://localhost:3000/login
   - Login as user: `test@example.com` / `password123`
   - Note current balance (e.g., $0.00)

2. Open Browser 2 (Firefox/Incognito)
   - Go to http://localhost:3000/login
   - Login as admin: `admin@grabtask.com` / `admin123456`
   - Go to Admin Dashboard → Recharge Management
   - Find test@example.com's pending request
   - Click "Approve" for $1000

3. Back to Browser 1 (User)
   - **DO NOT REFRESH PAGE**
   - Wait 10 seconds
   - Watch the balance card

**Expected Result:**
✅ Balance should automatically change from $0.00 to $1000.00
✅ No page reload needed
✅ No logout/login needed

**If Failed:**
- Check browser console (F12) for errors
- Verify backend is running
- Check Network tab for `/api/auth/update-session` calls

---

### ✅ Test 2: Manual Refresh Button

**Steps:**
1. Login as user (test@example.com)
2. Go to User Dashboard
3. Note current balance
4. In another tab, login as admin and approve a recharge
5. Back to user dashboard
6. Click the 🔄 refresh icon next to balance

**Expected Result:**
✅ Refresh icon should spin
✅ Balance should update immediately
✅ Icon should stop spinning after update

**If Failed:**
- Check if refresh button is visible
- Check console for errors
- Verify `/api/auth/update-session` endpoint is working

---

### ✅ Test 3: Recharge Page Auto-Refresh

**Steps:**
1. Login as user
2. Go to Recharge page (http://localhost:3000/recharge)
3. Note balance at top of page
4. In another tab, admin approves a recharge
5. Wait 10 seconds on recharge page

**Expected Result:**
✅ Balance at top should auto-update
✅ No page reload needed

---

### ✅ Test 4: Cumulative Balance Updates

**Steps:**
1. User starts with $0.00
2. Admin approves $1000 → User sees $1000.00
3. User submits another $500 request
4. Admin approves $500 → User sees $1500.00
5. User submits $2000 request
6. Admin approves $2000 → User sees $3500.00

**Expected Result:**
✅ Balance keeps adding up (cumulative)
✅ Each approval adds to previous balance
✅ No balance reset

**If Failed:**
- Check backend MongoDB - verify balance is using $inc operator
- Check backend logs for balance update operations

---

### ✅ Test 5: Rejected Requests Don't Update Balance

**Steps:**
1. User balance: $1000.00
2. User submits $500 recharge request
3. Admin REJECTS the request
4. Check user balance

**Expected Result:**
✅ Balance should remain $1000.00
✅ Rejected amount should NOT be added

---

### ✅ Test 6: Multiple Components Update Together

**Steps:**
1. Login as user
2. Open User Dashboard (has UserHeader with balance)
3. Note balance in UserHeader component
4. Admin approves recharge in another tab
5. Wait 10 seconds

**Expected Result:**
✅ Balance in UserHeader should update
✅ If BalanceCard is visible, it should also update
✅ All balance displays should show same amount

---

### ✅ Test 7: Refresh After Recharge Submission

**Steps:**
1. Login as user
2. Go to Recharge page
3. Submit a $1000 recharge request
4. Observe the page

**Expected Result:**
✅ Success message appears
✅ Recharge history updates immediately
✅ Balance refreshes automatically
✅ New request appears in history list

---

### ✅ Test 8: Session Persistence

**Steps:**
1. Login as user
2. Note balance (e.g., $1000.00)
3. Navigate to different pages:
   - Home → Recharge → User Dashboard → Orders
4. Check balance on each page

**Expected Result:**
✅ Balance should be consistent across all pages
✅ No balance reset when navigating
✅ Session data persists

---

### ✅ Test 9: Logout/Login Still Works

**Steps:**
1. Login as user with $1000 balance
2. Logout
3. Login again

**Expected Result:**
✅ Balance should still show $1000.00
✅ No data loss
✅ Session restored correctly

---

### ✅ Test 10: Error Handling

**Steps:**
1. Login as user
2. Stop backend server (Ctrl+C in backend terminal)
3. Wait for auto-refresh (10 seconds)
4. Click manual refresh button

**Expected Result:**
✅ No crash or white screen
✅ Error logged in console (check F12)
✅ UI remains functional
✅ When backend restarts, refresh should work again

---

## Performance Tests

### ✅ Test 11: Multiple Users Simultaneously

**Steps:**
1. Open 3 different browsers/incognito windows
2. Login as 3 different users
3. Admin approves recharges for all 3
4. Observe all 3 user dashboards

**Expected Result:**
✅ Each user sees their own balance update
✅ No cross-contamination of data
✅ All updates happen within 10 seconds

---

### ✅ Test 12: Network Throttling

**Steps:**
1. Open Chrome DevTools (F12)
2. Go to Network tab
3. Set throttling to "Slow 3G"
4. Login as user
5. Admin approves recharge
6. Wait for update

**Expected Result:**
✅ Update should still work (may take longer)
✅ No timeout errors
✅ Graceful handling of slow network

---

## Browser Compatibility

### ✅ Test 13: Cross-Browser Testing

Test on:
- [ ] Chrome
- [ ] Firefox
- [ ] Edge
- [ ] Safari (if available)

**Expected Result:**
✅ Works on all browsers
✅ Refresh icon displays correctly
✅ Auto-refresh works on all

---

## Mobile Testing

### ✅ Test 14: Mobile Responsive

**Steps:**
1. Open Chrome DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Select iPhone/Android device
4. Test all features

**Expected Result:**
✅ Refresh button visible and clickable
✅ Balance displays correctly
✅ Auto-refresh works on mobile view

---

## Database Verification

### ✅ Test 15: MongoDB Data Integrity

**Steps:**
1. Open MongoDB Compass or Atlas
2. Connect to your database
3. Find users collection
4. Check a user's balance field
5. Admin approves recharge
6. Refresh MongoDB view
7. Check balance again

**Expected Result:**
✅ Balance in database matches UI
✅ Balance updates in MongoDB when approved
✅ No data corruption

---

## Security Tests

### ✅ Test 16: Unauthorized Access

**Steps:**
1. Logout from all accounts
2. Try to access: http://localhost:3000/api/auth/update-session
3. Should get 401 Unauthorized

**Expected Result:**
✅ Cannot access without valid session
✅ Returns proper error message

---

### ✅ Test 17: Role-Based Access

**Steps:**
1. Login as regular user
2. Try to access admin recharge page
3. Should be redirected

**Expected Result:**
✅ Users cannot access admin pages
✅ Proper role checking in place

---

## Final Checklist

Before marking as complete, verify:

- [ ] Auto-refresh works (10 second interval)
- [ ] Manual refresh button works
- [ ] Balance updates without logout/login
- [ ] Cumulative balance works correctly
- [ ] Rejected requests don't update balance
- [ ] All components show same balance
- [ ] Works on multiple browsers
- [ ] Mobile responsive
- [ ] No console errors
- [ ] Database updates correctly
- [ ] Security checks pass
- [ ] Performance is acceptable

---

## Common Issues & Solutions

### Issue 1: Balance Not Updating
**Solution:**
- Check backend is running
- Verify MongoDB connection
- Check environment variables
- Clear browser cache

### Issue 2: Refresh Button Not Visible
**Solution:**
- Check if RefreshCw icon is imported
- Verify component is using latest code
- Clear browser cache and reload

### Issue 3: Console Errors
**Solution:**
- Check Network tab for failed requests
- Verify API endpoints are correct
- Check CORS settings if needed

### Issue 4: Slow Updates
**Solution:**
- Check network speed
- Verify backend response time
- Consider reducing refresh interval (currently 10s)

---

## Success Criteria

✅ All 17 tests pass
✅ No console errors
✅ Balance updates within 10 seconds
✅ Manual refresh works instantly
✅ Works across all browsers
✅ Mobile responsive
✅ Database integrity maintained
✅ Security checks pass

## Next Steps After Testing

If all tests pass:
1. ✅ Mark task as complete
2. ✅ Deploy to production (if ready)
3. ✅ Monitor for any issues
4. ✅ Gather user feedback

If tests fail:
1. ❌ Document which tests failed
2. ❌ Check error logs
3. ❌ Fix issues
4. ❌ Re-run tests
