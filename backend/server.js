require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: ['https://grap-frontend-ten.vercel.app', "http://localhost:3000"], // Frontend URL
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'grabtask';

let db;
let client;

// Connect to MongoDB
async function connectDB() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    console.log(`📍 Database: ${DB_NAME}`);

    client = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    await client.connect();
    await client.db("admin").command({ ping: 1 });

    db = client.db(DB_NAME);
    console.log('✅ Connected to MongoDB successfully');
    console.log(`📦 Using database: ${DB_NAME}`);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    console.error('💡 Troubleshooting:');
    console.error('   1. Check MongoDB URI in .env');
    console.error('   2. Verify database user permissions');
    console.error('   3. Whitelist IP in MongoDB Atlas');
    process.exit(1);
  }
}

// Export db for use in routes
const getDB = () => db;

// In-memory OTP store: email -> { otp, expiresAt, verified }
const otpStore = new Map();
const OTP_EXPIRY_MS = 5 * 60 * 1000;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

const mailTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ============================================
// AUTHENTICATION ROUTES
// ============================================

// POST send OTP to email
app.post('/api/auth/send-otp', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    const normalizedEmail = normalizeEmail(email);

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format',
      });
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return res.status(500).json({
        success: false,
        message: 'Email service is not configured',
      });
    }

    const existingUser = await db.collection('users').findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      });
    }

    const otp = generateOtp();
    const expiresAt = Date.now() + OTP_EXPIRY_MS;

    otpStore.set(normalizedEmail, { otp, expiresAt, verified: false });

    await mailTransporter.sendMail({
      from: process.env.EMAIL_USER,
      to: normalizedEmail,
      subject: 'Your GrabTask verification code',
      text: `Your verification code is ${otp}. It expires in 5 minutes.`,
      html: `<p>Your verification code is <strong>${otp}</strong>.</p><p>It expires in 5 minutes.</p>`,
    });

    res.json({
      success: true,
      message: 'OTP sent to your email',
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP',
      error: error.message,
    });
  }
});

// POST verify OTP
app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required',
      });
    }

    const normalizedEmail = normalizeEmail(email);
    const record = otpStore.get(normalizedEmail);

    if (!record) {
      return res.status(400).json({
        success: false,
        message: 'No OTP found for this email. Please request a new one.',
      });
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(normalizedEmail);
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.',
      });
    }

    if (String(otp).trim() !== record.otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP',
      });
    }

    record.verified = true;
    otpStore.set(normalizedEmail, record);

    res.json({
      success: true,
      message: 'Email verified successfully',
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify OTP',
      error: error.message,
    });
  }
});

// POST register new user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, invitationCode } = req.body;

    // Validation
    if (!email || !password || !invitationCode) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, and invitation code are required'
      });
    }

    const normalizedEmail = normalizeEmail(email);

    // Email validation
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format'
      });
    }

    const otpRecord = otpStore.get(normalizedEmail);
    if (!otpRecord?.verified) {
      return res.status(400).json({
        success: false,
        message: 'Please verify your email with OTP before registering',
      });
    }

    if (Date.now() > otpRecord.expiresAt) {
      otpStore.delete(normalizedEmail);
      return res.status(400).json({
        success: false,
        message: 'Email verification has expired. Please verify your email again.',
      });
    }

    // Password validation
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Check if user already exists
    const existingUser = await db.collection('users').findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Validate invitation code (you can customize this logic)
    // For now, accepting any non-empty code
    if (!invitationCode || invitationCode.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid invitation code'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = {
      email: normalizedEmail,
      password: hashedPassword,
      invitationCode,
      emailVerified: true,
      name: normalizedEmail.split('@')[0], // Default name from email
      phone: '',
      balance: 0,
      vipTier: 'Regular',
      kycStatus: 'pending',
      status: 'active',
      role: 'user',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('users').insertOne(newUser);
    otpStore.delete(normalizedEmail);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        id: result.insertedId,
        email: newUser.email,
        name: newUser.name
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
});

// POST login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find user
    const user = await db.collection('users').findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user is active
    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Account is not active. Please contact support.'
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Return user data (without password)
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role || 'user',
        vipTier: user.vipTier,
        balance: user.balance
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
});

// GET user profile by email
app.get('/api/auth/user/:email', async (req, res) => {
  try {
    const { email } = req.params;

    const user = await db.collection('users').findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Return user data without password
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      data: userWithoutPassword
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST change password
app.post('/api/auth/change-password', async (req, res) => {
  try {
    const { userId, email, currentPassword, newPassword } = req.body;

    // Validation
    if (!userId || !email || !currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Validate new password length
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }

    // Find user
    const user = await db.collection('users').findOne({
      _id: new ObjectId(userId),
      email: email
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Check if new password is same as current
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from current password'
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await db.collection('users').updateOne(
      { _id: new ObjectId(userId) },
      {
        $set: {
          password: hashedPassword,
          updatedAt: new Date()
        }
      }
    );

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      error: error.message
    });
  }
});

// ============================================
// RECHARGE ROUTES
// ============================================

// POST - User submits recharge request
app.post('/api/recharge/request', async (req, res) => {
  try {
    const { userId, email, amount, paymentMethod } = req.body;

    // Validation
    if (!userId || !email || !amount) {
      return res.status(400).json({
        success: false,
        message: 'User ID, email, and amount are required'
      });
    }

    // Validate amount
    const rechargeAmount = parseFloat(amount);
    if (isNaN(rechargeAmount) || rechargeAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid amount. Must be greater than 0'
      });
    }

    // Check if user exists
    const user = await db.collection('users').findOne({
      _id: new ObjectId(userId)
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Create recharge request
    const rechargeRequest = {
      userId: new ObjectId(userId),
      userEmail: email,
      userName: user.name || email.split('@')[0],
      amount: rechargeAmount,
      paymentMethod: paymentMethod || 'Bank Transfer',
      status: 'pending',
      requestedAt: new Date(),
      approvedAt: null,
      approvedBy: null,
      rejectedAt: null,
      rejectedBy: null,
      rejectionReason: null,
    };

    const result = await db.collection('recharges').insertOne(rechargeRequest);

    // Emit real-time notification to chat-server
    try {
      fetch('http://localhost:3001/api/notifications/emit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'new_notification',
          data: {
            id: result.insertedId.toString(),
            text: `New recharge request of $${rechargeAmount} from ${user.name || email.split('@')[0]}`,
            time: 'Just now',
            unread: true,
            type: 'recharge',
            amount: rechargeAmount,
            userEmail: email,
            createdAt: new Date()
          }
        })
      }).catch(err => console.error('Notification emit error:', err.message));
    } catch (e) {
      console.error('Notification emit exception:', e.message);
    }

    res.status(201).json({
      success: true,
      message: 'Recharge request submitted successfully',
      data: {
        requestId: result.insertedId,
        amount: rechargeAmount,
        status: 'pending'
      }
    });
  } catch (error) {
    console.error('Recharge request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit recharge request',
      error: error.message
    });
  }
});

// GET - User's recharge history
app.get('/api/recharge/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const recharges = await db.collection('recharges')
      .find({ userId: new ObjectId(userId) })
      .sort({ requestedAt: -1 })
      .toArray();

    res.json({
      success: true,
      count: recharges.length,
      data: recharges
    });
  } catch (error) {
    console.error('Get recharge history error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - All recharge requests (Admin)
app.get('/api/admin/recharges', async (req, res) => {
  try {
    const { status } = req.query;

    const filter = status ? { status } : {};

    const recharges = await db.collection('recharges')
      .find(filter)
      .sort({ requestedAt: -1 })
      .toArray();

    res.json({
      success: true,
      count: recharges.length,
      data: recharges
    });
  } catch (error) {
    console.error('Get recharges error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - Single recharge request details
app.get('/api/admin/recharges/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const recharge = await db.collection('recharges').findOne({
      _id: new ObjectId(id)
    });

    if (!recharge) {
      return res.status(404).json({
        success: false,
        message: 'Recharge request not found'
      });
    }

    res.json({
      success: true,
      data: recharge
    });
  } catch (error) {
    console.error('Get recharge error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT - Approve recharge request (Admin)
app.put('/api/admin/recharges/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { adminId, adminEmail } = req.body;

    // Get recharge request
    const recharge = await db.collection('recharges').findOne({
      _id: new ObjectId(id)
    });

    if (!recharge) {
      return res.status(404).json({
        success: false,
        message: 'Recharge request not found'
      });
    }

    if (recharge.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot approve. Request is already ${recharge.status}`
      });
    }

    // Start transaction-like operations
    // 1. Update recharge status
    await db.collection('recharges').updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: 'approved',
          approvedAt: new Date(),
          approvedBy: adminEmail || adminId
        }
      }
    );

    // 2. Add amount to user's balance
    const updateResult = await db.collection('users').updateOne(
      { _id: recharge.userId },
      {
        $inc: { balance: recharge.amount },
        $set: { updatedAt: new Date() }
      }
    );

    if (updateResult.matchedCount === 0) {
      // Rollback recharge status if user update failed
      await db.collection('recharges').updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            status: 'pending',
            approvedAt: null,
            approvedBy: null
          }
        }
      );

      return res.status(404).json({
        success: false,
        message: 'User not found. Recharge approval rolled back.'
      });
    }

    // Get updated user balance
    const updatedUser = await db.collection('users').findOne({
      _id: recharge.userId
    });

    res.json({
      success: true,
      message: 'Recharge approved successfully',
      data: {
        rechargeId: id,
        amount: recharge.amount,
        newBalance: updatedUser.balance,
        approvedAt: new Date()
      }
    });
  } catch (error) {
    console.error('Approve recharge error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve recharge',
      error: error.message
    });
  }
});

// PUT - Reject recharge request (Admin)
app.put('/api/admin/recharges/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { adminId, adminEmail, reason } = req.body;

    // Get recharge request
    const recharge = await db.collection('recharges').findOne({
      _id: new ObjectId(id)
    });

    if (!recharge) {
      return res.status(404).json({
        success: false,
        message: 'Recharge request not found'
      });
    }

    if (recharge.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject. Request is already ${recharge.status}`
      });
    }

    // Update recharge status
    await db.collection('recharges').updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: 'rejected',
          rejectedAt: new Date(),
          rejectedBy: adminEmail || adminId,
          rejectionReason: reason || 'No reason provided'
        }
      }
    );

    res.json({
      success: true,
      message: 'Recharge request rejected',
      data: {
        rechargeId: id,
        status: 'rejected',
        reason: reason || 'No reason provided'
      }
    });
  } catch (error) {
    console.error('Reject recharge error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject recharge',
      error: error.message
    });
  }
});

// GET - Recharge statistics (Admin)
app.get('/api/admin/recharges/stats/summary', async (req, res) => {
  try {
    const totalPending = await db.collection('recharges').countDocuments({ status: 'pending' });
    const totalApproved = await db.collection('recharges').countDocuments({ status: 'approved' });
    const totalRejected = await db.collection('recharges').countDocuments({ status: 'rejected' });

    // Get total amount by status
    const pendingAmount = await db.collection('recharges').aggregate([
      { $match: { status: 'pending' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]).toArray();

    const approvedAmount = await db.collection('recharges').aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]).toArray();

    res.json({
      success: true,
      data: {
        pending: {
          count: totalPending,
          amount: pendingAmount.length > 0 ? pendingAmount[0].total : 0
        },
        approved: {
          count: totalApproved,
          amount: approvedAmount.length > 0 ? approvedAmount[0].total : 0
        },
        rejected: {
          count: totalRejected
        }
      }
    });
  } catch (error) {
    console.error('Get recharge stats error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// PUBLIC ROUTES (for home page display)
// ============================================

// GET - Recent approved transactions (Public - for home page)
app.get('/api/public/recent-transactions', async (req, res) => {
  try {
    const { type, limit = 20 } = req.query;

    let transactions = [];

    if (type === 'withdrawals' || !type) {
      const withdrawals = await db.collection('withdrawals')
        .find({ status: 'approved' })
        .sort({ approvedAt: -1 })
        .limit(parseInt(limit))
        .toArray();

      transactions = withdrawals.map(w => ({
        ...w,
        type: 'withdrawal'
      }));
    }

    if (type === 'recharges' || !type) {
      const recharges = await db.collection('recharges')
        .find({ status: 'approved' })
        .sort({ approvedAt: -1 })
        .limit(parseInt(limit))
        .toArray();

      if (type === 'recharges') {
        transactions = recharges.map(r => ({
          ...r,
          type: 'recharge'
        }));
      } else {
        transactions = [...transactions, ...recharges.map(r => ({
          ...r,
          type: 'recharge'
        }))];
      }
    }

    // Sort by approval date
    transactions.sort((a, b) =>
      new Date(b.approvedAt || b.requestedAt) - new Date(a.approvedAt || a.requestedAt)
    );

    res.json({
      success: true,
      count: transactions.length,
      data: transactions.slice(0, parseInt(limit))
    });
  } catch (error) {
    console.error('Get recent transactions error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// WITHDRAWAL ROUTES
// ============================================

// POST - User submits withdrawal request
app.post('/api/withdrawal/request', async (req, res) => {
  try {
    const { userId, email, amount, withdrawalMethod, accountDetails } = req.body;

    // Validation
    if (!userId || !email || !amount) {
      return res.status(400).json({
        success: false,
        message: 'User ID, email, and amount are required'
      });
    }

    // Validate amount
    const withdrawalAmount = parseFloat(amount);
    if (isNaN(withdrawalAmount) || withdrawalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid amount. Must be greater than 0'
      });
    }

    // Check if user exists and has sufficient balance
    const user = await db.collection('users').findOne({
      _id: new ObjectId(userId)
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.balance < withdrawalAmount) {
      return res.status(400).json({
        success: false,
        message: `Insufficient balance. Available: $${user.balance.toFixed(2)}`
      });
    }

    // Create withdrawal request
    const withdrawalRequest = {
      userId: new ObjectId(userId),
      userEmail: email,
      userName: user.name || email.split('@')[0],
      amount: withdrawalAmount,
      withdrawalMethod: withdrawalMethod || 'Bank Transfer',
      accountDetails: accountDetails || {},
      status: 'pending',
      requestedAt: new Date(),
      approvedAt: null,
      approvedBy: null,
      rejectedAt: null,
      rejectedBy: null,
      rejectionReason: null,
    };

    const result = await db.collection('withdrawals').insertOne(withdrawalRequest);

    // Emit real-time notification to chat-server
    try {
      fetch('http://localhost:3001/api/notifications/emit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'new_notification',
          data: {
            id: result.insertedId.toString(),
            text: `New withdrawal request of $${withdrawalAmount} from ${user.name || email.split('@')[0]}`,
            time: 'Just now',
            unread: true,
            type: 'withdrawal',
            amount: withdrawalAmount,
            userEmail: email,
            createdAt: new Date()
          }
        })
      }).catch(err => console.error('Notification emit error:', err.message));
    } catch (e) {
      console.error('Notification emit exception:', e.message);
    }

    res.status(201).json({
      success: true,
      message: 'Withdrawal request submitted successfully',
      data: {
        requestId: result.insertedId,
        amount: withdrawalAmount,
        status: 'pending'
      }
    });
  } catch (error) {
    console.error('Withdrawal request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit withdrawal request',
      error: error.message
    });
  }
});

// GET - User's withdrawal history
app.get('/api/withdrawal/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const withdrawals = await db.collection('withdrawals')
      .find({ userId: new ObjectId(userId) })
      .sort({ requestedAt: -1 })
      .toArray();

    res.json({
      success: true,
      count: withdrawals.length,
      data: withdrawals
    });
  } catch (error) {
    console.error('Get withdrawal history error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - All withdrawal requests (Admin)
app.get('/api/admin/withdrawals', async (req, res) => {
  try {
    const { status } = req.query;

    const filter = status ? { status } : {};

    const withdrawals = await db.collection('withdrawals')
      .find(filter)
      .sort({ requestedAt: -1 })
      .toArray();

    res.json({
      success: true,
      count: withdrawals.length,
      data: withdrawals
    });
  } catch (error) {
    console.error('Get withdrawals error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT - Approve withdrawal request (Admin)
app.put('/api/admin/withdrawals/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { adminId, adminEmail } = req.body;

    // Get withdrawal request
    const withdrawal = await db.collection('withdrawals').findOne({
      _id: new ObjectId(id)
    });

    if (!withdrawal) {
      return res.status(404).json({
        success: false,
        message: 'Withdrawal request not found'
      });
    }

    if (withdrawal.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot approve. Request is already ${withdrawal.status}`
      });
    }

    // Check user balance again
    const user = await db.collection('users').findOne({
      _id: withdrawal.userId
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.balance < withdrawal.amount) {
      return res.status(400).json({
        success: false,
        message: `Insufficient balance. User has: $${user.balance.toFixed(2)}`
      });
    }

    // Start transaction-like operations
    // 1. Update withdrawal status
    await db.collection('withdrawals').updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: 'approved',
          approvedAt: new Date(),
          approvedBy: adminEmail || adminId
        }
      }
    );

    // 2. Deduct amount from user's balance
    const updateResult = await db.collection('users').updateOne(
      { _id: withdrawal.userId },
      {
        $inc: { balance: -withdrawal.amount }, // Negative to deduct
        $set: { updatedAt: new Date() }
      }
    );

    if (updateResult.matchedCount === 0) {
      // Rollback withdrawal status if user update failed
      await db.collection('withdrawals').updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            status: 'pending',
            approvedAt: null,
            approvedBy: null
          }
        }
      );

      return res.status(404).json({
        success: false,
        message: 'User not found. Withdrawal approval rolled back.'
      });
    }

    // Get updated user balance
    const updatedUser = await db.collection('users').findOne({
      _id: withdrawal.userId
    });

    res.json({
      success: true,
      message: 'Withdrawal approved successfully',
      data: {
        withdrawalId: id,
        amount: withdrawal.amount,
        newBalance: updatedUser.balance,
        approvedAt: new Date()
      }
    });
  } catch (error) {
    console.error('Approve withdrawal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve withdrawal',
      error: error.message
    });
  }
});

// PUT - Reject withdrawal request (Admin)
app.put('/api/admin/withdrawals/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { adminId, adminEmail, reason } = req.body;

    // Get withdrawal request
    const withdrawal = await db.collection('withdrawals').findOne({
      _id: new ObjectId(id)
    });

    if (!withdrawal) {
      return res.status(404).json({
        success: false,
        message: 'Withdrawal request not found'
      });
    }

    if (withdrawal.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject. Request is already ${withdrawal.status}`
      });
    }

    // Update withdrawal status
    await db.collection('withdrawals').updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: 'rejected',
          rejectedAt: new Date(),
          rejectedBy: adminEmail || adminId,
          rejectionReason: reason || 'No reason provided'
        }
      }
    );

    res.json({
      success: true,
      message: 'Withdrawal request rejected',
      data: {
        withdrawalId: id,
        status: 'rejected',
        reason: reason || 'No reason provided'
      }
    });
  } catch (error) {
    console.error('Reject withdrawal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject withdrawal',
      error: error.message
    });
  }
});

// GET - Withdrawal statistics (Admin)
app.get('/api/admin/withdrawals/stats/summary', async (req, res) => {
  try {
    const totalPending = await db.collection('withdrawals').countDocuments({ status: 'pending' });
    const totalApproved = await db.collection('withdrawals').countDocuments({ status: 'approved' });
    const totalRejected = await db.collection('withdrawals').countDocuments({ status: 'rejected' });

    // Get total amount by status
    const pendingAmount = await db.collection('withdrawals').aggregate([
      { $match: { status: 'pending' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]).toArray();

    const approvedAmount = await db.collection('withdrawals').aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]).toArray();

    res.json({
      success: true,
      data: {
        pending: {
          count: totalPending,
          amount: pendingAmount.length > 0 ? pendingAmount[0].total : 0
        },
        approved: {
          count: totalApproved,
          amount: approvedAmount.length > 0 ? approvedAmount[0].total : 0
        },
        rejected: {
          count: totalRejected
        }
      }
    });
  } catch (error) {
    console.error('Get withdrawal stats error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// REPORTS & ANALYTICS ROUTES
// ============================================

// GET - Comprehensive reports (Admin)
app.get('/api/admin/reports/overview', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Date filter
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // User statistics
    const totalUsers = await db.collection('users').countDocuments();
    const activeUsers = await db.collection('users').countDocuments({ status: 'active' });
    const vipUsers = await db.collection('users').countDocuments({
      vipTier: { $ne: 'Regular' }
    });

    // New users in date range
    const newUsers = startDate && endDate
      ? await db.collection('users').countDocuments(dateFilter)
      : 0;

    // Recharge statistics
    const totalRecharges = await db.collection('recharges').countDocuments();
    const pendingRecharges = await db.collection('recharges').countDocuments({ status: 'pending' });
    const approvedRecharges = await db.collection('recharges').countDocuments({ status: 'approved' });
    const rejectedRecharges = await db.collection('recharges').countDocuments({ status: 'rejected' });

    const rechargeAmounts = await db.collection('recharges').aggregate([
      {
        $group: {
          _id: '$status',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    // Withdrawal statistics
    const totalWithdrawals = await db.collection('withdrawals').countDocuments();
    const pendingWithdrawals = await db.collection('withdrawals').countDocuments({ status: 'pending' });
    const approvedWithdrawals = await db.collection('withdrawals').countDocuments({ status: 'approved' });
    const rejectedWithdrawals = await db.collection('withdrawals').countDocuments({ status: 'rejected' });

    const withdrawalAmounts = await db.collection('withdrawals').aggregate([
      {
        $group: {
          _id: '$status',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    // Total balance in system
    const totalBalanceResult = await db.collection('users').aggregate([
      { $group: { _id: null, total: { $sum: '$balance' } } }
    ]).toArray();
    const totalBalance = totalBalanceResult.length > 0 ? totalBalanceResult[0].total : 0;

    // Calculate revenue (approved recharges)
    const approvedRechargeAmount = rechargeAmounts.find(r => r._id === 'approved')?.total || 0;
    const approvedWithdrawalAmount = withdrawalAmounts.find(w => w._id === 'approved')?.total || 0;
    const netRevenue = approvedRechargeAmount - approvedWithdrawalAmount;

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          vip: vipUsers,
          new: newUsers
        },
        recharges: {
          total: totalRecharges,
          pending: pendingRecharges,
          approved: approvedRecharges,
          rejected: rejectedRecharges,
          amounts: rechargeAmounts
        },
        withdrawals: {
          total: totalWithdrawals,
          pending: pendingWithdrawals,
          approved: approvedWithdrawals,
          rejected: rejectedWithdrawals,
          amounts: withdrawalAmounts
        },
        financial: {
          totalBalance,
          totalRechargeAmount: approvedRechargeAmount,
          totalWithdrawalAmount: approvedWithdrawalAmount,
          netRevenue
        }
      }
    });
  } catch (error) {
    console.error('Get reports overview error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - Daily transaction trends (Admin)
app.get('/api/admin/reports/trends', async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const daysCount = parseInt(days);

    // Get date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysCount);

    // Aggregate recharges by day
    const rechargeTrends = await db.collection('recharges').aggregate([
      {
        $match: {
          requestedAt: { $gte: startDate, $lte: endDate },
          status: 'approved'
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$requestedAt' } },
          count: { $sum: 1 },
          amount: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]).toArray();

    // Aggregate withdrawals by day
    const withdrawalTrends = await db.collection('withdrawals').aggregate([
      {
        $match: {
          requestedAt: { $gte: startDate, $lte: endDate },
          status: 'approved'
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$requestedAt' } },
          count: { $sum: 1 },
          amount: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]).toArray();

    // Aggregate new users by day
    const userTrends = await db.collection('users').aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]).toArray();

    res.json({
      success: true,
      data: {
        recharges: rechargeTrends,
        withdrawals: withdrawalTrends,
        users: userTrends
      }
    });
  } catch (error) {
    console.error('Get trends error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - Top users by activity (Admin)
app.get('/api/admin/reports/top-users', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    // Get users with most recharges
    const topRechargers = await db.collection('recharges').aggregate([
      { $match: { status: 'approved' } },
      {
        $group: {
          _id: '$userId',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { totalAmount: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' }
    ]).toArray();

    // Get users with highest balance
    const topBalances = await db.collection('users')
      .find({})
      .sort({ balance: -1 })
      .limit(parseInt(limit))
      .toArray();

    res.json({
      success: true,
      data: {
        topRechargers,
        topBalances
      }
    });
  } catch (error) {
    console.error('Get top users error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - VIP tier distribution (Admin)
app.get('/api/admin/reports/vip-distribution', async (req, res) => {
  try {
    const vipDistribution = await db.collection('users').aggregate([
      {
        $group: {
          _id: '$vipTier',
          count: { $sum: 1 },
          totalBalance: { $sum: '$balance' }
        }
      },
      { $sort: { count: -1 } }
    ]).toArray();

    res.json({
      success: true,
      data: vipDistribution
    });
  } catch (error) {
    console.error('Get VIP distribution error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - Payment method distribution (Admin)
app.get('/api/admin/reports/payment-methods', async (req, res) => {
  try {
    // Recharge payment methods
    const rechargePaymentMethods = await db.collection('recharges').aggregate([
      { $match: { status: 'approved' } },
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      },
      { $sort: { count: -1 } }
    ]).toArray();

    // Withdrawal methods
    const withdrawalMethods = await db.collection('withdrawals').aggregate([
      { $match: { status: 'approved' } },
      {
        $group: {
          _id: '$withdrawalMethod',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      },
      { $sort: { count: -1 } }
    ]).toArray();

    res.json({
      success: true,
      data: {
        recharges: rechargePaymentMethods,
        withdrawals: withdrawalMethods
      }
    });
  } catch (error) {
    console.error('Get payment methods error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// YOUR API ROUTES HERE
// ============================================

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'GrabTask API Server',
    version: '1.0.0',
    status: 'Ready',
    database: DB_NAME,
    endpoints: {
      health: 'GET /health',
      test: 'GET /api/test',
      users: {
        getAll: 'GET /api/users',
        getOne: 'GET /api/users/:id',
        create: 'POST /api/users',
        update: 'PUT /api/users/:id',
        delete: 'DELETE /api/users/:id'
      },
      stats: 'GET /api/stats'
    }
  });
});


// GET all users
app.get('/api/users', async (req, res) => {
  try {
    const users = await db.collection('users').find({}).limit(10).toArray();

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET single user by ID
app.get('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const user = await db.collection('users').findOne({
      _id: new ObjectId(id)
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST create new user
app.post('/api/users', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required'
      });
    }

    // Check if user exists
    const existingUser = await db.collection('users').findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create user
    const newUser = {
      name,
      email,
      password, // In production, hash this!
      phone: phone || '',
      balance: 0,
      vipTier: 'Regular',
      kycStatus: 'pending',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('users').insertOne(newUser);

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        id: result.insertedId,
        name: newUser.name,
        email: newUser.email
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT update user
app.put('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, vipTier } = req.body;

    const updateData = {
      updatedAt: new Date()
    };

    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (vipTier) updateData.vipTier = vipTier;

    const result = await db.collection('users').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE user
app.delete('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.collection('users').deleteOne({
      _id: new ObjectId(id)
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET statistics
app.get('/api/stats', async (req, res) => {
  try {
    const totalUsers = await db.collection('users').countDocuments();
    const activeUsers = await db.collection('users').countDocuments({ status: 'active' });
    const vipUsers = await db.collection('users').countDocuments({
      vipTier: { $ne: 'Regular' }
    });

    // Get total balance
    const balanceResult = await db.collection('users').aggregate([
      { $group: { _id: null, total: { $sum: '$balance' } } }
    ]).toArray();
    const totalBalance = balanceResult.length > 0 ? balanceResult[0].total : 0;

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        vipUsers,
        totalBalance: `$${totalBalance.toFixed(2)}`
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// ADMIN DASHBOARD ROUTES
// ============================================
// Load admin dashboard routes
const adminDashboardRoutes = require('./adminDashboardRoutes');
const taskRoutes = require('./taskRoutes');
const productRoutes = require('./productRoutes');

// ============================================
// START SERVER
// ============================================

async function startServer() {
  try {
    await connectDB();

    adminDashboardRoutes(app, db);
    taskRoutes(app, db);
    productRoutes(app, db);

    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server failed to start:", error);
  }
}

startServer();
// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  if (client) {
    await client.close();
    console.log('✅ MongoDB connection closed');
  }
  process.exit(0);
});

// Export for use in other files
module.exports = { getDB, ObjectId };
