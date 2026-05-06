const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// POST /api/auth/chat-login - Get chat token
router.post('/chat-login', async (req, res) => {
  try {
    const { email, name, role } = req.body;

    if (!email || !name) {
      return res.status(400).json({
        success: false,
        message: 'Email and name are required',
      });
    }

    // Find or create user
    let user = await User.findOne({ email });

    if (!user) {
      // Create new chat user
      user = await User.create({
        email,
        name,
        role: role || 'user',
        status: 'online',
      });
      console.log(`✅ New chat user created: ${email}`);
    } else {
      // Update existing user
      user.name = name;
      user.role = role || user.role;
      user.status = 'online';
      user.lastSeen = new Date();
      await user.save();
      console.log(`✅ Chat user updated: ${email}`);
    }

    // Generate token
    const token = generateToken(user);

    res.json({
      success: true,
      message: 'Chat authentication successful',
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          avatar: user.avatar,
          status: user.status,
        },
      },
    });
  } catch (error) {
    console.error('Chat login error:', error);
    res.status(500).json({
      success: false,
      message: 'Chat authentication failed',
      error: error.message,
    });
  }
});

// GET /api/auth/verify - Verify token
router.get('/verify', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }
});

module.exports = router;
