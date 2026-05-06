# 🎨 Real-time Chat System - UI Preview

## Visual Guide to the Chat Interface

---

## 👤 User Chat Widget (`/service`)

### Header Section
```
┌─────────────────────────────────────────────────────────────┐
│  [💬]  Customer Support                    [Connected ✓]    │
│         ● Admin Online                                       │
└─────────────────────────────────────────────────────────────┘
```

### Chat Messages Area
```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│  ┌──────────────────────────────────────────┐              │
│  │  Support                                  │              │
│  │  Hello! How can I help you today?        │              │
│  │  10:30 AM                                 │              │
│  └──────────────────────────────────────────┘              │
│                                                              │
│              ┌──────────────────────────────────────────┐  │
│              │  I need help with my withdrawal          │  │
│              │  10:31 AM                            ✓✓  │  │
│              └──────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────┐              │
│  │  Support                                  │              │
│  │  Sure! Can you provide your withdrawal ID?│             │
│  │  10:32 AM                                 │              │
│  └──────────────────────────────────────────┘              │
│                                                              │
│              ┌──────────────────────────────────────────┐  │
│              │  It's #WTH-2001                          │  │
│              │  10:33 AM                            ✓✓  │  │
│              └──────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────┐              │
│  │  ● ● ●  (typing...)                       │              │
│  └──────────────────────────────────────────┘              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Message Input Area
```
┌─────────────────────────────────────────────────────────────┐
│  [🖼️]  [Type your message...]                    [Send →]  │
└─────────────────────────────────────────────────────────────┘
```

### Offline Message Form (When Admin Offline)
```
┌─────────────────────────────────────────────────────────────┐
│  ⚠️  Admin is currently offline                             │
│                                                              │
│  Leave a message and we'll get back to you soon:            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                      │   │
│  │  Type your message here...                          │   │
│  │                                                      │   │
│  └─────────────────────────────────────────────────────┘   │
│  [Send Message]                                             │
└─────────────────────────────────────────────────────────────┘
```

### Empty State
```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│                         💬                                   │
│                                                              │
│                  No messages yet                             │
│                                                              │
│         Start a conversation with our support team          │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 👨‍💼 Admin Support Dashboard (`/admin/support`)

### Header Section
```
┌─────────────────────────────────────────────────────────────┐
│  Live Chat / Support                                         │
│  Manage user support requests                                │
│                                                              │
│  [Connected ✓]  [👥 3 Online]  [⚠️ 5 Unread]  [🔄 Refresh] │
└─────────────────────────────────────────────────────────────┘
```

### Split Screen Layout
```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│  USER LIST (Left)          │  CHAT PANEL (Right)            │
│                            │                                 │
│  ┌──────────────────────┐ │  ┌──────────────────────────┐  │
│  │  [🔍 Search users]   │ │  │  [👤] John Doe           │  │
│  └──────────────────────┘ │  │      john@example.com    │  │
│                            │  └──────────────────────────┘  │
│  ┌──────────────────────┐ │                                 │
│  │  [JD] John Doe    [3]│ │  ┌──────────────────────────┐  │
│  │  ● Online            │ │  │  John Doe                 │  │
│  │  I need help...      │ │  │  Hello, I need help       │  │
│  │  2 min ago           │ │  │  10:30 AM                 │  │
│  └──────────────────────┘ │  └──────────────────────────┘  │
│                            │                                 │
│  ┌──────────────────────┐ │  ┌──────────────────────────┐  │
│  │  [JS] Jane Smith     │ │  │  Sure! How can I help?   │  │
│  │  ○ Offline           │ │  │  10:31 AM            ✓✓  │  │
│  │  Thank you!          │ │  └──────────────────────────┘  │
│  │  15 min ago          │ │                                 │
│  └──────────────────────┘ │  ┌──────────────────────────┐  │
│                            │  │  John Doe                 │  │
│  ┌──────────────────────┐ │  │  It's about withdrawal   │  │
│  │  [MJ] Mike Johnson[1]│ │  │  10:32 AM                 │  │
│  │  ● Online            │ │  └──────────────────────────┘  │
│  │  My recharge...      │ │                                 │
│  │  1 hour ago          │ │  ┌──────────────────────────┐  │
│  └──────────────────────┘ │  │  ● ● ●  (typing...)      │  │
│                            │  └──────────────────────────┘  │
│  ┌──────────────────────┐ │                                 │
│  │  [SW] Sarah Williams │ │  ┌──────────────────────────┐  │
│  │  ○ Offline           │ │  │  [Type message...]  [Send]│  │
│  │  How do I upgrade?   │ │  └──────────────────────────┘  │
│  │  2 hours ago         │ │                                 │
│  └──────────────────────┘ │                                 │
│                            │                                 │
└─────────────────────────────────────────────────────────────┘
```

### User List Item (Detailed)
```
┌──────────────────────────────────────┐
│  [JD]  John Doe              [3]     │  ← Avatar, Name, Unread count
│  ●     Online                        │  ← Online status (green dot)
│  john@example.com                    │  ← Email
│  I need help with my withdrawal      │  ← Last message preview
│  2 min ago                           │  ← Timestamp
└──────────────────────────────────────┘
```

### Empty State (No Users)
```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│                         💬                                   │
│                                                              │
│                  No conversations yet                        │
│                                                              │
│         Users will appear here when they send messages      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Empty State (No User Selected)
```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│                         💬                                   │
│                                                              │
│              No conversation selected                        │
│                                                              │
│         Select a user from the list to start chatting       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 Color Scheme

### User Messages (Own)
```
┌──────────────────────────────────────┐
│  Purple to Blue Gradient             │
│  Background: #8B5CF6 → #3B82F6      │
│  Text: White                         │
│  Shadow: Soft                        │
└──────────────────────────────────────┘
```

### Admin/Support Messages (Received)
```
┌──────────────────────────────────────┐
│  White Background                    │
│  Background: #FFFFFF                 │
│  Text: Gray-900                      │
│  Border: Gray-200                    │
│  Shadow: Soft                        │
└──────────────────────────────────────┘
```

### Status Indicators
```
● Green   - Online
○ Gray    - Offline
🔵 Blue   - Away
```

### Badges
```
[Connected ✓]     - Green badge
[Connecting...]   - Gray badge
[3 Online]        - Blue badge
[5 Unread]        - Yellow/Orange badge
```

---

## 📱 Mobile View (User Widget)

```
┌─────────────────────────┐
│  [💬] Customer Support  │
│       ● Admin Online    │
│  [Connected ✓]          │
├─────────────────────────┤
│                         │
│  ┌───────────────────┐ │
│  │ Support           │ │
│  │ Hello! How can I  │ │
│  │ help you?         │ │
│  │ 10:30 AM          │ │
│  └───────────────────┘ │
│                         │
│      ┌───────────────┐ │
│      │ I need help   │ │
│      │ 10:31 AM  ✓✓  │ │
│      └───────────────┘ │
│                         │
│  ┌───────────────────┐ │
│  │ ● ● ●             │ │
│  └───────────────────┘ │
│                         │
├─────────────────────────┤
│ [🖼️] [Type message...] │
│                  [Send] │
├─────────────────────────┤
│  [Home] [Service] [User]│
└─────────────────────────┘
```

---

## 🎭 Animations

### Typing Indicator
```
● ● ●  →  ● ● ●  →  ● ● ●
↑         ↑         ↑
Bounce    Bounce    Bounce
(0.0s)    (0.2s)    (0.4s)
```

### Message Appear
```
Fade in + Slide up
Opacity: 0 → 1
Transform: translateY(10px) → translateY(0)
Duration: 300ms
```

### Connection Status
```
Connecting... → Connected ✓
Gray badge   → Green badge
Pulse effect
```

### Scroll Animation
```
Auto-scroll to bottom
Smooth behavior
Duration: 500ms
```

---

## 🔔 Notifications (Toast)

### Success
```
┌─────────────────────────────────────┐
│  ✓  Message sent successfully       │
└─────────────────────────────────────┘
Green background, white text
```

### Info
```
┌─────────────────────────────────────┐
│  👨‍💼  Admin John is now online       │
└─────────────────────────────────────┘
Blue background, white text
```

### Error
```
┌─────────────────────────────────────┐
│  ✗  Failed to send message          │
└─────────────────────────────────────┘
Red background, white text
```

### New Message
```
┌─────────────────────────────────────┐
│  💬  New message from Support       │
└─────────────────────────────────────┘
Purple background, white text
```

---

## 🎯 Interactive Elements

### Buttons

**Primary (Send)**
```
┌──────────┐
│  Send →  │  ← Purple gradient, white text
└──────────┘
Hover: Slightly darker
Active: Scale down slightly
```

**Secondary (Refresh)**
```
┌──────────┐
│  🔄 Refresh │  ← White background, gray border
└──────────┘
Hover: Gray background
Active: Darker gray
```

**Icon Button (Image Upload)**
```
┌────┐
│ 🖼️ │  ← Transparent, gray icon
└────┘
Hover: Light gray background
Active: Darker gray background
```

### Input Fields

**Message Input**
```
┌─────────────────────────────────────┐
│  Type your message...               │
└─────────────────────────────────────┘
Border: Gray-300
Focus: Purple ring (2px)
```

**Search Input**
```
┌─────────────────────────────────────┐
│  🔍  Search users...                │
└─────────────────────────────────────┘
Border: Gray-300
Focus: Purple ring (2px)
Icon: Gray-400
```

---

## 📊 Loading States

### Page Loading
```
┌─────────────────────────────────────┐
│                                     │
│           ⟳ (spinning)              │
│                                     │
│         Loading chat...             │
│                                     │
└─────────────────────────────────────┘
```

### Messages Loading
```
┌─────────────────────────────────────┐
│                                     │
│           ⟳ (spinning)              │
│                                     │
└─────────────────────────────────────┘
```

### Image Uploading
```
┌──────────┐
│  ⟳ (spin)│  ← Inside Send button
└──────────┘
```

---

## 🎨 Design Principles

### Spacing
- Padding: 12px - 16px for cards
- Gap: 8px - 12px between elements
- Margin: 16px - 24px for sections

### Typography
- Headers: 24px - 32px, Bold
- Body: 14px - 16px, Regular
- Small: 12px - 14px, Regular
- Timestamps: 12px, Gray-500

### Shadows
- Cards: 0 1px 3px rgba(0,0,0,0.1)
- Hover: 0 4px 6px rgba(0,0,0,0.1)
- Active: 0 2px 4px rgba(0,0,0,0.1)

### Borders
- Default: 1px solid #E5E7EB
- Focus: 2px solid #8B5CF6
- Radius: 8px - 12px

### Transitions
- Duration: 150ms - 300ms
- Easing: ease-in-out
- Properties: all, background, transform

---

## 🌈 Accessibility

### Color Contrast
- Text on white: 4.5:1 minimum
- Text on purple: 4.5:1 minimum
- Icons: 3:1 minimum

### Focus States
- Visible focus ring (2px purple)
- Keyboard navigation support
- Tab order logical

### Screen Readers
- Semantic HTML
- ARIA labels where needed
- Alt text for images
- Status announcements

---

## 📱 Responsive Breakpoints

### Desktop (1920px+)
- Full split-screen layout
- User list: 320px width
- Chat panel: Remaining width

### Laptop (1366px - 1919px)
- Split-screen layout
- User list: 280px width
- Chat panel: Remaining width

### Tablet (768px - 1365px)
- Stacked layout
- User list: Full width
- Chat panel: Full width (toggle)

### Mobile (< 768px)
- Single column
- Bottom navigation
- Full-width messages
- Compact header

---

This UI design provides:
✅ Clean, modern interface
✅ Intuitive user experience
✅ Clear visual hierarchy
✅ Consistent design language
✅ Responsive across devices
✅ Accessible to all users
✅ Professional appearance
✅ Smooth animations
✅ Clear feedback
✅ Easy navigation
