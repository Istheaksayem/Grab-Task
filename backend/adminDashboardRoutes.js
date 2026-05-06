// ============================================
// ADMIN DASHBOARD API ROUTES
// ============================================

// Helper function to format time ago
function formatTimeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  
  if (seconds < 60) return `${seconds} seconds ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return new Date(date).toLocaleDateString();
}

module.exports = function(app, db) {
  
  // GET admin dashboard stats
  app.get('/api/admin/dashboard/stats', async (req, res) => {
    try {
      const { timeRange = '7d' } = req.query;
      
      // Calculate date range
      const now = new Date();
      let startDate = new Date();
      
      switch(timeRange) {
        case '24h':
          startDate.setHours(now.getHours() - 24);
          break;
        case '7d':
          startDate.setDate(now.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(now.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(now.getDate() - 90);
          break;
        default:
          startDate.setDate(now.getDate() - 7);
      }
      
      // Total Users
      const totalUsers = await db.collection('users').countDocuments();
      const previousPeriodUsers = await db.collection('users').countDocuments({
        createdAt: { $lt: startDate }
      });
      const newUsers = totalUsers - previousPeriodUsers;
      const userGrowth = previousPeriodUsers > 0 
        ? ((newUsers / previousPeriodUsers) * 100).toFixed(1)
        : '0.0';
      
      // Total Revenue (from approved recharges)
      const revenueResult = await db.collection('recharges').aggregate([
        {
          $match: {
            status: 'approved',
            approvedAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' }
          }
        }
      ]).toArray();
      const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;
      
      // Previous period revenue for comparison
      const previousStartDate = new Date(startDate);
      const daysDiff = Math.floor((now - startDate) / (1000 * 60 * 60 * 24));
      previousStartDate.setDate(previousStartDate.getDate() - daysDiff);
      
      const previousRevenueResult = await db.collection('recharges').aggregate([
        {
          $match: {
            status: 'approved',
            approvedAt: { $gte: previousStartDate, $lt: startDate }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' }
          }
        }
      ]).toArray();
      const previousRevenue = previousRevenueResult.length > 0 ? previousRevenueResult[0].total : 0;
      const revenueGrowth = previousRevenue > 0
        ? (((totalRevenue - previousRevenue) / previousRevenue) * 100).toFixed(1)
        : totalRevenue > 0 ? '100.0' : '0.0';
      
      // Total Orders (placeholder for now)
      const totalOrders = 0;
      const orderGrowth = '0.0';
      
      // Pending Withdrawals
      const pendingWithdrawalsResult = await db.collection('recharges').aggregate([
        {
          $match: {
            status: 'pending'
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' }
          }
        }
      ]).toArray();
      const pendingWithdrawals = pendingWithdrawalsResult.length > 0 
        ? pendingWithdrawalsResult[0].total 
        : 0;
      
      res.json({
        success: true,
        data: {
          totalUsers: {
            value: totalUsers,
            change: `+${userGrowth}%`,
            trend: parseFloat(userGrowth) >= 0 ? 'up' : 'down'
          },
          totalRevenue: {
            value: totalRevenue,
            change: `${parseFloat(revenueGrowth) >= 0 ? '+' : ''}${revenueGrowth}%`,
            trend: parseFloat(revenueGrowth) >= 0 ? 'up' : 'down'
          },
          totalOrders: {
            value: totalOrders,
            change: `+${orderGrowth}%`,
            trend: 'up'
          },
          pendingWithdrawals: {
            value: pendingWithdrawals,
            change: '0.0%',
            trend: 'down'
          }
        }
      });
    } catch (error) {
      console.error('Dashboard stats error:', error);
      res.status(500).json({ 
        success: false,
        error: error.message 
      });
    }
  });

  // GET admin dashboard quick stats
  app.get('/api/admin/dashboard/quick-stats', async (req, res) => {
    try {
      // Active Users (users with balance > 0)
      const activeUsers = await db.collection('users').countDocuments({
        balance: { $gt: 0 }
      });
      
      // Completed Today (approved recharges today)
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const completedToday = await db.collection('recharges').countDocuments({
        status: 'approved',
        approvedAt: { $gte: today }
      });
      
      // Pending KYC (users with pending KYC status)
      const pendingKYC = await db.collection('users').countDocuments({
        kycStatus: 'pending'
      });
      
      // VIP Members
      const vipMembers = await db.collection('users').countDocuments({
        vipTier: { $ne: 'Regular' }
      });
      
      res.json({
        success: true,
        data: {
          activeUsers,
          completedToday,
          pendingKYC,
          vipMembers
        }
      });
    } catch (error) {
      console.error('Quick stats error:', error);
      res.status(500).json({ 
        success: false,
        error: error.message 
      });
    }
  });

  // GET admin dashboard revenue chart data
  app.get('/api/admin/dashboard/revenue-chart', async (req, res) => {
    try {
      const { timeRange = '7d' } = req.query;
      
      // Calculate date range
      const now = new Date();
      let startDate = new Date();
      let days = 7;
      
      switch(timeRange) {
        case '24h':
          startDate.setHours(now.getHours() - 24);
          days = 7;
          break;
        case '7d':
          startDate.setDate(now.getDate() - 7);
          days = 7;
          break;
        case '30d':
          startDate.setDate(now.getDate() - 30);
          days = 30;
          break;
        case '90d':
          startDate.setDate(now.getDate() - 90);
          days = 90;
          break;
        default:
          startDate.setDate(now.getDate() - 7);
          days = 7;
      }
      
      // Get revenue data grouped by day
      const revenueData = await db.collection('recharges').aggregate([
        {
          $match: {
            status: 'approved',
            approvedAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$approvedAt' }
            },
            revenue: { $sum: '$amount' }
          }
        },
        {
          $sort: { _id: 1 }
        }
      ]).toArray();
      
      // Create a map of dates to revenue
      const revenueMap = {};
      revenueData.forEach(item => {
        revenueMap[item._id] = item.revenue;
      });
      
      // Generate array for last N days
      const chartData = [];
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayName = dayNames[date.getDay()];
        
        chartData.push({
          day: timeRange === '24h' ? `${date.getHours()}:00` : dayName,
          date: dateStr,
          revenue: revenueMap[dateStr] || 0
        });
      }
      
      // Calculate total revenue
      const totalRevenue = chartData.reduce((sum, item) => sum + item.revenue, 0);
      
      // Calculate growth percentage
      const firstHalf = chartData.slice(0, Math.floor(chartData.length / 2));
      const secondHalf = chartData.slice(Math.floor(chartData.length / 2));
      const firstHalfTotal = firstHalf.reduce((sum, item) => sum + item.revenue, 0);
      const secondHalfTotal = secondHalf.reduce((sum, item) => sum + item.revenue, 0);
      const growth = firstHalfTotal > 0
        ? (((secondHalfTotal - firstHalfTotal) / firstHalfTotal) * 100).toFixed(1)
        : secondHalfTotal > 0 ? '100.0' : '0.0';
      
      res.json({
        success: true,
        data: {
          chartData,
          totalRevenue,
          growth: `${parseFloat(growth) >= 0 ? '+' : ''}${growth}%`
        }
      });
    } catch (error) {
      console.error('Revenue chart error:', error);
      res.status(500).json({ 
        success: false,
        error: error.message 
      });
    }
  });

  // GET admin dashboard recent activity
  app.get('/api/admin/dashboard/recent-activity', async (req, res) => {
    try {
      const { limit = 10 } = req.query;
      
      // Get recent recharge activities
      const recharges = await db.collection('recharges').aggregate([
        {
          $lookup: {
            from: 'users',
            localField: 'userId',
            foreignField: '_id',
            as: 'user'
          }
        },
        {
          $unwind: '$user'
        },
        {
          $sort: { requestedAt: -1 }
        },
        {
          $limit: parseInt(limit)
        },
        {
          $project: {
            _id: 1,
            userName: '$user.name',
            userEmail: '$user.email',
            action: {
              $switch: {
                branches: [
                  { case: { $eq: ['$status', 'approved'] }, then: 'Recharge Approved' },
                  { case: { $eq: ['$status', 'rejected'] }, then: 'Recharge Rejected' },
                  { case: { $eq: ['$status', 'pending'] }, then: 'Recharge Request' }
                ],
                default: 'Recharge Activity'
              }
            },
            orderId: { $concat: ['#RCH-', { $toString: '$_id' }] },
            amount: 1,
            status: 1,
            time: '$requestedAt'
          }
        }
      ]).toArray();
      
      // Format activities
      const activities = recharges.map(item => ({
        id: item._id.toString(),
        user: item.userName || item.userEmail,
        action: item.action,
        orderId: item.orderId.substring(0, 13),
        amount: `$${item.amount.toFixed(2)}`,
        status: item.status,
        time: formatTimeAgo(item.time)
      }));
      
      res.json({
        success: true,
        data: activities
      });
    } catch (error) {
      console.error('Recent activity error:', error);
      res.status(500).json({ 
        success: false,
        error: error.message 
      });
    }
  });

};
