const Message = require('../models/Message');
const User = require('../models/User');

// Store active users and admin status
const activeUsers = new Map(); // userId -> socketId
const activeAdmins = new Map(); // adminId -> socketId
const userRooms = new Map(); // userId -> roomId

const chatHandler = (io) => {
  io.on('connection', (socket) => {
    const user = socket.user;
    console.log(`✅ User connected: ${user.email} (${socket.id})`);

    // Determine if user is admin/support
    const isAdmin = user.role === 'admin' || user.role === 'support';

    // Store user's socket ID
    if (isAdmin) {
      activeAdmins.set(user.id, socket.id);
      console.log(`👨‍💼 Admin/Support online: ${user.email}`);
      
      // Broadcast admin online status to all users
      io.emit('admin_status', {
        online: true,
        adminId: user.id,
        adminName: user.name,
      });
    } else {
      activeUsers.set(user.id, socket.id);
    }

    // Update user status in database
    updateUserStatus(user.id, 'online', socket.id);

    // Join user's personal room (room name: user_<userId>)
    const roomId = `user_${user.id}`;
    socket.join(roomId);
    userRooms.set(user.id, roomId);
    console.log(`📍 User joined room: ${roomId}`);
    
    // If admin, join admin room
    if (isAdmin) {
      socket.join('admin_room');
      console.log(`👨‍💼 Admin joined admin_room`);
    }

    // Emit online users and admin status
    emitOnlineStatus(io);

    // Handle join_room (for admin to join user's room)
    socket.on('join_room', async (data) => {
      try {
        const { userId } = data;
        
        if (!isAdmin) {
          socket.emit('error', { message: 'Only admins can join user rooms' });
          return;
        }

        const targetRoomId = `user_${userId}`;
        socket.join(targetRoomId);
        
        console.log(`👨‍💼 Admin ${user.email} joined room: ${targetRoomId}`);
        
        // Notify user that admin joined
        io.to(targetRoomId).emit('admin_joined', {
          adminId: user.id,
          adminName: user.name,
          timestamp: new Date(),
        });

        socket.emit('room_joined', {
          success: true,
          roomId: targetRoomId,
          userId,
        });
      } catch (error) {
        console.error('Join room error:', error);
        socket.emit('error', { message: 'Failed to join room' });
      }
    });

    // Handle send_message
    socket.on('send_message', async (data) => {
      try {
        const { content, receiverId, type = 'text', imageUrl, fileName } = data;

        // Determine receiver and room
        let targetReceiverId = receiverId;
        let targetRoomId;
        let isToSupport = false;

        if (isAdmin) {
          // Admin sending to user
          targetReceiverId = receiverId;
          targetRoomId = `user_${receiverId}`;
        } else {
          // User sending to support
          targetReceiverId = null;
          targetRoomId = roomId; // User's own room
          isToSupport = true;
        }

        // Create message in database
        const message = await Message.create({
          sender: user.id,
          senderEmail: user.email,
          senderName: user.name,
          receiver: targetReceiverId,
          receiverEmail: targetReceiverId ? (await User.findById(targetReceiverId))?.email : null,
          content,
          type,
          isSupport: isToSupport,
          attachments: imageUrl ? [{
            url: imageUrl,
            type: type === 'image' ? 'image' : 'file',
            name: fileName || 'attachment',
          }] : [],
          status: 'sent',
        });

        // Populate sender info
        await message.populate('sender', 'name email avatar role');
        if (targetReceiverId) {
          await message.populate('receiver', 'name email avatar role');
        }

        // Emit to sender (confirmation)
        socket.emit('message_sent', {
          success: true,
          message,
        });

        // Emit to target room
        if (isAdmin) {
          // Admin sending to user - emit to user's room
          io.to(targetRoomId).emit('new_message', message);
          
          // Update message status to delivered if user is online
          if (activeUsers.has(receiverId)) {
            message.status = 'delivered';
            await message.save();
          }
        } else {
          // User sending to support - emit to admin room
          io.to('admin_room').emit('new_support_message', {
            ...message.toObject(),
            userId: user.id,
            roomId: targetRoomId,
          });
        }

        console.log(`📨 Message sent from ${user.email} to ${targetReceiverId || 'support'}`);
      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('message_error', {
          success: false,
          message: 'Failed to send message',
          error: error.message,
        });
      }
    });

    // Handle typing indicator
    socket.on('typing_start', (data) => {
      const { receiverId } = data;
      
      if (isAdmin && receiverId) {
        // Admin typing to user
        const targetRoomId = `user_${receiverId}`;
        io.to(targetRoomId).emit('user_typing', {
          userId: user.id,
          userName: user.name,
          isAdmin: true,
        });
      } else {
        // User typing to support
        io.to('admin_room').emit('user_typing', {
          userId: user.id,
          userName: user.name,
          isAdmin: false,
        });
      }
    });

    socket.on('typing_stop', (data) => {
      const { receiverId } = data;
      
      if (isAdmin && receiverId) {
        const targetRoomId = `user_${receiverId}`;
        io.to(targetRoomId).emit('user_stopped_typing', {
          userId: user.id,
        });
      } else {
        io.to('admin_room').emit('user_stopped_typing', {
          userId: user.id,
        });
      }
    });

    // Handle mark_read
    socket.on('mark_read', async (data) => {
      try {
        const { messageId } = data;
        
        const message = await Message.findById(messageId);
        if (message && (message.receiver?.toString() === user.id || isAdmin)) {
          message.status = 'read';
          message.readAt = new Date();
          await message.save();

          // Notify sender
          const senderSocketId = activeUsers.get(message.sender.toString()) || 
                                 activeAdmins.get(message.sender.toString());
          if (senderSocketId) {
            io.to(senderSocketId).emit('message_read', {
              messageId,
              readAt: message.readAt,
              readBy: user.id,
            });
          }
        }
      } catch (error) {
        console.error('Mark read error:', error);
      }
    });

    // Handle get_users_with_messages (for admin)
    socket.on('get_users_with_messages', async () => {
      try {
        if (!isAdmin) {
          socket.emit('error', { message: 'Unauthorized' });
          return;
        }

        // Get all users who have sent messages
        const usersWithMessages = await Message.aggregate([
          { $match: { isSupport: true } },
          {
            $group: {
              _id: '$sender',
              lastMessage: { $last: '$content' },
              lastMessageTime: { $last: '$createdAt' },
              unreadCount: {
                $sum: {
                  $cond: [{ $ne: ['$status', 'read'] }, 1, 0]
                }
              }
            }
          },
          { $sort: { lastMessageTime: -1 } }
        ]);

        // Populate user details
        const userIds = usersWithMessages.map(u => u._id);
        const users = await User.find({ _id: { $in: userIds } })
          .select('name email avatar status lastSeen');

        const usersData = usersWithMessages.map(msg => {
          const userInfo = users.find(u => u._id.toString() === msg._id.toString());
          return {
            userId: msg._id,
            userName: userInfo?.name,
            userEmail: userInfo?.email,
            userAvatar: userInfo?.avatar,
            userStatus: userInfo?.status,
            lastMessage: msg.lastMessage,
            lastMessageTime: msg.lastMessageTime,
            unreadCount: msg.unreadCount,
            isOnline: activeUsers.has(msg._id.toString()),
          };
        });

        socket.emit('users_with_messages', {
          success: true,
          users: usersData,
        });
      } catch (error) {
        console.error('Get users with messages error:', error);
        socket.emit('error', { message: 'Failed to fetch users' });
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${user.email}`);
      
      if (isAdmin) {
        activeAdmins.delete(user.id);
        
        // Check if any admin is still online
        const anyAdminOnline = activeAdmins.size > 0;
        
        // Broadcast admin offline status
        io.emit('admin_status', {
          online: anyAdminOnline,
          adminId: user.id,
          adminName: user.name,
        });
        
        console.log(`👨‍💼 Admin offline. Admins online: ${activeAdmins.size}`);
      } else {
        activeUsers.delete(user.id);
      }
      
      userRooms.delete(user.id);
      updateUserStatus(user.id, 'offline', null);
      emitOnlineStatus(io);
    });
  });
};

// Helper function to update user status
async function updateUserStatus(userId, status, socketId) {
  try {
    await User.findByIdAndUpdate(userId, {
      status,
      socketId,
      lastSeen: new Date(),
    });
  } catch (error) {
    console.error('Update user status error:', error);
  }
}

// Helper function to emit online status
async function emitOnlineStatus(io) {
  try {
    const onlineUsers = await User.find({
      status: 'online',
    }).select('_id name email role avatar status');

    const adminOnline = activeAdmins.size > 0;

    io.emit('online_status', {
      users: onlineUsers,
      userCount: activeUsers.size,
      adminOnline,
      adminCount: activeAdmins.size,
    });
  } catch (error) {
    console.error('Emit online status error:', error);
  }
}

module.exports = chatHandler;
