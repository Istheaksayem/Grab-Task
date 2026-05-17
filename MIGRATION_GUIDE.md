# Migration Guide: From Static to Dynamic Tasks

## Overview

This guide helps you migrate from the old static task system to the new dynamic task system that generates tasks based on user balance and VIP tier.

## What Changed

### Before (Static System)
- Tasks were hardcoded in the frontend
- Same tasks for all users
- No backend integration
- No real balance calculations
- Mock data only

### After (Dynamic System)
- Tasks generated dynamically by backend
- Unique tasks per user based on balance
- Full backend integration
- Real balance updates
- Commission calculations based on VIP tier
- Admin-configurable VIP rates

## Migration Steps

### Step 1: Backup Current Data

Before migrating, backup your MongoDB database:

```bash
mongodump --uri="your_mongodb_uri" --out=./backup
```

### Step 2: Update Backend

1. **Add Task Routes**
   - New file: `backend/taskRoutes.js` (already created)
   - Integrated into `backend/server.js`

2. **Initialize Task Configuration**
   ```bash
   cd backend
   npm run init-tasks
   ```

3. **Restart Backend Server**
   ```bash
   npm run dev
   ```

### Step 3: Update Frontend

1. **Replace Task Page**
   - Old: Static tasks in `frontend/src/app/task/page.jsx`
   - New: Dynamic tasks fetching from API (already updated)

2. **Update Admin Dashboard**
   - New: Task configuration page at `frontend/src/app/admin/tasks/page.jsx`

3. **Restart Frontend**
   ```bash
   cd frontend
   npm run dev
   ```

### Step 4: Test Migration

1. **Test as User**
   - Login with a user account
   - Ensure user has balance > 0
   - Navigate to Grab → Select Platform → Tasks
   - Verify 25 tasks are generated
   - Test grabbing and submitting Task 1

2. **Test as Admin**
   - Login as admin
   - Navigate to Admin → Tasks
   - Verify VIP rates are displayed
   - Try modifying a rate and saving

### Step 5: Clean Up Old Data (Optional)

If you had any old task-related collections, you can remove them:

```javascript
// In MongoDB shell or Compass
db.oldTaskCollection.drop()
```

## Data Structure Changes

### New Collections

#### taskConfig
```javascript
{
  type: 'global',
  vipRates: {
    'VIP 1': 4.0,
    'VIP 2': 4.5,
    // ...
  },
  taskRules: { /* ... */ },
  createdAt: Date,
  updatedAt: Date
}
```

#### userTasks
```javascript
{
  userId: ObjectId,
  date: Date,
  tasks: [/* 25 tasks */],
  currentTaskIndex: 0,
  completedCount: 0,
  totalCommissionEarned: 0,
  status: 'in_progress',
  createdAt: Date,
  updatedAt: Date
}
```

#### orders
```javascript
{
  userId: ObjectId,
  taskId: Number,
  taskNumber: Number,
  orderAmount: Number,
  commission: Number,
  products: Array,
  type: 'single' | 'combo',
  status: 'completed',
  completedAt: Date,
  createdAt: Date
}
```

## API Changes

### New Endpoints

#### Admin
- `GET /api/admin/task-config` - Get task configuration
- `PUT /api/admin/task-config` - Update VIP rates

#### User
- `GET /api/tasks/:userId` - Get daily tasks
- `POST /api/tasks/:userId/grab/:taskId` - Grab task
- `POST /api/tasks/:userId/submit/:taskId` - Submit task
- `GET /api/tasks/:userId/history` - Get task history

### Removed/Deprecated
- No more static task data in frontend
- No more mock calculations

## User Experience Changes

### For Users

**Before:**
1. See same tasks every day
2. Mock balance updates
3. No real commission tracking

**After:**
1. Unique tasks based on balance
2. Real balance updates
3. Accurate commission calculations
4. Sequential task unlocking
5. Recharge prompts when needed

### For Admins

**Before:**
- No task configuration
- Hardcoded commission rates

**After:**
- Configure VIP commission rates
- View task rules and formulas
- Monitor task completion

## Rollback Plan

If you need to rollback to the old system:

1. **Restore Backend**
   ```bash
   git checkout <previous-commit>
   cd backend
   npm run dev
   ```

2. **Restore Frontend**
   ```bash
   git checkout <previous-commit>
   cd frontend
   npm run dev
   ```

3. **Restore Database**
   ```bash
   mongorestore --uri="your_mongodb_uri" ./backup
   ```

## Common Issues During Migration

### Issue 1: Tasks Not Generating

**Symptom**: User sees empty task page

**Solution**:
```bash
# Reinitialize task config
cd backend
npm run init-tasks

# Restart server
npm run dev
```

### Issue 2: Balance Not Updating

**Symptom**: Balance stays same after completing task

**Solution**:
1. Check backend logs for errors
2. Verify session update in frontend
3. Check MongoDB connection
4. Ensure user document has balance field

### Issue 3: VIP Rates Not Saving

**Symptom**: Admin changes don't persist

**Solution**:
1. Check MongoDB write permissions
2. Verify API endpoint is accessible
3. Check browser console for errors
4. Ensure taskConfig collection exists

### Issue 4: Recharge Required on All Tasks

**Symptom**: Every task shows recharge required

**Solution**:
1. Check user's actual balance in database
2. Verify task generation logic
3. Check VIP rate configuration
4. Review task formulas

## Testing After Migration

### Checklist

- [ ] Backend starts without errors
- [ ] Frontend connects to backend
- [ ] Task config exists in database
- [ ] Admin can access task configuration
- [ ] Admin can modify and save VIP rates
- [ ] User with balance can see tasks
- [ ] Tasks are unique per user
- [ ] Task 1 is available
- [ ] Tasks 2-25 are locked
- [ ] User can grab Task 1
- [ ] User can submit Task 1
- [ ] Balance updates correctly
- [ ] Commission is calculated correctly
- [ ] Task 2 unlocks after Task 1
- [ ] Combo orders work correctly
- [ ] Recharge required works
- [ ] Session updates properly
- [ ] Order records are created

### Test Scenarios

#### Scenario 1: New User First Tasks
1. Create user with $1000 balance
2. User navigates to task page
3. Verify 25 tasks generated
4. Verify Task 1 amount = $100 (60% of $1000 / 6)
5. Complete Task 1
6. Verify balance = $904.50 (assuming 4.5% commission)

#### Scenario 2: Combo Order Recharge
1. User completes Tasks 1-6
2. User reaches Task 7 (combo order)
3. Verify recharge required message
4. User recharges
5. User completes Task 7
6. Verify balance updated correctly

#### Scenario 3: Admin Configuration
1. Admin logs in
2. Admin navigates to Tasks page
3. Admin changes VIP 1 rate from 4.0% to 5.0%
4. Admin saves
5. New user generates tasks
6. Verify commission uses 5.0% rate

## Performance Considerations

### Database Indexes

Add indexes for better performance:

```javascript
// In MongoDB shell
db.userTasks.createIndex({ userId: 1, date: -1 })
db.orders.createIndex({ userId: 1, createdAt: -1 })
db.taskConfig.createIndex({ type: 1 })
```

### Caching

Consider caching task configuration:

```javascript
// In backend
let cachedConfig = null;
let cacheTime = null;

async function getTaskConfig() {
  const now = Date.now();
  if (cachedConfig && (now - cacheTime) < 300000) { // 5 min cache
    return cachedConfig;
  }
  
  cachedConfig = await db.collection('taskConfig').findOne({ type: 'global' });
  cacheTime = now;
  return cachedConfig;
}
```

## Monitoring

### Key Metrics to Monitor

1. **Task Generation Rate**
   - How many users generate tasks daily
   - Average generation time

2. **Task Completion Rate**
   - Percentage of users completing all 25 tasks
   - Average tasks completed per user

3. **Commission Paid**
   - Total commission paid daily
   - Commission by VIP tier

4. **Recharge Triggers**
   - How often users need to recharge
   - Which tasks trigger recharge most

### Logging

Add logging for important events:

```javascript
// In backend
console.log(`[TASK] Generated 25 tasks for user ${userId}`);
console.log(`[TASK] User ${userId} completed task ${taskId}, earned ${commission}`);
console.log(`[TASK] User ${userId} needs recharge: ${shortfall}`);
```

## Support

If you encounter issues during migration:

1. Check `TASK_SYSTEM_README.md` for detailed documentation
2. Review `TASK_SYSTEM_SETUP.md` for setup instructions
3. Check backend logs for errors
4. Verify environment variables
5. Test with a fresh database

## Post-Migration Tasks

After successful migration:

1. **Update Documentation**
   - Update user guides
   - Update admin manuals
   - Update API documentation

2. **Train Staff**
   - Train admins on new configuration
   - Train support on new task system
   - Update FAQs

3. **Monitor System**
   - Watch for errors
   - Monitor performance
   - Collect user feedback

4. **Optimize**
   - Add database indexes
   - Implement caching
   - Optimize queries

## Conclusion

The new dynamic task system provides:
- ✅ Personalized tasks per user
- ✅ Real-time balance calculations
- ✅ Accurate commission tracking
- ✅ Admin-configurable rates
- ✅ Better user experience
- ✅ Scalable architecture

Follow this guide carefully to ensure a smooth migration!
