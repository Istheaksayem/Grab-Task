# GrabTask Backend API

A complete REST API server for the GrabTask platform built with Express.js and MongoDB.

## 🚀 Features

- **Authentication**: User registration and login
- **User Management**: Profile management, KYC verification
- **Recharge System**: Deposit requests and approval workflow
- **Withdrawal System**: Withdrawal requests with fee calculation
- **Order/Task Management**: Create and complete orders with commission
- **Admin Dashboard**: Complete admin panel with statistics and management

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)

## 🛠️ Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017
DB_NAME=grabtask
```

4. Start MongoDB:
```bash
# On Windows
net start MongoDB

# On Mac/Linux
sudo systemctl start mongod
```

5. Start the server:
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users/:userId` - Get user profile
- `PUT /api/users/:userId` - Update user profile

### Recharge
- `POST /api/recharge` - Create recharge request
- `GET /api/recharge/user/:userId` - Get user recharges
- `GET /api/recharge` - Get all recharges (Admin)
- `PUT /api/recharge/:rechargeId` - Approve/Reject recharge (Admin)

### Withdrawal
- `POST /api/withdrawal` - Create withdrawal request
- `GET /api/withdrawal/user/:userId` - Get user withdrawals
- `GET /api/withdrawal` - Get all withdrawals (Admin)
- `PUT /api/withdrawal/:withdrawalId` - Approve/Reject withdrawal (Admin)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/user/:userId` - Get user orders
- `GET /api/orders` - Get all orders (Admin)
- `PUT /api/orders/:orderId/complete` - Complete order

### Admin
- `GET /api/admin/stats` - Get dashboard statistics
- `GET /api/admin/users` - Get all users with filters
- `PUT /api/admin/users/:userId/status` - Update user status
- `PUT /api/admin/users/:userId/kyc` - Update KYC status
- `PUT /api/admin/users/:userId/vip` - Update VIP tier

## 📝 Example Requests

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "+1234567890"
  }'
```

### Login User
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Create Recharge Request
```bash
curl -X POST http://localhost:5000/api/recharge \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID_HERE",
    "amount": 1000,
    "paymentMethod": "ERC20",
    "transactionId": "0x123abc..."
  }'
```

### Create Withdrawal Request
```bash
curl -X POST http://localhost:5000/api/withdrawal \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID_HERE",
    "amount": 500,
    "walletAddress": "TQb2Ms3Kx8Hv2Jq9v7YlXtD4ha",
    "fundPassword": "123456"
  }'
```

## 🗄️ Database Collections

### users
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  password: String,
  phone: String,
  balance: Number,
  vipTier: String, // 'Regular', 'VIP 1', 'VIP 2', 'VIP 3'
  kycStatus: String, // 'pending', 'approved', 'rejected'
  status: String, // 'active', 'inactive', 'banned'
  createdAt: Date,
  updatedAt: Date
}
```

### recharges
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  amount: Number,
  paymentMethod: String,
  transactionId: String,
  proofUrl: String,
  status: String, // 'pending', 'approved', 'rejected'
  createdAt: Date,
  updatedAt: Date
}
```

### withdrawals
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  amount: Number,
  fee: Number,
  finalAmount: Number,
  walletAddress: String,
  status: String, // 'pending', 'approved', 'rejected', 'completed'
  createdAt: Date,
  updatedAt: Date
}
```

### orders
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  taskType: String,
  amount: Number,
  commission: Number,
  status: String, // 'pending', 'completed', 'cancelled'
  createdAt: Date,
  updatedAt: Date
}
```

## 🔒 Security Notes

⚠️ **Important**: This is a development version. For production:

1. **Hash passwords** using bcrypt
2. **Add JWT authentication** for protected routes
3. **Implement rate limiting** to prevent abuse
4. **Add input validation** using libraries like Joi or express-validator
5. **Enable HTTPS** for secure communication
6. **Add request logging** for monitoring
7. **Implement proper error handling**
8. **Add database indexes** for better performance

## 🐛 Troubleshooting

### MongoDB Connection Error
```bash
# Check if MongoDB is running
mongosh

# If not running, start it
sudo systemctl start mongod
```

### Port Already in Use
```bash
# Change PORT in .env file
PORT=5001
```

## 📞 Support

For issues or questions, contact: support@grabtask.com

## 📄 License

ISC
