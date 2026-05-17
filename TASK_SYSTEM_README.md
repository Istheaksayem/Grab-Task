# Dynamic Task System Documentation

## Overview
The task system automatically generates 25 daily tasks for users based on their balance and VIP tier. Tasks follow specific rules and formulas, with commission rates controlled from the admin dashboard.

## System Architecture

### Backend Components

#### 1. Task Routes (`backend/taskRoutes.js`)
- **GET `/api/admin/task-config`** - Fetch task configuration
- **PUT `/api/admin/task-config`** - Update VIP rates and task rules
- **GET `/api/tasks/:userId`** - Get user's daily tasks (auto-generates if not exists)
- **POST `/api/tasks/:userId/grab/:taskId`** - Grab a task
- **POST `/api/tasks/:userId/submit/:taskId`** - Submit completed task
- **GET `/api/tasks/:userId/history`** - Get user's task history

#### 2. Database Collections
- **`taskConfig`** - Stores global task configuration and VIP rates
- **`userTasks`** - Stores daily tasks for each user
- **`orders`** - Stores completed task records

### Frontend Components

#### 1. Admin Task Configuration (`frontend/src/app/admin/tasks/page.jsx`)
- Configure VIP commission rates (VIP 1-8)
- View task rules and formulas
- Visual representation of all 25 task types

#### 2. User Task Page (`frontend/src/app/task/page.jsx`)
- Display all 25 daily tasks
- Grab and submit tasks sequentially
- Real-time balance updates
- Recharge prompts when needed

## Task Generation Rules

### Tasks 1-6: Single Orders
- **Formula:** `(Deposit × 60%) / 6` per task
- **Type:** Single Order
- **Recharge:** Not Required
- **Example:** If deposit is $1000, each task = $100

### Task 7: Combo Order ⚠️
- **Formula:** `(Balance + Commission) × 130%`
- **Type:** Combo Order (2-3 products)
- **Recharge:** Required (exceeds balance)
- **Example:** If balance is $500, task = $650

### Tasks 8-16: Single Orders
- **Formula:** `50% of current balance` (each task)
- **Type:** Single Order
- **Recharge:** Not Required
- **Note:** Balance recalculated before each task

### Task 17: Combo Order ⚠️
- **Formula:** `Current balance × 140%`
- **Type:** Combo Order
- **Recharge:** Required (exceeds balance)

### Tasks 18-22: Single Orders
- **Formula:** `20% of current balance` (each task)
- **Type:** Single Order
- **Recharge:** Not Required
- **Note:** Balance recalculated before each task

### Task 23: Combo Order ⚠️
- **Formula:** `Current balance × 150%`
- **Type:** Combo Order
- **Recharge:** Required (exceeds balance)

### Task 24: Combo Order ⚠️
- **Formula:** `Current balance × 130%`
- **Type:** Combo Order
- **Recharge:** Required (exceeds balance)

### Task 25: Final Task 🎉
- **Formula:** `Running balance`
- **Type:** Single Order
- **Recharge:** Not Required
- **Note:** Completing this marks day complete

## Commission Calculation

Commission is calculated based on VIP tier rates:

```javascript
commission = orderAmount × (vipRate / 100)
```

### Default VIP Rates
- VIP 1: 4.0%
- VIP 2: 4.5%
- VIP 3: 5.0%
- VIP 4: 5.5%
- VIP 5: 6.0%
- VIP 6: 6.5%
- VIP 7: 7.0%
- VIP 8: 7.5%

## Task Flow

### 1. Task Generation
When a user accesses `/task` page:
1. System checks if tasks exist for today
2. If not, generates 25 tasks based on user's balance and VIP tier
3. Only Task 1 is unlocked initially

### 2. Grabbing a Task
When user clicks "Grab the order immediately":
1. System checks if task is available
2. Verifies user has sufficient balance
3. If insufficient, marks task as `recharge_required`
4. If sufficient, marks task as `grabbed`

### 3. Submitting a Task
When user clicks "Submit Order":
1. Deducts order amount from balance
2. Adds commission to balance
3. Marks task as `completed`
4. Unlocks next task
5. Creates order record
6. Updates session balance

### 4. Recharge Required
For combo orders that exceed balance:
1. Task shows "Recharge Required" status
2. Displays shortfall amount
3. Provides "Recharge Now" button
4. After recharge, user can grab and submit

## Admin Configuration

### Updating VIP Rates
1. Navigate to Admin Dashboard → Tasks
2. Modify VIP commission rates
3. Click "Save Configuration"
4. New rates apply to newly generated tasks

### Task Rules
Task rules are displayed but currently fixed in code. To modify:
1. Edit `generateTasks()` function in `backend/taskRoutes.js`
2. Update formulas and percentages as needed
3. Restart backend server

## API Integration

### Environment Variables
Ensure `NEXT_PUBLIC_API_URL` is set in frontend `.env`:
```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Session Management
Tasks use NextAuth session for:
- User ID
- User balance (updated after each task)
- VIP tier

## Database Schema

### taskConfig Collection
```javascript
{
  type: 'global',
  vipRates: {
    'VIP 1': 4.0,
    'VIP 2': 4.5,
    // ... etc
  },
  taskRules: {
    tasks_1_6: { description, formula, type, rechargeRequired },
    // ... etc
  },
  createdAt: Date,
  updatedAt: Date
}
```

### userTasks Collection
```javascript
{
  userId: ObjectId,
  date: Date, // Start of day
  tasks: [
    {
      id: Number,
      taskNumber: Number,
      type: 'single' | 'combo',
      status: 'available' | 'locked' | 'grabbed' | 'completed' | 'recharge_required',
      orderAmount: Number,
      commission: Number,
      products: Array,
      rechargeRequired: Boolean,
      rechargeShortfall: Number
    }
  ],
  currentTaskIndex: Number,
  completedCount: Number,
  totalCommissionEarned: Number,
  status: 'in_progress' | 'completed',
  createdAt: Date,
  updatedAt: Date
}
```

### orders Collection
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

## Testing

### Test Task Generation
1. Login as a user with balance
2. Navigate to `/task` page
3. Verify 25 tasks are generated
4. Check Task 1 is available, others locked

### Test Task Completion
1. Click "Grab the order immediately" on Task 1
2. Click "Submit Order"
3. Verify balance updated
4. Verify Task 2 is now unlocked
5. Verify commission added

### Test Recharge Required
1. Complete tasks until reaching Task 7 (combo order)
2. Verify "Recharge Required" message appears
3. Click "Recharge Now"
4. After recharge, return and complete task

### Test Admin Configuration
1. Login as admin
2. Navigate to Admin → Tasks
3. Modify VIP rates
4. Save configuration
5. Verify new rates applied to new task generations

## Troubleshooting

### Tasks Not Generating
- Check MongoDB connection
- Verify `taskConfig` collection exists
- Check console for errors

### Balance Not Updating
- Verify session update is called
- Check backend response
- Ensure user ID is correct

### Recharge Not Working
- Verify recharge API is working
- Check balance update after recharge
- Ensure task status refreshes

## Future Enhancements

1. **Task History Dashboard** - View past completed tasks
2. **Daily Reset** - Automatic task reset at midnight
3. **Task Analytics** - Track completion rates and earnings
4. **Custom Task Rules** - Admin can modify formulas via UI
5. **Task Notifications** - Alert users when tasks are available
6. **Leaderboards** - Show top earners and fastest completers

## Support

For issues or questions:
1. Check backend logs: `npm run dev` in backend folder
2. Check frontend console for errors
3. Verify environment variables are set
4. Ensure MongoDB is running and accessible
