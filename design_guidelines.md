# Community Service Volunteer Tracker - Design Guidelines

## Architecture

### Authentication
**Required:** Email/password auth with optional Google Sign-In
- **Signup:** Collect Full Name, Email, Phone, Organization/College affiliation
- Include Privacy Policy & Terms of Service links (placeholders)
- **Account:** Settings screen with Log Out & Delete Account (requires double confirmation)

### Navigation
**Tab-Based (5 tabs):**
1. Home/Dashboard - Progress overview
2. Activities - Browse opportunities
3. Log Hours - Submit entries
4. Reports - Analytics
5. Profile - Info & achievements

Each tab uses stack navigator for nested screens.

## Design System

### Colors
- **Primary:** #2563EB (Deep Blue)
- **Secondary:** #14B8A6 (Teal)
- **Accent:** #F59E0B (Amber)
- **Success:** #10B981 | **Warning:** #F97316 | **Error:** #EF4444
- **Background:** #F9FAFB | **Surface:** #FFFFFF
- **Text:** Primary #111827, Secondary #6B7280, Muted #9CA3AF

### Typography (SF Pro/Roboto)
- **h1:** 28px Bold | **h2:** 24px SemiBold | **h3:** 20px SemiBold
- **body:** 16px Regular | **bodySecondary:** 14px | **caption:** 12px

### Spacing
xs: 4px | sm: 8px | md: 16px | lg: 24px | xl: 32px | xxl: 48px

### Components

**Buttons:**
- Primary: Full color bg, white text, 48px height, 12px radius
- Secondary: Transparent, primary border/text
- Press feedback: 0.7 opacity

**Cards:**
- Surface bg, 12px radius, Spacing.md padding
- Shadow: {width: 0, height: 2}, opacity 0.08, radius 4

**Status Badges:**
- 4px radius, 4px horizontal/2px vertical padding
- Caption SemiBold, color-coded by status

**Inputs:**
- 48px height, 1px Light Gray border, 8px radius
- Focus: Primary border | Error: Red border + message
- Label above (bodySecondary)

**Progress Bars:**
- 8px height, Light Gray bg, Primary/Accent fill, rounded ends

### Accessibility
- Min touch target: 44x44px
- WCAG AA contrast (4.5:1)
- Screen reader labels on all interactive elements
- Logical tab order
- Announce errors & form validation

## Screen Specifications

### 1. Dashboard
**Header:** Transparent, "Dashboard" title, notification bell (right)

**Layout:** ScrollView with safe area insets (top: headerHeight + xl, bottom: tabBarHeight + xl)

**Sections (vertical, lg spacing):**
1. **Welcome Card:** "Welcome back, [Name]" - gradient (primary→secondary), 12px radius
2. **Service Hours Summary:** Large number, circular progress to next milestone
3. **Quick Stats Row:** 2 cards - Activities Count | Pending Approvals
4. **Monthly Goal:** Animated progress bar, X/Y hours label
5. **Upcoming Activities:** Horizontal scroll cards (name, date, location icon) + "View All" link

**Card Style:** White bg, shadow (0,2,0.08,4)

### 2. Profile
**Header:** "Profile" title, "Edit" button (right)

**Layout:** ScrollView (top: xl, bottom: tabBarHeight + xl)

**Sections:**
1. **Header:** Centered 80px avatar, name (h2), email/phone (body, muted)
2. **Achievements:** Horizontal scroll of 60px badges (bronze/silver/gold), tap for modal details
3. **Service Summary:** Total Hours, Activities, Member Since
4. **Recent Activities:** List with name/date/hours + "View All"
5. **Account Actions:** Settings button

**Edit Profile Modal:**
- Full-screen, Cancel/Save buttons
- Form: name, email, phone
- Fixed bottom Submit, loading state

### 3. Activities
**Header:** "Activities" title, search bar below, filter icon (right)

**Layout:** FlatList (top: xl, bottom: tabBarHeight + xl)

**Activity Cards (md spacing):**
- Name (h3 bold), date/time (calendar icon), location (pin icon)
- Description (2 lines truncated)
- Status badge: Open/Full/Enrolled
- Enroll/Details button
- White bg, 8px radius, shadow

**Empty State:** Calendar icon, "No activities available"

**Details Screen:**
- Hero image/color block, name (h1), full description
- Details: Date, Time, Location, Organizer, Requirements
- Fixed bottom "Enroll Now" button (bottom: insets.bottom + xl, shadowed)

**Filter Modal:** Date range, Location, Activity type | Apply/Clear buttons

### 4. Log Hours
**Header:** "Log Hours" title

**Layout:** Scrollable form (top: xl, bottom: tabBarHeight + xl)

**Form:**
1. Activity dropdown (enrolled activities only)
2. Hours input (numeric, helper: "decimal format, e.g., 2.5")
3. Date picker (default: today)
4. Notes (multiline, optional, placeholder: "Describe your contribution...")
5. Submit button (full-width, primary, loading state)

**Below Form:**
- "Recent Submissions" list with status badges (Pending: yellow, Approved: green, Rejected: red + "View Reason")

**Feedback:** Success toast: "Service hours submitted for approval!" | Inline validation errors

### 5. Reports
**Header:** "Reports" title, download/share icon (right)

**Layout:** ScrollView (top: xl, bottom: tabBarHeight + xl)

**Sections:**
1. **Time Selector:** Segmented control - Weekly/Monthly/All Time
2. **Hours Chart:** Bar/line graph (Y: Hours, X: Time), accent colors
3. **Activity Breakdown:** Hours by type with progress bars
4. **Certificate Eligibility:** Green/gray status, progress to next level, requirements checklist, "Download" button (if eligible)
5. **Milestones:** Timeline view (achieved vs. future in muted)

**Certificate Modal:** Full-screen, name/hours/dates, Download/Share buttons

## Interaction Patterns
- Pull-to-refresh on lists
- Skeleton loading states
- Optimistic UI (e.g., enrollment)
- Confirmation for destructive actions
- Toast notifications (success/error)
- Haptic feedback (iOS)

## Assets
- **Icons:** Feather icons (@expo/vector-icons)
- **Badges:** 5 designs (Bronze, Silver, Gold, Platinum, Diamond)
- **Illustrations:** Empty states (activities, no data)

**Safe Area Management:** All screens account for header/tab bar heights + platform insets using appropriate spacing (xl standard).