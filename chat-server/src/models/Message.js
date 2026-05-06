const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatUser',
    required: true,
  },
  senderEmail: {
    type: String,
    required: true,
  },
  senderName: {
    type: String,
    required: true,
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatUser',
    default: null, // null means message to support/admin
  },
  receiverEmail: {
    type: String,
    default: null,
  },
  content: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['text', 'image', 'file', 'system'],
    default: 'text',
  },
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read'],
    default: 'sent',
  },
  isSupport: {
    type: Boolean,
    default: false, // true if message is to/from support
  },
  attachments: [{
    url: String,
    type: String,
    name: String,
    size: Number,
  }],
  readAt: {
    type: Date,
    default: null,
  },
  deletedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatUser',
  }],
}, {
  timestamps: true,
});

// Indexes for faster queries
messageSchema.index({ sender: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, createdAt: -1 });
messageSchema.index({ isSupport: 1, createdAt: -1 });
messageSchema.index({ status: 1 });

module.exports = mongoose.model('Message', messageSchema);
