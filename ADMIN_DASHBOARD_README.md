# Admin Dashboard - GrabTask Platform

A comprehensive, full-featured Admin Dashboard for a task/commission-based platform built with Next.js, Tailwind CSS, and a component-based architecture.

## 🎨 Design System

The dashboard uses a consistent design system defined in `src/app/globals.css`:

### Color Palette
- **Primary Gradient**: Purple (#9333ea) → Blue (#2563eb)
- **Success**: Green (#16a34a)
- **Warning**: Yellow (#facc15) → Orange (#f97316)
- **Danger**: Red (#dc2626)
- **Functional Colors**: Recharge, Withdraw, Invite, Team, Record, Activity

### Components
- **Cards**: White background, rounded corners, shadow effects
- **Buttons**: Primary, Secondary, Success, Warning, Danger, Gradient variants
- **Badges**: Status indicators with color coding
- **Tables**: Clean, bordered, with hover effects

## 📁 Project Structure

```
src/
├── app/
│   ├── admin/
│   │   ├── layout.jsx                 # Main admin layout with sidebar & navbar
│   │   ├── page.jsx                   # Dashboard overview
│   │   ├── users/page.jsx             # User management
│   │   ├── orders/page.jsx            # Order management
│   │   ├── tasks/page.jsx             # Task/Grab configuration
│   │   ├── recharge/page.jsx          # Recharge management
│   │   ├── withdrawals/page.jsx       # Withdrawal management
│   │   ├── commission/page.jsx        # Commission settings
│   │   ├── support/page.jsx           # Live chat/support
│   │   ├── announcements/page.jsx     # Announcements
│   │   ├── reports/page.jsx           # Reports & analytics
│   │   └── settings/page.jsx          # Platform settings
│   └── globals.css                    # Global styles & design system
├── components/
│   └── admin/
│       ├── AdminSidebar.jsx           # Collapsible sidebar navigation
│       ├── AdminNavbar.jsx            # Top navbar with search & profile
│       ├── StatsCard.jsx              # Reusable stats card component
│       ├── RevenueChart.jsx           # Revenue visualization
│       └── RecentActivity.jsx         # Recent activity table
```

## 🚀 Features

### 1. Dashboard (Overview)
- **Stats Cards**: Total Users, Revenue, Orders, Pending Withdrawals
- **Revenue Chart**: 7-day revenue visualization
- **Quick Stats**: Active users, completed tasks, pending KYC, VIP members
- **Recent Activity**: Real-time activity feed with status indicators

### 2. User Management
- **User Table**: Name, Email, Status, VIP Tier, Balance, KYC Status
- **Actions**: 
  - Approve/Reject KYC
  - Ban/Unban users
  - Upgrade VIP tier
- **Filters**: Status, VIP tier, KYC status
- **Search**: By name, email, or phone

### 3. Order Management
- **Tabs**: All, Pending, Completed, Frozen, Cancelled
- **Order Details**: ID, User, Task Type, Amount, Commission, Status
- **Actions**:
  - Force complete
  - Cancel order
  - View details
- **Filters**: Task type, date range

### 4. Task/Grab Configuration
- **Global Settings**: Daily task count, commission %, release delay
- **Task Templates**: Editable task types with commission rates
- **VIP Unlock Rules**: Configure VIP tier requirements and benefits
- **Per-Task Commission**: Individual commission rates for each task type

### 5. Recharge Management
- **Tabs**: Pending, Approved, Rejected
- **Recharge Details**: ID, User, Amount, Method, Transaction ID, Proof
- **Actions**:
  - Approve/Reject requests
  - View payment proof
  - Manual top-up
- **Stats**: Pending requests, approved today, total amount, success rate

### 6. Withdrawal Management
- **Tabs**: Pending, Approved, Processing, Completed, Rejected
- **Withdrawal Details**: ID, User, Amount, Method, Account Details, Status
- **Actions**:
  - Approve/Reject requests
  - Mark as paid
  - Send notification
- **Alert System**: Highlights pending requests requiring attention

### 7. Commission Settings
- **Global Commission**: Default rate, min/max limits, release delay
- **Per-Task Commission**: Individual rates for each task type
- **VIP Bonuses**: Additional commission for VIP tiers
- **Release Rules**: Auto-release, manual approval, fraud detection

### 8. Live Chat/Support
- **User List**: Active conversations with unread indicators
- **Chat Interface**: Real-time messaging with users
- **Status Management**: Active, Pending, Resolved
- **Quick Actions**: View profile, mark resolved, assign agent

### 9. Announcements
- **Create Announcements**: Title, message, type, status
- **Push Notifications**: Optional push to all users
- **Types**: Info, Warning, Alert, Success
- **Analytics**: View count, active status
- **Management**: Edit, delete, archive announcements

### 10. Reports & Analytics
- **Key Metrics**: Revenue, orders, active users, avg order value
- **Trend Charts**: Revenue and order trends
- **Top Users**: Performance leaderboard
- **Distribution Analysis**:
  - Task distribution
  - VIP tier distribution
  - Payment method breakdown
- **Export**: Download reports in various formats

### 11. Platform Settings
- **Maintenance Mode**: Enable/disable platform access
- **General Settings**: Platform name, support email
- **Financial Settings**: 
  - Min/max withdrawal limits
  - Withdrawal fees
  - Recharge bonus
  - Referral bonus
- **Security**: KYC requirements, auto-approval settings
- **VIP Configuration**: Tier requirements and benefits
- **Notifications**: Email, push, SMS settings

## 🎯 Layout Features

### Sidebar
- **Collapsible**: Toggle between full and icon-only view
- **Active State**: Highlights current page
- **Gradient Background**: Purple → Blue gradient
- **Icons**: Lucide React icons for all menu items
- **Smooth Transitions**: Animated collapse/expand

### Top Navbar
- **Search Bar**: Global search functionality
- **Notifications**: Dropdown with unread count
- **Profile Menu**: User info with dropdown
- **Responsive**: Mobile-friendly with hamburger menu

## 🎨 Design Highlights

### Color Usage
- **Purple-Blue Gradient**: Primary actions, active states
- **Green**: Success states, completed items, revenue
- **Yellow-Orange**: Warnings, pending items
- **Red**: Errors, rejected items, critical actions
- **Status Badges**: Color-coded for quick recognition

### Spacing & Layout
- Consistent padding: 4px, 8px, 16px, 24px
- Card-based layout for content sections
- Grid system for responsive layouts
- Proper whitespace for readability

### Interactive Elements
- Hover effects on all clickable items
- Smooth transitions (0.2s - 0.3s)
- Shadow elevation on hover
- Active state indicators
- Loading states (spinners)

## 📱 Responsive Design

- **Desktop**: Full sidebar, multi-column layouts
- **Tablet**: Collapsible sidebar, 2-column layouts
- **Mobile**: Hidden sidebar with toggle, single-column layouts

## 🔧 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + Custom CSS Variables
- **Icons**: Lucide React
- **State Management**: React useState hooks
- **Routing**: Next.js App Router

## 🚦 Getting Started

1. Navigate to the admin dashboard:
   ```
   http://localhost:3000/admin
   ```

2. The dashboard includes:
   - Collapsible sidebar navigation
   - Top navbar with search and profile
   - 11 fully functional admin pages
   - Reusable components
   - Consistent design system

## 📊 Data Flow

Currently using **mock data** for demonstration. To integrate with a real backend:

1. Replace mock data arrays with API calls
2. Add loading states during data fetch
3. Implement error handling
4. Add form validation
5. Connect to your database

## 🎨 Customization

All colors are defined as CSS variables in `globals.css`:
- Modify `--color-primary`, `--color-secondary`, etc.
- Update gradient definitions
- Adjust spacing variables
- Change border radius values

## 📝 Notes

- All pages are client-side rendered (`'use client'`)
- Components are modular and reusable
- Design follows modern SaaS dashboard patterns
- Accessibility-friendly with proper semantic HTML
- Optimized for performance with Next.js

## 🔮 Future Enhancements

- Real-time data updates with WebSockets
- Advanced filtering and sorting
- Bulk actions for users/orders
- Export functionality (CSV, PDF)
- Dark mode support
- Multi-language support
- Role-based access control
- Audit logs
- Advanced analytics with charts library

---

**Built with ❤️ using Next.js, Tailwind CSS, and modern web technologies**
