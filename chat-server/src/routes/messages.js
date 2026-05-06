const express = require('express');
const Message = require('../models/Message');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// GET /api/messages - Get user's messages
router.get('/', async (req, res) => {
  try {
    const { limit = 50, skip = 0, isSupport } = req.query;
    const userId = req.user.id;

    let query = {
      $or: [
        { sender: userId },
        { receiver: userId },
      ],
      deletedBy: { $ne: userId },
    };

    // Filter support messages
    if (isSupport !== undefined) {
      query.isSupport = isSupport === 'true';
    }

    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate('sender', 'name email avatar role')
      .populate('receiver', 'name email avatar role');

    const total = await Message.countDocuments(query);

    res.json({
      success: true,
      data: messages.reverse(), // Reverse to show oldest first
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        hasMore: total > parseInt(skip) + parseInt(limit),
      },
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch messages',
      error: error.message,
    });
  }
});

// GET /api/messages/support - Get support messages
router.get('/support', async (req, res) => {
  try {
    const { limit = 50, skip = 0 } = req.query;
    const userId = req.user.id;
    const userRole = req.user.role;

    let query;

    // If user is admin/support, they can see all support messages
    if (userRole === 'admin' || userRole === 'support') {
      query = {
        isSupport: true,
        deletedBy: { $ne: userId },
      };
    } else {
      // Regular users can only see their own messages
      query = {
        isSupport: true,
        $or: [
          { sender: userId },
          { receiver: userId },
        ],
        deletedBy: { $ne: userId },
      };
    }

    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate('sender', 'name email avatar role')
      .populate('receiver', 'name email avatar role');

    const total = await Message.countDocuments(query);

    res.json({
      success: true,
      data: messages.reverse(),
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        hasMore: total > parseInt(skip) + parseInt(limit),
      },
    });
  } catch (error) {
    console.error('Get support messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch support messages',
      error: error.message,
    });
  }
});

// PUT /api/messages/:id/read - Mark message as read
router.put('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const message = await Message.findOne({
      _id: id,
      receiver: userId,
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    message.status = 'read';
    message.readAt = new Date();
    await message.save();

    res.json({
      success: true,
      message: 'Message marked as read',
      data: message,
    });
  } catch (error) {
    console.error('Mark message as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark message as read',
      error: error.message,
    });
  }
});

// DELETE /api/messages/:id - Delete message
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const message = await Message.findById(id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    // Add user to deletedBy array
    if (!message.deletedBy.includes(userId)) {
      message.deletedBy.push(userId);
      await message.save();
    }

    res.json({
      success: true,
      message: 'Message deleted successfully',
    });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete message',
      error: error.message,
    });
  }
});

// GET /api/messages/unread/count - Get unread message count
router.get('/unread/count', async (req, res) => {
  try {
    const userId = req.user.id;

    const count = await Message.countDocuments({
      receiver: userId,
      status: { $ne: 'read' },
      deletedBy: { $ne: userId },
    });

    res.json({
      success: true,
      data: { count },
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get unread count',
      error: error.message,
    });
  }
});

module.exports = router;
