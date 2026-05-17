# Task System Setup Guide

## Quick Start

### 1. Initialize Task Configuration

Run this command in the backend folder to set up the task configuration in MongoDB:

```bash
cd backend
npm run init-tasks
```

This will create the `taskConfig` collection with default VIP rates and task rules.

### 2. Start the Backend Server

```bash
cd backend
npm run dev
```

The server should now be running on `http://localhost:5000`

### 3. Start the Frontend

```bash
cd frontend
npm run dev
```

The frontend should now be running on `http://localhost:3000`

### 4. Test the System

#### As Admin:
1. Login as admin
2. Navigate to **Admin Dashboard → Tasks**
3. View and modify VIP commission rates
4. Save configuration

#### As User:
1. Login as a regular user (ensure user has some balance)
2. Navigate to **Grab** page
3. Select a platform (e.g., Amazon)
4. Click to start tasks
5. You'll see 25 tasks generated automatically
6. Click "Grab the order immediately" on Task 1
7. Click "Submit Order" to complete
8. Watch your balance update and Task 2 unlock

## System Flow

```
User Login → Grab Page → Select Platform → Task Page
                                              ↓
                                    Tasks Auto-Generated
                                              ↓
                                    Grab Task 1 (Available)
                                              ↓
                                    Submit Task 1
                                              ↓
                            Balance Updated, Commission Added
                                              ↓
                                    Task 2 Unlocked
                                              ↓
                                    Repeat until Task 25
                                              ↓
                                    Day Complete! 🎉
```

## Task Generation Logic

When a user first accesses the task page:

1. **Check Existing Tasks**: System checks if tasks exist for today
2. **Generate if Missing**: If no tasks, generates 25 tasks based on:
   - User's current balance
   - User's VIP tier
   - Task rules from configuration
3. **Calculate Amounts**: Each task amount is calculated using specific formulas
4. **Calculate Commission**: Commission = Order Amount × (VIP Rate / 100)
5. **Set Status**: Task 1 is "available", rest are "locked"

## Task Types

### Single Orders
- 1 product per task
- Simpler, smaller amounts
- No recharge typically needed

### Combo Orders
- 2-3 products per task
- Larger amounts (130%-150% of balance)
- Usually require recharge

## Recharge Flow

When a task requires recharge:

1. User tries to grab task
2. System detects insufficient balance
3. Task status changes to "recharge_required"
4. Shows shortfall amount
5. User clicks "Recharge Now"
6. After recharge, user returns to task page
7. Can now grab and submit the task

## Admin Controls

### VIP Commission Rates

Admins can configure commission rates for each VIP tier:

- **VIP 1**: 4.0% (default)
- **VIP 2**: 4.5% (default)
- **VIP 3**: 5.0% (default)
- **VIP 4**: 5.5% (default)
- **VIP 5**: 6.0% (default)
- **VIP 6**: 6.5% (default)
- **VIP 7**: 7.0% (default)
- **VIP 8**: 7.5% (default)

Changes apply to newly generated tasks.

### Task Rules

Task rules are currently fixed in code but displayed in admin panel:

- Tasks 1-6: (Deposit × 60%) / 6
- Task 7: (Balance + Commission) × 130%
- Tasks 8-16: 50% of current balance
- Task 17: Current balance × 140%
- Tasks 18-22: 20% of current balance
- Task 23: Current balance × 150%
- Task 24: Current balance × 130%
- Task 25: Running balance

## API Endpoints

### Admin Endpoints
- `GET /api/admin/task-config` - Get configuration
- `PUT /api/admin/task-config` - Update configuration

### User Endpoints
- `GET /api/tasks/:userId` - Get daily tasks
- `POST /api/tasks/:userId/grab/:taskId` - Grab a task
- `POST /api/tasks/:userId/submit/:taskId` - Submit a task
- `GET /api/tasks/:userId/history` - Get task history

## Database Collections

### taskConfig
Stores global configuration:
- VIP rates
- Task rules
- Formulas

### userTasks
Stores daily tasks for each user:
- 25 tasks per day
- Current progress
- Task statuses

### orders
Stores completed task records:
- Order details
- Commission earned
- Completion timestamp

## Troubleshooting

### Tasks Not Showing
**Problem**: User sees no tasks on task page

**Solutions**:
1. Check if backend is running
2. Verify MongoDB connection
3. Run `npm run init-tasks` to initialize config
4. Check browser console for errors
5. Verify user has balance > 0

### Balance Not Updating
**Problem**: Balance doesn't change after completing task

**Solutions**:
1. Check backend logs for errors
2. Verify session update is working
3. Refresh the page
4. Check MongoDB users collection

### Recharge Required Always Shows
**Problem**: All tasks show recharge required

**Solutions**:
1. Check user's actual balance in database
2. Verify task amounts are calculated correctly
3. Check VIP rate configuration
4. Review task generation logic

### Admin Can't Save Configuration
**Problem**: Save button doesn't work

**Solutions**:
1. Check backend API is accessible
2. Verify admin authentication
3. Check browser console for errors
4. Verify MongoDB write permissions

## Testing Checklist

- [ ] Backend server starts without errors
- [ ] Frontend connects to backend
- [ ] Task configuration initializes
- [ ] Admin can view task configuration
- [ ] Admin can modify VIP rates
- [ ] Admin can save configuration
- [ ] User can access task page
- [ ] Tasks generate automatically
- [ ] Task 1 is available, others locked
- [ ] User can grab Task 1
- [ ] User can submit Task 1
- [ ] Balance updates correctly
- [ ] Commission is added
- [ ] Task 2 unlocks after Task 1
- [ ] Combo orders show correctly
- [ ] Recharge required works
- [ ] All 25 tasks can be completed
- [ ] Day complete message shows

## Example Task Calculation

**User Profile:**
- Balance: $1000
- VIP Tier: VIP 2 (4.5% commission)

**Task 1 Calculation:**
```
Order Amount = ($1000 × 60%) / 6 = $100
Commission = $100 × 4.5% = $4.50
New Balance = $1000 - $100 + $4.50 = $904.50
```

**Task 7 Calculation (after completing 1-6):**
```
Current Balance = $927 (example after 6 tasks)
Accumulated Commission = $27
Order Amount = ($927 + $27) × 130% = $1240.20
Commission = $1240.20 × 4.5% = $55.81
Recharge Needed = $1240.20 - $927 = $313.20
```

## Support

For additional help:
1. Check `TASK_SYSTEM_README.md` for detailed documentation
2. Review backend logs: `backend/` folder
3. Check frontend console in browser DevTools
4. Verify environment variables in `.env` files

## Next Steps

After setup:
1. Test with different VIP tiers
2. Test with different balance amounts
3. Configure custom VIP rates
4. Monitor task completion rates
5. Review order history
6. Analyze commission earnings

## Production Deployment

Before deploying to production:
1. Set proper environment variables
2. Secure admin endpoints
3. Add rate limiting
4. Enable HTTPS
5. Set up database backups
6. Configure monitoring
7. Test thoroughly with real data
