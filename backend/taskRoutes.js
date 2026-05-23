// ============================================
// TASK CONFIGURATION & GENERATION ROUTES
// ============================================

const { ObjectId } = require('mongodb');

const PLACEHOLDER_IMAGE = '/placeholder-product.jpg';

function isImageUrl(image) {
  return typeof image === 'string' && /^https?:\/\//i.test(image);
}

const leanProductProjection = {
  name: 1,
  orderAmount: 1,
  commission: 1,
  vipTier: 1,
  createdAt: 1,
  hasImage: {
    $and: [
      { $ne: ['$image', null] },
      { $ne: ['$image', ''] },
      { $ne: ['$image', PLACEHOLDER_IMAGE] },
    ],
  },
  image: {
    $cond: {
      if: {
        $regexMatch: {
          input: { $ifNull: ['$image', ''] },
          regex: '^https?://',
        },
      },
      then: '$image',
      else: '$$REMOVE',
    },
  },
};

const productMetaProjection = {
  _id: 1,
  name: 1,
  orderAmount: 1,
  commission: 1,
};

function leanProductForTask(product) {
  const id = product._id.toString();
  const image = product.image;
  const hasImage =
    product.hasImage ??
    (image && image !== PLACEHOLDER_IMAGE && !isImageUrl(image));

  return {
    id,
    name: product.name,
    image: isImageUrl(image) ? image : hasImage ? null : image || PLACEHOLDER_IMAGE,
    hasImage: !!hasImage || isImageUrl(image),
    unitPrice: product.orderAmount,
    quantity: 1,
  };
}

function leanTaskForResponse(task) {
  return {
    ...task,
    products: (task.products || []).map((p) => {
      const image = p.image;
      const hasImage =
        p.hasImage ??
        (image && image !== PLACEHOLDER_IMAGE && !isImageUrl(image));

      return {
        ...p,
        image: isImageUrl(image) ? image : hasImage ? null : image || PLACEHOLDER_IMAGE,
        hasImage: !!hasImage || isImageUrl(image),
      };
    }),
  };
}

function tasksNeedSync(userTasks, productMeta) {
  if (!userTasks?.tasks?.length || !productMeta.length) {
    return !userTasks?.tasks?.length;
  }

  const storedIds = userTasks.tasks.map((t) => t.id.toString()).sort().join(',');
  const currentIds = productMeta.map((p) => p._id.toString()).sort().join(',');
  if (storedIds !== currentIds) return true;

  return productMeta.some((p) => {
    const task = userTasks.tasks.find((t) => t.id.toString() === p._id.toString());
    if (!task) return true;
    const prod = task.products?.[0];
    return (
      task.orderAmount !== p.orderAmount ||
      task.commission !== p.commission ||
      prod?.name !== p.name
    );
  });
}

function buildTasksFromProducts(products, existingTasksMap) {
  const updatedTasks = [];

  products.forEach((product, index) => {
    const productIdStr = product._id.toString();
    const productPayload = leanProductForTask(product);

    if (existingTasksMap.has(productIdStr)) {
      const existing = existingTasksMap.get(productIdStr);
      updatedTasks.push({
        ...existing,
        taskNumber: index + 1,
        orderAmount: product.orderAmount,
        commission: product.commission,
        products: [productPayload],
      });
    } else {
      updatedTasks.push({
        id: productIdStr,
        taskNumber: index + 1,
        type: 'single',
        status: 'locked',
        orderAmount: product.orderAmount,
        commission: product.commission,
        products: [productPayload],
        rechargeRequired: false,
        rechargeShortfall: 0,
      });
    }
  });

  let foundActive = false;
  let newCurrentIndex = 0;
  let newCompletedCount = 0;
  let newTotalCommission = 0;

  updatedTasks.forEach((task, idx) => {
    if (task.status === 'completed') {
      newCompletedCount++;
      newTotalCommission += task.commission;
    } else if (!foundActive) {
      foundActive = true;
      newCurrentIndex = idx;
      if (task.status === 'locked') {
        task.status = 'available';
      }
    } else {
      task.status = 'locked';
    }
  });

  if (!foundActive && updatedTasks.length > 0) {
    newCurrentIndex = updatedTasks.length - 1;
  }

  return {
    updatedTasks,
    newCurrentIndex,
    newCompletedCount,
    newTotalCommission,
  };
}

const VIP_BY_PLATFORM = {
  Amazon: 'VIP 1',
  Alibaba: 'VIP 2',
  AliExpress: 'VIP 3',
};

const GRAB_PLATFORMS = [
  {
    id: 1,
    name: 'Amazon',
    vipLevel: 'VIP 1',
    minBalance: 20,
    maxBalance: 498,
    balanceLabel: '20 USDT - 498 USDT',
    commission: '4%',
  },
  {
    id: 2,
    name: 'Alibaba',
    vipLevel: 'VIP 2',
    minBalance: 499,
    maxBalance: 899,
    balanceLabel: '499 USDT - 899 USDT',
    commission: '8%',
  },
  {
    id: 3,
    name: 'AliExpress',
    vipLevel: 'VIP 3',
    minBalance: 899,
    maxBalance: Infinity,
    balanceLabel: '>= 899 USDT',
    commission: '12%',
  },
];

function getUserVipLevelFromBalance(balance) {
  if (balance >= 899) return 'VIP 3';
  if (balance >= 499) return 'VIP 2';
  if (balance >= 20) return 'VIP 1';
  return null;
}

function resolvePlatformAndVip(platform, vipLevel, userVipTier) {
  const platformName = platform || 'Amazon';
  const targetVipTier =
    vipLevel || VIP_BY_PLATFORM[platformName] || userVipTier || 'VIP 1';
  return { platformName, targetVipTier };
}

function getTodayTaskDate(dateParam) {
  const taskDate = dateParam ? new Date(dateParam) : new Date();
  taskDate.setHours(0, 0, 0, 0);
  return taskDate;
}

function computeBalanceSnapshot(balance, tasks) {
  const lockedInOrders = (tasks || [])
    .filter((t) => t.status === 'grabbed')
    .reduce((sum, t) => sum + Number(t.orderAmount || 0), 0);

  const mainBalance = Number(balance) || 0;
  return {
    balance: mainBalance,
    availableBalance: Math.max(0, mainBalance - lockedInOrders),
    lockedInOrders,
  };
}

function formatTaskPageResponse(user, userTasks, targetVipTier, platformName, vipRates) {
  const tasks = (userTasks?.tasks || []).map(leanTaskForResponse);
  const balanceInfo = computeBalanceSnapshot(user.balance, userTasks?.tasks);
  const currentTask = tasks[userTasks?.currentTaskIndex] || null;
  const orderAmount = Number(currentTask?.orderAmount || 0);

  return {
    tasks,
    currentTaskIndex: userTasks?.currentTaskIndex ?? 0,
    completedCount: userTasks?.completedCount ?? 0,
    totalCommissionEarned: userTasks?.totalCommissionEarned ?? 0,
    status: userTasks?.status ?? 'in_progress',
    platform: userTasks?.platform || platformName,
    vipTier: targetVipTier,
    commissionRate: vipRates?.[targetVipTier] ?? null,
    ...balanceInfo,
    currentTask,
    canGrab:
      !!currentTask &&
      currentTask.status === 'available' &&
      balanceInfo.availableBalance >= orderAmount,
    progressPercent:
      tasks.length > 0
        ? ((userTasks?.completedCount ?? 0) / tasks.length) * 100
        : 0,
  };
}

async function findUserTasksForSession(userTasksCol, userId, taskDate, platformName) {
  let doc = await userTasksCol.findOne({
    userId: new ObjectId(userId),
    date: taskDate,
    platform: platformName,
  });

  if (!doc) {
    doc = await userTasksCol.findOne({
      userId: new ObjectId(userId),
      date: taskDate,
      platform: { $exists: false },
    });
    if (doc) {
      await userTasksCol.updateOne(
        { _id: doc._id },
        { $set: { platform: platformName, updatedAt: new Date() } }
      );
      doc.platform = platformName;
    }
  }

  return doc;
}

function findActiveTask(userTasks, taskId) {
  const taskIndex = userTasks.tasks.findIndex(
    (t) => t.id.toString() === taskId.toString()
  );
  if (taskIndex === -1) {
    return { ok: false, status: 404, message: 'Task not found' };
  }
  if (taskIndex !== userTasks.currentTaskIndex) {
    return { ok: false, status: 400, message: 'Complete tasks in order' };
  }
  return { ok: true, taskIndex, task: userTasks.tasks[taskIndex] };
}

module.exports = function (app, db) {
  const productsCol = db.collection('products');
  const userTasksCol = db.collection('userTasks');
  const taskConfigCol = db.collection('taskConfig');

  userTasksCol.createIndex({ userId: 1, date: 1, platform: 1 }).catch(() => {});
  userTasksCol.createIndex({ userId: 1, date: 1 }).catch(() => {});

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

  // GET available grab platforms based on user balance (backend controlled)
  app.get('/api/tasks/:userId/platforms', async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await db.collection('users').findOne(
        { _id: new ObjectId(userId) },
        { projection: { balance: 1, vipTier: 1 } }
      );

      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      const balance = Number(user.balance) || 0;
      const platforms = GRAB_PLATFORMS.map((p) => ({
        ...p,
        accessible: balance >= p.minBalance && balance <= p.maxBalance,
      }));

      res.json({
        success: true,
        data: {
          balance,
          userVipLevel: getUserVipLevelFromBalance(balance) || user.vipTier,
          platforms,
        },
      });
    } catch (error) {
      console.error('Get platforms error:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // GET user's daily tasks (products from admin Product Library, per platform session)
  app.get('/api/tasks/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const { date, vipLevel, platform, sync } = req.query;
      let forceSync = sync === '1' || sync === 'true';

      const taskDate = getTodayTaskDate(date);
      const { platformName } = resolvePlatformAndVip(platform, vipLevel, null);

      const [user, userTasks, taskConfig] = await Promise.all([
        db.collection('users').findOne(
          { _id: new ObjectId(userId) },
          { projection: { balance: 1, vipTier: 1 } }
        ),
        findUserTasksForSession(userTasksCol, userId, taskDate, platformName),
        taskConfigCol.findOne({ type: 'global' }, { projection: { vipRates: 1 } }),
      ]);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      const resolvedVip =
        vipLevel || VIP_BY_PLATFORM[platformName] || user.vipTier || 'VIP 1';

      const respondWithTasks = (tasksDoc) => {
        const payload = formatTaskPageResponse(
          user,
          tasksDoc,
          resolvedVip,
          platformName,
          taskConfig?.vipRates
        );
        res.json({ success: true, data: payload });
      };

      if (
        userTasks?.platform &&
        userTasks.platform !== platformName
      ) {
        forceSync = true;
      }

      // Fast path: return cached daily tasks when product catalog unchanged
      if (!forceSync && userTasks?.tasks?.length) {
        let productMeta = await productsCol
          .find({ vipTier: resolvedVip }, { projection: productMetaProjection })
          .sort({ createdAt: 1 })
          .toArray();

        if (productMeta.length === 0) {
          productMeta = await productsCol
            .find({}, { projection: productMetaProjection })
            .sort({ createdAt: 1 })
            .toArray();
        }

        if (!tasksNeedSync(userTasks, productMeta)) {
          return respondWithTasks(userTasks);
        }
      }

      // Sync path: lean product fetch from Product Library (no base64 blobs)
      // First try to get products matching the exact VIP tier
      let products = await productsCol
        .aggregate([
          { $match: { vipTier: resolvedVip } },
          { $sort: { createdAt: 1 } },
          { $project: leanProductProjection },
        ])
        .toArray();

      // If no products found for this VIP tier, get all products as fallback
      if (products.length === 0) {
        console.log(`No products found for ${resolvedVip}, fetching all products as fallback`);
        products = await productsCol
          .aggregate([
            { $match: {} },
            { $sort: { createdAt: 1 } },
            { $project: leanProductProjection },
          ])
          .toArray();
      }

      // If still no products, return empty task list with helpful message
      if (products.length === 0) {
        console.log(`No products in Product Library for platform: ${platformName}, VIP: ${resolvedVip}`);
        return respondWithTasks({
          tasks: [],
          currentTaskIndex: 0,
          completedCount: 0,
          totalCommissionEarned: 0,
          status: 'in_progress',
          platform: platformName,
          vipTier: resolvedVip,
        });
      }

      console.log(`Found ${products.length} products for ${resolvedVip} on ${platformName}`);

      const existingTasksMap = new Map();
      if (userTasks?.tasks) {
        userTasks.tasks.forEach((t) => existingTasksMap.set(t.id.toString(), t));
      }

      const {
        updatedTasks,
        newCurrentIndex,
        newCompletedCount,
        newTotalCommission,
      } = buildTasksFromProducts(products, existingTasksMap);

      const newStatus =
        newCompletedCount === updatedTasks.length && updatedTasks.length > 0
          ? 'completed'
          : 'in_progress';

      if (!userTasks) {
        userTasks = {
          userId: new ObjectId(userId),
          date: taskDate,
          platform: platformName,
          vipTier: resolvedVip,
          tasks: updatedTasks,
          currentTaskIndex: newCurrentIndex,
          completedCount: newCompletedCount,
          totalCommissionEarned: newTotalCommission,
          status: newStatus,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        await userTasksCol.insertOne(userTasks);
        console.log(`Created new task session for user ${userId} on ${platformName}`);
      } else {
        userTasks.tasks = updatedTasks;
        userTasks.currentTaskIndex = newCurrentIndex;
        userTasks.completedCount = newCompletedCount;
        userTasks.totalCommissionEarned = newTotalCommission;
        userTasks.status = newStatus;

        await userTasksCol.updateOne(
          { _id: userTasks._id },
          {
            $set: {
              platform: platformName,
              vipTier: resolvedVip,
              tasks: updatedTasks,
              currentTaskIndex: newCurrentIndex,
              completedCount: newCompletedCount,
              totalCommissionEarned: newTotalCommission,
              status: newStatus,
              updatedAt: new Date(),
            },
          }
        );
        userTasks.platform = platformName;
        userTasks.vipTier = resolvedVip;
        console.log(`Updated task session for user ${userId} on ${platformName}`);
      }

      respondWithTasks(userTasks);
    } catch (error) {
      console.error('Get tasks error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to load tasks',
        error: error.message,
      });
    }
  });

  // POST grab task — reserves order against available balance (backend controlled)
  app.post('/api/tasks/:userId/grab/:taskId', async (req, res) => {
    try {
      const { userId, taskId } = req.params;
      const { platform } = req.query;
      const { platformName } = resolvePlatformAndVip(platform, null, null);
      const taskDate = getTodayTaskDate();

      const [user, userTasks, taskConfig] = await Promise.all([
        db.collection('users').findOne({ _id: new ObjectId(userId) }),
        findUserTasksForSession(userTasksCol, userId, taskDate, platformName),
        taskConfigCol.findOne({ type: 'global' }, { projection: { vipRates: 1 } }),
      ]);

      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      if (!userTasks) {
        return res.status(404).json({
          success: false,
          message: 'Tasks not found. Please open the task page first.',
        });
      }

      const active = findActiveTask(userTasks, taskId);
      if (!active.ok) {
        return res.status(active.status).json({
          success: false,
          message: active.message,
        });
      }

      const { task } = active;
      const balanceInfo = computeBalanceSnapshot(user.balance, userTasks.tasks);

      if (task.status !== 'available') {
        return res.status(400).json({
          success: false,
          message: 'Task is not available to grab',
        });
      }

      if (balanceInfo.availableBalance < task.orderAmount) {
        const shortfall = task.orderAmount - balanceInfo.availableBalance;
        await userTasksCol.updateOne(
          { _id: userTasks._id, 'tasks.id': taskId },
          {
            $set: {
              'tasks.$.status': 'recharge_required',
              'tasks.$.rechargeShortfall': shortfall,
              updatedAt: new Date(),
            },
          }
        );
        task.status = 'recharge_required';
        task.rechargeShortfall = shortfall;

        return res.status(400).json({
          success: false,
          message: 'Insufficient available balance. Please recharge.',
          rechargeRequired: true,
          shortfall,
          data: formatTaskPageResponse(
            user,
            userTasks,
            userTasks.vipTier,
            platformName,
            taskConfig?.vipRates
          ),
        });
      }

      await userTasksCol.updateOne(
        { _id: userTasks._id, 'tasks.id': taskId },
        {
          $set: {
            'tasks.$.status': 'grabbed',
            'tasks.$.grabbedAt': new Date(),
            updatedAt: new Date(),
          },
        }
      );
      task.status = 'grabbed';

      res.json({
        success: true,
        message: 'Order grabbed successfully',
        data: formatTaskPageResponse(
          user,
          userTasks,
          userTasks.vipTier,
          platformName,
          taskConfig?.vipRates
        ),
      });
    } catch (error) {
      console.error('Grab task error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // POST submit task — deduct order from main balance, add commission (backend controlled)
  app.post('/api/tasks/:userId/submit/:taskId', async (req, res) => {
    try {
      const { userId, taskId } = req.params;
      const { platform } = req.query;
      const { platformName } = resolvePlatformAndVip(platform, null, null);
      const taskDate = getTodayTaskDate();

      const user = await db.collection('users').findOne({
        _id: new ObjectId(userId),
      });

      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      const userTasks = await findUserTasksForSession(
        userTasksCol,
        userId,
        taskDate,
        platformName
      );

      if (!userTasks) {
        return res.status(404).json({
          success: false,
          message: 'Tasks not found for today',
        });
      }

      const active = findActiveTask(userTasks, taskId);
      if (!active.ok) {
        return res.status(active.status).json({
          success: false,
          message: active.message,
        });
      }

      const { taskIndex, task } = active;

      if (task.status !== 'grabbed') {
        return res.status(400).json({
          success: false,
          message: 'Grab the order first, then submit',
        });
      }

      if (user.balance < task.orderAmount) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient main balance to complete this order',
          rechargeRequired: true,
          shortfall: task.orderAmount - user.balance,
        });
      }

      const newBalance = user.balance - task.orderAmount + task.commission;
      const completedCount = userTasks.completedCount + 1;
      const totalCommissionEarned =
        userTasks.totalCommissionEarned + task.commission;
      const isLastTask = completedCount === userTasks.tasks.length;
      const nextIndex = isLastTask ? taskIndex : taskIndex + 1;

      await db.collection('users').updateOne(
        { _id: new ObjectId(userId) },
        { $set: { balance: newBalance, updatedAt: new Date() } }
      );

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
            completedCount,
            totalCommissionEarned,
            status: userTasks.status,
            updatedAt: new Date(),
          },
        }
      );

      const taskConfig = await taskConfigCol.findOne(
        { type: 'global' },
        { projection: { vipRates: 1 } }
      );

      await db.collection('orders').insertOne({
        userId: new ObjectId(userId),
        platform: platformName,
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
        createdAt: new Date(),
      });

      user.balance = newBalance;

      res.json({
        success: true,
        message: 'Task completed successfully',
        data: {
          ...formatTaskPageResponse(
            user,
            userTasks,
            userTasks.vipTier,
            platformName,
            taskConfig?.vipRates
          ),
          isLastTask,
        },
      });
    } catch (error) {
      console.error('Submit task error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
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
