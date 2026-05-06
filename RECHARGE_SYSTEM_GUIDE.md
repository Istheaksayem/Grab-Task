# 💰 Recharge System - Complete Guide

## Overview

Complete recharge request and approval system where:
1. **Users** submit recharge requests
2. **Admin** reviews and approves/rejects requests
3. **Balance** is automatically updated upon approval

---

## 🏗️ System Architecture

```
User Flow:
User → Submit Recharge Request → Pending Status → Admin Review → Approved/Rejected → Balance Updated

Admin Flow:
Admin Dashboard → View Pending Requests → Review Details → Approve/Reject → User Balance Updated
```

---

## 📁 Files Created/Modified

### Backend Files:
1. **`backend/server.js`** - Added recharge API routes
2. **`backend/createRechargeCollection.js`** - MongoDB collection setup script

### Frontend Files:
1. **`frontend/src/app/recharge/page.jsx`** - User recharge request page (updated)
2. **`frontend/src/app/admin/recharge/page.jsx`** - Admin management page (needs update)

---

## 🔌 Backend API Endpoints

### User Endpoints:

#### 1. Submit Recharge Request
```http
POST /api/recharge/request
Content-Type: application/json

{
  "userId": "507f1f77bcf86cd799439011",
  "email": "user@example.com",
  "amount": 1000,
  "paymentMethod": "ERC20"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Recharge request submitted successfully",
  "data": {
    "requestId": "507f1f77bcf86cd799439012",
    "amount": 1000,
    "status": "pending"
  }
}
```

#### 2. Get User Recharge History
```http
GET /api/recharge/history/:userId
```

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "userId": "507f1f77bcf86cd799439011",
      "userEmail": "user@example.com",
      "userName": "John Doe",
      "amount": 1000,
      "paymentMethod": "ERC20",
      "status": "pending",
      "requestedAt": "2026-05-05T10:30:00.000Z",
      "approvedAt": null,
      "approvedBy": null
    }
  ]
}
```

### Admin Endpoints:

#### 3. Get All Recharge Requests
```http
GET /api/admin/recharges?status=pending
```

**Response:**
```json
{
  "success": true,
  "count": 23,
  "data": [...]
}
```

#### 4. Get Single Recharge Request
```http
GET /api/admin/recharges/:id
```

#### 5. Approve Recharge Request
```http
PUT /api/admin/recharges/:id/approve
Content-Type: application/json

{
  "adminId": "admin123",
  "adminEmail": "admin@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Recharge approved successfully",
  "data": {
    "rechargeId": "507f1f77bcf86cd799439012",
    "amount": 1000,
    "newBalance": 1455.78,
    "approvedAt": "2026-05-05T11:00:00.000Z"
  }
}
```

#### 6. Reject Recharge Request
```http
PUT /api/admin/recharges/:id/reject
Content-Type: application/json

{
  "adminId": "admin123",
  "adminEmail": "admin@example.com",
  "reason": "Invalid payment proof"
}
```

#### 7. Get Recharge Statistics
```http
GET /api/admin/recharges/stats/summary
```

**Response:**
```json
{
  "success": true,
  "data": {
    "pending": {
      "count": 23,
      "amount": 45000
    },
    "approved": {
      "count": 1245,
      "amount": 2450000
    },
    "rejected": {
      "count": 87
    }
  }
}
```

---

## 🗄️ MongoDB Collection Structure

### Collection: `recharges`

```javascript
{
  _id: ObjectId,
  userId: ObjectId,              // Reference to users collection
  userEmail: String,             // User email
  userName: String,              // User name
  amount: Number,                // Recharge amount (positive)
  paymentMethod: String,         // "ERC20", "TRC20", etc.
  status: String,                // "pending", "approved", "rejected"
  requestedAt: Date,             // Request timestamp
  approvedAt: Date | null,       // Approval timestamp
  approvedBy: String | null,     // Admin who approved
  rejectedAt: Date | null,       // Rejection timestamp
  rejectedBy: String | null,     // Admin who rejected
  rejectionReason: String | null // Reason for rejection
}
```

### Indexes:
- `userId` (ascending)
- `status` (ascending)
- `requestedAt` (descending)
- `userEmail` (ascending)

---

## 🚀 Setup Instructions

### Step 1: Create MongoDB Collection

```bash
cd backend
node createRechargeCollection.js
```

**Expected Output:**
```
✅ Connected to database: GrabDB
✅ Created "recharges" collection with validation
✅ Created indexes on recharges collection
✅ Inserted sample recharge data
🎉 Recharge collection setup complete!
```

### Step 2: Start Backend

```bash
cd backend
npm run dev
```

### Step 3: Start Frontend

```bash
cd frontend
npm run dev
```

---

## 📱 User Flow

### 1. User Submits Recharge Request

1. User logs in
2. Goes to `/recharge` page
3. Enters amount (minimum $100)
4. Selects payment method (ERC20/TRC20)
5. Copies deposit address
6. Makes payment
7. Clicks "SUBMIT RECHARGE REQUEST"
8. Request saved with "pending" status

### 2. User Views Request History

- Click help icon (?) on recharge page
- See all past requests with status:
  - 🕐 **Pending** - Waiting for admin approval
  - ✅ **Approved** - Balance credited
  - ❌ **Rejected** - Request denied with reason

---

## 👨‍💼 Admin Flow

### 1. View Pending Requests

1. Admin logs in
2. Goes to `/admin/recharge`
3. Sees dashboard with:
   - Pending requests count
   - Approved today count
   - Total amount today
   - Success rate

### 2. Review Request

1. Click on pending request
2. View details:
   - User information
   - Amount requested
   - Payment method
   - Request timestamp
   - Payment proof (if uploaded)

### 3. Approve Request

1. Click "Approve" button
2. System:
   - Updates recharge status to "approved"
   - Adds amount to user's balance
   - Records approval timestamp
   - Records admin who approved

### 4. Reject Request

1. Click "Reject" button
2. Enter rejection reason
3. System:
   - Updates recharge status to "rejected"
   - Records rejection timestamp
   - Records admin who rejected
   - Saves rejection reason

---

## 🔒 Security Features

1. **User Authentication**: Only logged-in users can submit requests
2. **Admin Authorization**: Only admins can approve/reject
3. **Amount Validation**: Minimum $100, must be positive
4. **Status Validation**: Can only approve/reject pending requests
5. **Transaction Safety**: Rollback if user update fails
6. **Audit Trail**: Records who approved/rejected and when

---

## 🧪 Testing Guide

### Test User Recharge Request:

```bash
curl -X POST http://localhost:5000/api/recharge/request \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "YOUR_USER_ID",
    "email": "test@example.com",
    "amount": 1000,
    "paymentMethod": "ERC20"
  }'
```

### Test Get Recharge History:

```bash
curl http://localhost:5000/api/recharge/history/YOUR_USER_ID
```

### Test Admin Approve:

```bash
curl -X PUT http://localhost:5000/api/admin/recharges/RECHARGE_ID/approve \
  -H "Content-Type: application/json" \
  -d '{
    "adminEmail": "admin@example.com"
  }'
```

### Test Admin Reject:

```bash
curl -X PUT http://localhost:5000/api/admin/recharges/RECHARGE_ID/reject \
  -H "Content-Type: application/json" \
  -d '{
    "adminEmail": "admin@example.com",
    "reason": "Invalid payment proof"
  }'
```

---

## 📊 Database Queries

### Find all pending requests:
```javascript
db.recharges.find({ status: "pending" })
```

### Find user's recharge history:
```javascript
db.recharges.find({ userId: ObjectId("USER_ID") }).sort({ requestedAt: -1 })
```

### Get total approved amount:
```javascript
db.recharges.aggregate([
  { $match: { status: "approved" } },
  { $group: { _id: null, total: { $sum: "$amount" } } }
])
```

### Get pending requests count:
```javascript
db.recharges.countDocuments({ status: "pending" })
```

---

## 🎯 Features Implemented

✅ User can submit recharge requests
✅ User can view recharge history
✅ Admin can view all requests
✅ Admin can filter by status
✅ Admin can approve requests
✅ Admin can reject requests with reason
✅ Balance automatically updated on approval
✅ Transaction rollback on failure
✅ Audit trail (who approved/rejected)
✅ Statistics dashboard
✅ Status badges (pending/approved/rejected)
✅ Real-time balance display

---

## 🚧 Future Enhancements

1. **Payment Proof Upload**
   - Allow users to upload payment screenshots
   - Store in cloud storage (AWS S3, Cloudinary)
   - Display in admin review

2. **Email Notifications**
   - Send email when request is approved
   - Send email when request is rejected
   - Include rejection reason

3. **Webhook Integration**
   - Auto-verify payments via blockchain
   - Auto-approve verified transactions

4. **Bulk Actions**
   - Approve multiple requests at once
   - Export to CSV/Excel

5. **Advanced Filters**
   - Filter by date range
   - Filter by amount range
   - Filter by payment method

6. **Analytics**
   - Daily/weekly/monthly charts
   - User recharge patterns
   - Payment method distribution

---

## 🐛 Troubleshooting

### Issue: Request not saving
**Check:**
- MongoDB connection
- User ID is valid ObjectId
- Amount is positive number

### Issue: Balance not updating
**Check:**
- User exists in database
- Recharge status is "pending"
- No errors in backend console

### Issue: Admin can't approve
**Check:**
- Request status is "pending"
- Admin is authenticated
- Backend API is running

---

## 📞 Support

If you encounter issues:
1. Check backend console for errors
2. Check browser console (F12)
3. Verify MongoDB connection
4. Test API endpoints with curl/Postman
5. Check user and recharge IDs are valid

---

**Status:** ✅ Backend Complete | 🔄 Admin Frontend Needs Update

**Last Updated:** 2026-05-05
