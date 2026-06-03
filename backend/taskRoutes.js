// ============================================
// TASK ROUTES - Complete Task Management System
// ============================================

const { ObjectId } = require('mongodb');

module.exports = function (app, db) {
  const productsCol = db.collection('products');
  const userTasksCol = db.collection('userTasks');
  const taskConfigCol = db.collection('taskConfig');
  const usersCol = db.collection('users');
  const ordersCol = db.collection('orders');

  // Create indexes
  userTasksCol.createIndex({ userId: 1, date: 1, platform: 1 }).catch(() => {});
  userTasksCol.createIndex({ userId: 1, date: 1 }).catch(() => {});

  // ============================================
  // TASK CONFIGURATION (ADMIN)
  // ============================================

  // GET task configuration
  app.get('/api/admin/task-config', async (req, res) => {
    try {
      let config = await taskConfigCol.findOne({ type: 'global' });

      // If no config exists, create default
      if (!config) {
        config = {
          type: 'global',
          vipRates: {
            'VIP 1': 4.0,
            'VIP 2': 4.5,
            'VIP 3': 5.0,
            'VIP 4': 5.5,
            'VIP 5': 6.0,
            'VIP 6': 6.5,
            'VIP 7': 7.0,
            'VIP 8': 7.5
          },
          createdAt: new Date(),
          updatedAt: new Date()
        };

        await taskConfigCol.insertOne(config);
      }

      res.json({
        success: true,
        data: config
      });
    } catch (error) {
      console.error('Get task config error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  // PUT update task configuration
  app.put('/api/admin/task-config', async (req, res) => {
    try {
      const { 
        vipRates, day1Tasks, day2Tasks, day3Tasks, 
        minBalance, maxDailyTasks, minWithdraw, rewardDelay 
      } = req.body;

      const updateData = {
        updatedAt: new Date()
      };

      if (vipRates) updateData.vipRates = vipRates;
      if (day1Tasks !== undefined) updateData.day1Tasks = day1Tasks;
      if (day2Tasks !== undefined) updateData.day2Tasks = day2Tasks;
      if (day3Tasks !== undefined) updateData.day3Tasks = day3Tasks;
      if (minBalance !== undefined) updateData.minBalance = minBalance;
      if (maxDailyTasks !== undefined) updateData.maxDailyTasks = maxDailyTasks;
      if (minWithdraw !== undefined) updateData.minWithdraw = minWithdraw;
      if (rewardDelay !== undefined) updateData.rewardDelay = rewardDelay;

      await taskConfigCol.updateOne(
        { type: 'global' },
        { $set: updateData },
        { upsert: true }
      );

      res.json({
        success: true,
        message: 'Task configuration updated successfully'
      });
    } catch (error) {
      console.error('Update task config error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  // ============================================
  // TASK GENERATION & MANAGEMENT (USER)
  // ============================================

  // GET user's daily tasks
  app.get('/api/tasks/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const { vipLevel } = req.query;

      const user = await usersCol.findOne(
        { _id: new ObjectId(userId) },
        { projection: { balance: 1, vipTier: 1 } }
      );

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const targetVipTier = vipLevel || user.vipTier || 'VIP 1';

      // Get products for this VIP tier
      let products = await productsCol
        .find({ vipTier: targetVipTier })
        .sort({ createdAt: 1 })
        .toArray();

      // Fallback to all products if none found for VIP tier
      if (products.length === 0) {
        products = await productsCol
          .find({})
          .sort({ createdAt: 1 })
          .toArray();
      }

      // Get task config
      const taskConfig = await taskConfigCol.findOne({ type: 'global' });

      // Get today's date
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Get or create user tasks for today and specific VIP tier
      let userTasks = await userTasksCol.findOne({
        userId: new ObjectId(userId),
        date: today,
        vipTier: targetVipTier
      });

      if (!userTasks) {
        // Create new task session
        const tasks = products.map((product, index) => ({
          id: product._id.toString(),
          taskNumber: index + 1,
          type: 'single',
          status: index === 0 ? 'available' : 'locked',
          orderAmount: product.orderAmount,
          commission: product.commission,
          products: [{
            id: product._id.toString(),
            name: product.name,
            image: product.image || '',
            unitPrice: product.orderAmount,
            quantity: 1
          }],
          rechargeRequired: false,
          rechargeShortfall: 0
        }));

        userTasks = {
          userId: new ObjectId(userId),
          date: today,
          vipTier: targetVipTier,
          tasks: tasks,
          currentTaskIndex: 0,
          completedCount: 0,
          totalCommissionEarned: 0,
          status: 'in_progress',
          createdAt: new Date(),
          updatedAt: new Date()
        };

        await userTasksCol.insertOne(userTasks);
      } else {
        // Synchronize tasks: handle new products and deleted products
        let tasksModified = false;
        
        // 1. Remove deleted products (keep completed/grabbed)
        const currentProductIds = products.map(p => p._id.toString());
        const originalLength = userTasks.tasks.length;
        userTasks.tasks = userTasks.tasks.filter(t => 
          currentProductIds.includes(t.id) || t.status === 'completed' || t.status === 'grabbed'
        );

        if (userTasks.tasks.length !== originalLength) {
          tasksModified = true;
          // Re-calculate currentTaskIndex and statuses
          const firstIncompleteIdx = userTasks.tasks.findIndex(t => t.status !== 'completed');
          userTasks.currentTaskIndex = firstIncompleteIdx !== -1 ? firstIncompleteIdx : userTasks.tasks.length;
          
          userTasks.tasks.forEach((t, idx) => {
            if (t.status === 'locked' || t.status === 'available') {
              t.status = (idx === userTasks.currentTaskIndex) ? 'available' : 'locked';
            }
            t.taskNumber = idx + 1;
          });
          
          if (userTasks.currentTaskIndex >= userTasks.tasks.length && userTasks.tasks.length > 0) {
            userTasks.status = 'completed';
          } else {
            userTasks.status = 'in_progress';
          }
        }

        // 2. Add new products
        const existingTaskIds = userTasks.tasks.map(t => t.id);
        const newProducts = products.filter(p => !existingTaskIds.includes(p._id.toString()));

        if (newProducts.length > 0) {
          tasksModified = true;
          const newTasks = newProducts.map((product, index) => ({
            id: product._id.toString(),
            taskNumber: userTasks.tasks.length + index + 1,
            type: 'single',
            status: (userTasks.tasks.length + index === userTasks.currentTaskIndex) ? 'available' : 'locked',
            orderAmount: product.orderAmount,
            commission: product.commission,
            products: [{
              id: product._id.toString(),
              name: product.name,
              image: product.image || '',
              unitPrice: product.orderAmount,
              quantity: 1
            }],
            rechargeRequired: false,
            rechargeShortfall: 0
          }));

          userTasks.tasks = [...userTasks.tasks, ...newTasks];
          
          // If it was completed, make it in progress and unlock the first new task
          if (userTasks.status === 'completed') {
            userTasks.status = 'in_progress';
            if (userTasks.tasks[userTasks.currentTaskIndex]) {
              userTasks.tasks[userTasks.currentTaskIndex].status = 'available';
            }
          }
        }

        if (tasksModified) {
          await userTasksCol.updateOne(
            { _id: userTasks._id },
            { 
              $set: { 
                tasks: userTasks.tasks,
                status: userTasks.status,
                currentTaskIndex: userTasks.currentTaskIndex,
                updatedAt: new Date()
              } 
            }
          );
        }
      }

      // Calculate balance info
      const lockedInOrders = userTasks.tasks
        .filter(t => t.status === 'grabbed')
        .reduce((sum, t) => sum + Number(t.orderAmount || 0), 0);

      const currentTask = userTasks.tasks[userTasks.currentTaskIndex] || null;

      res.json({
        success: true,
        data: {
          tasks: userTasks.tasks,
          currentTaskIndex: userTasks.currentTaskIndex,
          completedCount: userTasks.completedCount,
          totalCommissionEarned: userTasks.totalCommissionEarned,
          status: userTasks.status,
          vipTier: targetVipTier,
          commissionRate: taskConfig?.vipRates?.[targetVipTier] || 4,
          balance: user.balance,
          lockedInOrders: lockedInOrders,
          availableBalance: Math.max(0, user.balance - lockedInOrders),
          currentTask: currentTask
        }
      });
    } catch (error) {
      console.error('Get tasks error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to load tasks',
        error: error.message
      });
    }
  });

  // POST grab task
  app.post('/api/tasks/:userId/grab/:taskId', async (req, res) => {
    try {
      const { userId, taskId } = req.params;

      const user = await usersCol.findOne({ _id: new ObjectId(userId) });
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const userTasks = await userTasksCol.findOne({
        userId: new ObjectId(userId),
        date: today
      });

      if (!userTasks) {
        return res.status(404).json({
          success: false,
          message: 'Tasks not found. Please refresh the page.'
        });
      }

      const taskIndex = userTasks.tasks.findIndex(
        t => t.id.toString() === taskId.toString()
      );

      if (taskIndex === -1) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      if (taskIndex !== userTasks.currentTaskIndex) {
        return res.status(400).json({
          success: false,
          message: 'Complete tasks in order'
        });
      }

      const task = userTasks.tasks[taskIndex];

      if (task.status !== 'available') {
        return res.status(400).json({
          success: false,
          message: 'Task is not available to grab'
        });
      }

      const lockedInOrders = userTasks.tasks
        .filter(t => t.status === 'grabbed')
        .reduce((sum, t) => sum + Number(t.orderAmount || 0), 0);

      const availableBalance = user.balance - lockedInOrders;

      if (availableBalance < task.orderAmount) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient balance. Please recharge.',
          rechargeRequired: true,
          shortfall: task.orderAmount - availableBalance
        });
      }

      await userTasksCol.updateOne(
        { _id: userTasks._id, 'tasks.id': taskId },
        {
          $set: {
            'tasks.$.status': 'grabbed',
            'tasks.$.grabbedAt': new Date(),
            updatedAt: new Date()
          }
        }
      );

      res.json({
        success: true,
        message: 'Order grabbed successfully'
      });
    } catch (error) {
      console.error('Grab task error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  // POST submit task
  app.post('/api/tasks/:userId/submit/:taskId', async (req, res) => {
    try {
      const { userId, taskId } = req.params;

      const user = await usersCol.findOne({ _id: new ObjectId(userId) });
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const userTasks = await userTasksCol.findOne({
        userId: new ObjectId(userId),
        date: today
      });

      if (!userTasks) {
        return res.status(404).json({
          success: false,
          message: 'Tasks not found'
        });
      }

      const taskIndex = userTasks.tasks.findIndex(
        t => t.id.toString() === taskId.toString()
      );

      if (taskIndex === -1) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      const task = userTasks.tasks[taskIndex];

      if (task.status !== 'grabbed') {
        return res.status(400).json({
          success: false,
          message: 'Grab the order first, then submit'
        });
      }

      if (user.balance < task.orderAmount) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient balance to complete this order'
        });
      }

      const newBalance = user.balance - task.orderAmount + task.commission;
      const completedCount = userTasks.completedCount + 1;
      const totalCommissionEarned = userTasks.totalCommissionEarned + task.commission;
      const isLastTask = completedCount === userTasks.tasks.length;
      const nextIndex = isLastTask ? taskIndex : taskIndex + 1;

      // Update user balance
      await usersCol.updateOne(
        { _id: new ObjectId(userId) },
        { $set: { balance: newBalance, updatedAt: new Date() } }
      );

      // Update task status
      task.status = 'completed';
      task.completedAt = new Date();
      userTasks.completedCount = completedCount;
      userTasks.totalCommissionEarned = totalCommissionEarned;
      userTasks.status = isLastTask ? 'completed' : 'in_progress';
      userTasks.currentTaskIndex = nextIndex;

      if (!isLastTask && userTasks.tasks[nextIndex]) {
        userTasks.tasks[nextIndex].status = 'available';
      }

      await userTasksCol.updateOne(
        { _id: userTasks._id },
        {
          $set: {
            tasks: userTasks.tasks,
            currentTaskIndex: nextIndex,
            completedCount: completedCount,
            totalCommissionEarned: totalCommissionEarned,
            status: userTasks.status,
            updatedAt: new Date()
          }
        }
      );

      // Create order record
      await ordersCol.insertOne({
        userId: new ObjectId(userId),
        taskId: task.id,
        taskNumber: task.taskNumber,
        orderAmount: task.orderAmount,
        commission: task.commission,
        balanceBefore: user.balance,
        balanceAfter: newBalance,
        products: task.products,
        type: task.type || 'single',
        status: 'completed',
        completedAt: new Date(),
        createdAt: new Date()
      });

      res.json({
        success: true,
        message: 'Task completed successfully',
        data: {
          balance: newBalance,
          isLastTask: isLastTask
        }
      });
    } catch (error) {
      console.error('Submit task error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  // GET yesterday's statistics
  app.get('/api/tasks/:userId/yesterday-stats', async (req, res) => {
    try {
      const { userId } = req.params;

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      const yesterdayEnd = new Date(yesterday);
      yesterdayEnd.setHours(23, 59, 59, 999);

      // Get yesterday's completed tasks
      const yesterdayTasks = await userTasksCol.findOne({
        userId: new ObjectId(userId),
        date: yesterday,
        status: 'completed'
      });

      const yesterdayBuyCommission = yesterdayTasks?.totalCommissionEarned || 0;

      // Get yesterday's team commission (from referrals)
      const yesterdayTeamCommission = await ordersCol
        .aggregate([
          {
            $match: {
              referrerId: new ObjectId(userId),
              createdAt: {
                $gte: yesterday,
                $lte: yesterdayEnd
              },
              status: 'completed'
            }
          },
          {
            $group: {
              _id: null,
              totalCommission: { $sum: '$referralCommission' }
            }
          }
        ])
        .toArray();

      const yesterdayTeamCommissionTotal = yesterdayTeamCommission[0]?.totalCommission || 0;

      res.json({
        success: true,
        data: {
          yesterdayBuyCommission: parseFloat(yesterdayBuyCommission.toFixed(4)),
          yesterdayTeamCommission: parseFloat(yesterdayTeamCommissionTotal.toFixed(4)),
          date: yesterday.toISOString()
        }
      });
    } catch (error) {
      console.error('Get yesterday stats error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  // GET user's orders (submitted tasks)
  app.get('/api/orders/user/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const { status, limit = 50 } = req.query;

      const query = { userId: new ObjectId(userId) };
      if (status) query.status = status;

      const orders = await ordersCol
        .find(query)
        .sort({ completedAt: -1 })
        .limit(parseInt(limit))
        .toArray();

      res.json({
        success: true,
        count: orders.length,
        data: orders
      });
    } catch (error) {
      console.error('Get user orders error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  // GET user's task history
  app.get('/api/tasks/:userId/history', async (req, res) => {
    try {
      const { userId } = req.params;
      const { limit = 30 } = req.query;

      const history = await userTasksCol
        .find({ userId: new ObjectId(userId) })
        .sort({ date: -1 })
        .limit(parseInt(limit))
        .toArray();

      res.json({
        success: true,
        count: history.length,
        data: history
      });
    } catch (error) {
      console.error('Get task history error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });
};
