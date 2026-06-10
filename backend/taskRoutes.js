// ============================================
// TASK CONFIGURATION & GENERATION ROUTES
// ============================================

const { ObjectId } = require('mongodb');

module.exports = function (app, db) {

  // ============================================
  // TASK CONFIGURATION (ADMIN)
  // ============================================

  // GET task configuration
  app.get('/api/admin/task-config', async (req, res) => {
    try {
      let config = await db.collection('taskConfig').findOne({ type: 'global' });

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
          taskRules: {
            tasks_1_6: {
              description: 'Tasks 1-6: Single Orders',
              formula: '(Deposit × 60%) / 6',
              type: 'single',
              rechargeRequired: false
            },
            task_7: {
              description: 'Task 7: Combo Order',
              formula: '(Balance + Commission) × 130%',
              type: 'combo',
              rechargeRequired: true
            },
            tasks_8_16: {
              description: 'Tasks 8-16: Single Orders',
              formula: '50% of current balance (each)',
              type: 'single',
              rechargeRequired: false
            },
            task_17: {
              description: 'Task 17: Combo Order',
              formula: 'Current balance × 140%',
              type: 'combo',
              rechargeRequired: true
            },
            tasks_18_22: {
              description: 'Tasks 18-22: Single Orders',
              formula: '20% of current balance (each)',
              type: 'single',
              rechargeRequired: false
            },
            task_23: {
              description: 'Task 23: Combo Order',
              formula: 'Current balance × 150%',
              type: 'combo',
              rechargeRequired: true
            },
            task_24: {
              description: 'Task 24: Combo Order',
              formula: 'Current balance × 130%',
              type: 'combo',
              rechargeRequired: true
            },
            task_25: {
              description: 'Task 25: Final Task',
              formula: 'Running balance',
              type: 'single',
              rechargeRequired: false
            }
          },
          createdAt: new Date(),
          updatedAt: new Date()
        };

        await db.collection('taskConfig').insertOne(config);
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
      const { vipRates, taskRules } = req.body;

      const updateData = {
        updatedAt: new Date()
      };

      if (vipRates) updateData.vipRates = vipRates;
      if (taskRules) updateData.taskRules = taskRules;

      const result = await db.collection('taskConfig').updateOne(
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
  // TASK GENERATION (USER)
  // ============================================

  // GET user's daily tasks
  app.get('/api/tasks/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const { date, vipLevel } = req.query; // Optional: specific date, defaults to today

      // Get user data
      const user = await db.collection('users').findOne({
        _id: new ObjectId(userId)
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Determine VIP tier to fetch products for
      const targetVipTier = vipLevel || user.vipTier || 'VIP 1';

      // Fetch products from product library for this VIP tier
      let products = await db.collection('products').find({ vipTier: targetVipTier }).sort({ createdAt: 1 }).toArray();

      if (products.length === 0) {
        // Fallback to all products if none found for specific tier
        products = await db.collection('products').find({}).sort({ createdAt: 1 }).toArray();
      }

      // Check if tasks already exist for today
      const taskDate = date ? new Date(date) : new Date();
      taskDate.setHours(0, 0, 0, 0);

      let userTasks = await db.collection('userTasks').findOne({
        userId: new ObjectId(userId),
        date: taskDate
      });

      // Synchronize userTasks.tasks with latest products from product library
      const existingTasksMap = new Map();
      if (userTasks && userTasks.tasks) {
        userTasks.tasks.forEach(t => existingTasksMap.set(t.id.toString(), t));
      }

      const updatedTasks = [];
      products.forEach((product, index) => {
        const productIdStr = product._id.toString();
        if (existingTasksMap.has(productIdStr)) {
          // Preserve existing task state but update product details
          const existing = existingTasksMap.get(productIdStr);
          updatedTasks.push({
            ...existing,
            taskNumber: index + 1,
            orderAmount: product.orderAmount,
            commission: product.commission,
            products: [{
              id: productIdStr,
              name: product.name,
              image: product.image || '/placeholder-product.jpg',
              unitPrice: product.orderAmount,
              quantity: 1
            }]
          });
        } else {
          // New product added by admin
          updatedTasks.push({
            id: productIdStr,
            taskNumber: index + 1,
            type: 'single',
            status: 'locked', // will be evaluated in sequential logic below
            orderAmount: product.orderAmount,
            commission: product.commission,
            products: [{
              id: productIdStr,
              name: product.name,
              image: product.image || '/placeholder-product.jpg',
              unitPrice: product.orderAmount,
              quantity: 1
            }],
            rechargeRequired: false,
            rechargeShortfall: 0
          });
        }
      });

      // Sequential status logic: ensure tasks unlock one by one
      let foundActive = false;
      let newCurrentIndex = 0;
      let newCompletedCount = 0;
      let newTotalCommission = 0;

      updatedTasks.forEach((task, idx) => {
        if (task.status === 'completed') {
          newCompletedCount++;
          newTotalCommission += task.commission;
        } else if (!foundActive) {
          // First non-completed task
          foundActive = true;
          newCurrentIndex = idx;
          if (task.status === 'locked') {
            task.status = 'available';
          }
        } else {
          // All subsequent tasks must be locked
          task.status = 'locked';
        }
      });

      if (!foundActive && updatedTasks.length > 0) {
        newCurrentIndex = updatedTasks.length - 1;
      }

      // Save or update userTasks in database
      if (!userTasks) {
        userTasks = {
          userId: new ObjectId(userId),
          date: taskDate,
          tasks: updatedTasks,
          currentTaskIndex: newCurrentIndex,
          completedCount: newCompletedCount,
          totalCommissionEarned: newTotalCommission,
          status: newCompletedCount === updatedTasks.length && updatedTasks.length > 0 ? 'completed' : 'in_progress',
          createdAt: new Date(),
          updatedAt: new Date()
        };
        await db.collection('userTasks').insertOne(userTasks);
      } else {
        await db.collection('userTasks').updateOne(
          { _id: userTasks._id },
          {
            $set: {
              tasks: updatedTasks,
              currentTaskIndex: newCurrentIndex,
              completedCount: newCompletedCount,
              totalCommissionEarned: newTotalCommission,
              status: newCompletedCount === updatedTasks.length && updatedTasks.length > 0 ? 'completed' : 'in_progress',
              updatedAt: new Date()
            }
          }
        );
        userTasks.tasks = updatedTasks;
        userTasks.currentTaskIndex = newCurrentIndex;
        userTasks.completedCount = newCompletedCount;
        userTasks.totalCommissionEarned = newTotalCommission;
        userTasks.status = newCompletedCount === updatedTasks.length && updatedTasks.length > 0 ? 'completed' : 'in_progress';
      }

      res.json({
        success: true,
        data: {
          tasks: userTasks.tasks,
          currentTaskIndex: userTasks.currentTaskIndex,
          completedCount: userTasks.completedCount,
          totalCommissionEarned: userTasks.totalCommissionEarned,
          status: userTasks.status,
          userBalance: user.balance,
          availableBalance: user.balance,
          vipTier: targetVipTier
        }
      });
    } catch (error) {
      console.error('Get tasks error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  });

  // POST grab task
  app.post('/api/tasks/:userId/grab/:taskId', async (req, res) => {
    try {
      const { userId, taskId } = req.params;

      // Get user
      const user = await db.collection('users').findOne({
        _id: new ObjectId(userId)
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Get today's tasks
      const taskDate = new Date();
      taskDate.setHours(0, 0, 0, 0);

      const userTasks = await db.collection('userTasks').findOne({
        userId: new ObjectId(userId),
        date: taskDate
      });

      if (!userTasks) {
        return res.status(404).json({
          success: false,
          message: 'Tasks not found for today'
        });
      }

      // Find the task
      const taskIndex = userTasks.tasks.findIndex(t => t.id.toString() === taskId.toString());
      if (taskIndex === -1) {
        return res.status(404).json({
          success: false,
          message: 'Task not found'
        });
      }

      const task = userTasks.tasks[taskIndex];

      // Check if task is available
      if (task.status !== 'available') {
        return res.status(400).json({
          success: false,
          message: 'Task is not available'
        });
      }

      // Check if balance is sufficient
      if (user.balance < task.orderAmount) {
        // Update task status to recharge_required
        await db.collection('userTasks').updateOne(
          {
            _id: userTasks._id,
            'tasks.id': taskId
          },
          {
            $set: {
              'tasks.$.status': 'recharge_required',
              'tasks.$.rechargeShortfall': task.orderAmount - user.balance,
              updatedAt: new Date()
            }
          }
        );

        return res.status(400).json({
          success: false,
          message: 'Insufficient balance. Please recharge.',
          rechargeRequired: true,
          shortfall: task.orderAmount - user.balance
        });
      }

      // Update task status to grabbed
      await db.collection('userTasks').updateOne(
        {
          _id: userTasks._id,
          'tasks.id': taskId
        },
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
        message: 'Task grabbed successfully',
        data: {
          taskId: task.id,
          status: 'grabbed'
        }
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

      // Get user
      const user = await db.collection('users').findOne({
        _id: new ObjectId(userId)
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Get today's tasks
      const taskDate = new Date();
      taskDate.setHours(0, 0, 0, 0);

      const userTasks = await db.collection('userTasks').findOne({
        userId: new ObjectId(userId),
        date: taskDate
      });

      if (!userTasks) {
        return res.status(404).json({
          success: false,
          message: 'Tasks not found for today'
        });
      }

      // Find the task
      const taskIndex = userTasks.tasks.findIndex(t => t.id.toString() === taskId.toString());
      if (taskIndex === -1) {
        return res.status(404).json({
          success: false,
          message: 'Task not found'
        });
      }

      const task = userTasks.tasks[taskIndex];

      // Check if task is grabbed
      if (task.status !== 'grabbed') {
        return res.status(400).json({
          success: false,
          message: 'Task must be grabbed first'
        });
      }

      // Check balance again
      if (user.balance < task.orderAmount) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient balance'
        });
      }

      // Calculate new balance
      const newBalance = user.balance - task.orderAmount + task.commission;

      // Update user balance
      await db.collection('users').updateOne(
        { _id: new ObjectId(userId) },
        {
          $set: {
            balance: newBalance,
            updatedAt: new Date()
          }
        }
      );

      // Update task status
      const completedCount = userTasks.completedCount + 1;
      const totalCommissionEarned = userTasks.totalCommissionEarned + task.commission;
      const isLastTask = completedCount === userTasks.tasks.length;

      await db.collection('userTasks').updateOne(
        {
          _id: userTasks._id,
          'tasks.id': taskId
        },
        {
          $set: {
            'tasks.$.status': 'completed',
            'tasks.$.completedAt': new Date(),
            completedCount: completedCount,
            totalCommissionEarned: totalCommissionEarned,
            status: isLastTask ? 'completed' : 'in_progress',
            updatedAt: new Date()
          }
        }
      );

      // Unlock next task if not last
      if (!isLastTask && taskIndex + 1 < userTasks.tasks.length) {
        const nextTaskId = userTasks.tasks[taskIndex + 1].id;
        await db.collection('userTasks').updateOne(
          {
            _id: userTasks._id,
            'tasks.id': nextTaskId
          },
          {
            $set: {
              'tasks.$.status': 'available',
              currentTaskIndex: taskIndex + 1,
              updatedAt: new Date()
            }
          }
        );
      }

      // Create order record
      await db.collection('orders').insertOne({
        userId: new ObjectId(userId),
        taskId: task.id,
        taskNumber: task.taskNumber,
        orderAmount: task.orderAmount,
        commission: task.commission,
        products: task.products,
        type: task.type,
        status: 'completed',
        completedAt: new Date(),
        createdAt: new Date()
      });

      // Update product status to complete in the global task configuration
      if (ObjectId.isValid(task.id)) {
        await db.collection('products').updateOne(
          { _id: new ObjectId(task.id) },
          { $set: { status: 'complete', updatedAt: new Date() } }
        );
      }

      res.json({
        success: true,
        message: 'Task completed successfully',
        data: {
          taskId: task.id,
          commission: task.commission,
          newBalance: newBalance,
          completedCount: completedCount,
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

  // GET user's orders
  app.get('/api/orders/user/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const userOrders = await db.collection('orders')
        .find({ userId: new ObjectId(userId) })
        .sort({ createdAt: -1 })
        .toArray();

      res.json({
        success: true,
        data: userOrders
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

      const history = await db.collection('userTasks')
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

// ============================================
// TASK GENERATION LOGIC
// ============================================

function generateTasks(user, config) {
  const tasks = [];
  const initialDeposit = user.balance;
  const vipRate = config.vipRates[user.vipTier] || 4.0;

  let runningBalance = initialDeposit;
  let accumulatedCommission = 0;

  // Tasks 1-6: Single Orders (Deposit × 60% / 6)
  const task1_6Amount = (initialDeposit * 0.6) / 6;
  for (let i = 1; i <= 6; i++) {
    const commission = task1_6Amount * (vipRate / 100);
    tasks.push({
      id: i,
      taskNumber: i,
      type: 'single',
      status: i === 1 ? 'available' : 'locked',
      orderAmount: parseFloat(task1_6Amount.toFixed(2)),
      commission: parseFloat(commission.toFixed(2)),
      products: generateProducts('single', task1_6Amount),
      rechargeRequired: false,
      rechargeShortfall: 0
    });

    if (i === 1) {
      runningBalance = runningBalance - task1_6Amount + commission;
      accumulatedCommission += commission;
    }
  }

  // Task 7: Combo Order ((Balance + Commission) × 130%)
  const task7Amount = (runningBalance + accumulatedCommission) * 1.3;
  const task7Commission = task7Amount * (vipRate / 100);
  const task7RechargeNeeded = task7Amount > runningBalance;
  tasks.push({
    id: 7,
    taskNumber: 7,
    type: 'combo',
    status: 'locked',
    orderAmount: parseFloat(task7Amount.toFixed(2)),
    commission: parseFloat(task7Commission.toFixed(2)),
    products: generateProducts('combo', task7Amount),
    rechargeRequired: task7RechargeNeeded,
    rechargeShortfall: task7RechargeNeeded ? parseFloat((task7Amount - runningBalance).toFixed(2)) : 0
  });

  // Update running balance (assuming recharge happens)
  runningBalance = task7Amount - task7Amount + task7Commission;

  // Tasks 8-16: Single Orders (50% of current balance each)
  for (let i = 8; i <= 16; i++) {
    const taskAmount = runningBalance * 0.5;
    const commission = taskAmount * (vipRate / 100);
    tasks.push({
      id: i,
      taskNumber: i,
      type: 'single',
      status: 'locked',
      orderAmount: parseFloat(taskAmount.toFixed(2)),
      commission: parseFloat(commission.toFixed(2)),
      products: generateProducts('single', taskAmount),
      rechargeRequired: false,
      rechargeShortfall: 0
    });

    runningBalance = runningBalance - taskAmount + commission;
  }

  // Task 17: Combo Order (Current balance × 140%)
  const task17Amount = runningBalance * 1.4;
  const task17Commission = task17Amount * (vipRate / 100);
  const task17RechargeNeeded = task17Amount > runningBalance;
  tasks.push({
    id: 17,
    taskNumber: 17,
    type: 'combo',
    status: 'locked',
    orderAmount: parseFloat(task17Amount.toFixed(2)),
    commission: parseFloat(task17Commission.toFixed(2)),
    products: generateProducts('combo', task17Amount),
    rechargeRequired: task17RechargeNeeded,
    rechargeShortfall: task17RechargeNeeded ? parseFloat((task17Amount - runningBalance).toFixed(2)) : 0
  });

  runningBalance = task17Amount - task17Amount + task17Commission;

  // Tasks 18-22: Single Orders (20% of current balance each)
  for (let i = 18; i <= 22; i++) {
    const taskAmount = runningBalance * 0.2;
    const commission = taskAmount * (vipRate / 100);
    tasks.push({
      id: i,
      taskNumber: i,
      type: 'single',
      status: 'locked',
      orderAmount: parseFloat(taskAmount.toFixed(2)),
      commission: parseFloat(commission.toFixed(2)),
      products: generateProducts('single', taskAmount),
      rechargeRequired: false,
      rechargeShortfall: 0
    });

    runningBalance = runningBalance - taskAmount + commission;
  }

  // Task 23: Combo Order (Current balance × 150%)
  const task23Amount = runningBalance * 1.5;
  const task23Commission = task23Amount * (vipRate / 100);
  const task23RechargeNeeded = task23Amount > runningBalance;
  tasks.push({
    id: 23,
    taskNumber: 23,
    type: 'combo',
    status: 'locked',
    orderAmount: parseFloat(task23Amount.toFixed(2)),
    commission: parseFloat(task23Commission.toFixed(2)),
    products: generateProducts('combo', task23Amount),
    rechargeRequired: task23RechargeNeeded,
    rechargeShortfall: task23RechargeNeeded ? parseFloat((task23Amount - runningBalance).toFixed(2)) : 0
  });

  runningBalance = task23Amount - task23Amount + task23Commission;

  // Task 24: Combo Order (Current balance × 130%)
  const task24Amount = runningBalance * 1.3;
  const task24Commission = task24Amount * (vipRate / 100);
  const task24RechargeNeeded = task24Amount > runningBalance;
  tasks.push({
    id: 24,
    taskNumber: 24,
    type: 'combo',
    status: 'locked',
    orderAmount: parseFloat(task24Amount.toFixed(2)),
    commission: parseFloat(task24Commission.toFixed(2)),
    products: generateProducts('combo', task24Amount),
    rechargeRequired: task24RechargeNeeded,
    rechargeShortfall: task24RechargeNeeded ? parseFloat((task24Amount - runningBalance).toFixed(2)) : 0
  });

  runningBalance = task24Amount - task24Amount + task24Commission;

  // Task 25: Final Task (Running balance)
  const task25Amount = runningBalance;
  const task25Commission = task25Amount * (vipRate / 100);
  tasks.push({
    id: 25,
    taskNumber: 25,
    type: 'single',
    status: 'locked',
    orderAmount: parseFloat(task25Amount.toFixed(2)),
    commission: parseFloat(task25Commission.toFixed(2)),
    products: generateProducts('single', task25Amount),
    rechargeRequired: false,
    rechargeShortfall: 0
  });

  return tasks;
}

function generateProducts(type, totalAmount) {
  const productNames = [
    'Wireless Mouse', 'USB Cable', 'Keyboard', 'Mouse Pad', 'Gaming Headset',
    'Webcam', 'Monitor Stand', 'Laptop Bag', 'Phone Case', 'Charger',
    'Bluetooth Speaker', 'Earbuds', 'HDMI Cable', 'USB Hub', 'Desk Lamp',
    'Notebook', 'Pen Set', 'Water Bottle', 'Coffee Mug', 'Desk Organizer'
  ];

  if (type === 'single') {
    const randomName = productNames[Math.floor(Math.random() * productNames.length)];
    return [{
      id: Math.floor(Math.random() * 10000),
      name: randomName,
      image: '/placeholder-product.jpg',
      unitPrice: parseFloat(totalAmount.toFixed(2)),
      quantity: 1
    }];
  } else {
    // Combo: 2-3 products
    const productCount = Math.random() > 0.5 ? 2 : 3;
    const products = [];
    let remainingAmount = totalAmount;

    for (let i = 0; i < productCount; i++) {
      const randomName = productNames[Math.floor(Math.random() * productNames.length)];
      const isLast = i === productCount - 1;
      const productAmount = isLast ? remainingAmount : remainingAmount / (productCount - i) * (0.8 + Math.random() * 0.4);
      const quantity = Math.floor(Math.random() * 2) + 1;

      products.push({
        id: Math.floor(Math.random() * 10000),
        name: randomName,
        image: '/placeholder-product.jpg',
        unitPrice: parseFloat((productAmount / quantity).toFixed(2)),
        quantity: quantity
      });

      remainingAmount -= productAmount;
    }

    return products;
  }
}
