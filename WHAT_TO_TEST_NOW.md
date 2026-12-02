# What to Test Now - Phase 5 Option C

**Last Updated**: November 27, 2026  
**Phase**: 5 Option C - User & System Management  
**Status**: Implementation Complete, Testing Required

---

## 🚀 Quick Start

### 1. Prerequisites
```
✅ XAMPP running
✅ MySQL database: gasoline_station_db
✅ Backend: http://localhost/ron-gasstation/backend
✅ Frontend: http://localhost:5173
```

### 2. Database Preparation
If you haven't already, run Phase 4 database alter query:
1. Open phpMyAdmin
2. Go to: `gasoline_station_db`
3. Click: `SQL` tab
4. Paste: Content of `database/phase4_alter.sql`
5. Click: `Go`

### 3. Clear Browser Cache
1. Press: `Ctrl + Shift + Delete`
2. Select: All time
3. Check: Cookies and cached images
4. Click: Clear

### 4. Login
- **Email**: admin@gasstation.com
- **Password**: password123

---

## 📋 Test Scenarios

### Test Session 1: User Management (15 minutes)

#### Test 1.1 - Load Users Page
```
1. Click left sidebar → Users
2. EXPECT: Users page loads with existing users
3. EXPECT: Statistics cards show (Total, Active, Inactive, Admin)
4. EXPECT: Search bar and filter dropdowns visible
5. EXPECT: User table displays with columns (Name, Email, Phone, Role, Status, Actions)
6. VERIFY: No console errors (F12)
```

#### Test 1.2 - Search Users
```
1. In search box, type: "admin"
2. EXPECT: Table filters to show only users matching "admin"
3. Clear search box
4. EXPECT: All users appear again
5. Try: Search by email (e.g., "manager")
6. EXPECT: Results update correctly
```

#### Test 1.3 - Filter by Role
```
1. Click: Role dropdown
2. Select: "Manager"
3. EXPECT: Table shows only Manager role users
4. Select: "Cashier"
5. EXPECT: Table shows only Cashier role users
6. Select: "All Roles"
7. EXPECT: All users reappear
```

#### Test 1.4 - Filter by Status
```
1. Click: Status dropdown
2. Select: "Active"
3. EXPECT: Table shows only active users
4. Select: "Inactive"
5. EXPECT: Table shows only inactive users
6. Select: "All Status"
7. EXPECT: All users reappear
```

#### Test 1.5 - Create New User
```
1. Click: + Add New User button
2. Modal appears with form
3. Fill in:
   - First Name: John
   - Last Name: Smith
   - Email: john.smith@example.com
   - Phone: 09123456789
   - Role: Select Cashier
   - Status: Active
4. Click: Save User button
5. EXPECT: Success message
6. EXPECT: Modal closes
7. EXPECT: New user appears in table
8. VERIFY: Statistics updated (Active count +1)
```

#### Test 1.6 - Edit User
```
1. Find any user in table
2. Click: Edit button
3. Modal opens with user data pre-filled
4. Change: First name to "Jane"
5. Click: Save User button
6. EXPECT: Success message
7. EXPECT: Modal closes
8. VERIFY: Table shows updated name
```

#### Test 1.7 - Reset Password
```
1. Find any user (not yourself!)
2. Click: Reset button
3. Modal opens for password reset
4. Enter: NewTestPassword123
5. Click: Reset Password button
6. EXPECT: Success message
7. EXPECT: Modal closes
8. NOTE: User can now login with new password
```

#### Test 1.8 - Deactivate User
```
1. Find active user (create test user if needed)
2. Click: Deactivate button
3. EXPECT: Confirmation alert
4. Click: OK
5. EXPECT: Success message
6. VERIFY: User status changed to Inactive in table
7. VERIFY: Deactivate button gone, Edit/Reset still visible
8. NOTE: User status is now Inactive
```

#### Test 1.9 - Verify Statistics
```
1. Create 2-3 new users
2. Deactivate 1 user
3. EXPECT: Total Users card updated
4. EXPECT: Active Users card decreased
5. EXPECT: Inactive Users card increased
6. VERIFY: Math is correct (Total = Active + Inactive)
```

---

### Test Session 2: System Settings (20 minutes)

#### Test 2.1 - Load Settings Page
```
1. Click left sidebar → Settings
2. EXPECT: Settings page loads
3. EXPECT: 5 tabs visible (General, Business, Receipt, Loyalty, Audit Logs)
4. EXPECT: General tab active by default
5. EXPECT: Form fields populated with current values
6. VERIFY: No console errors (F12)
```

#### Test 2.2 - General Settings
```
1. In General tab:
   - Change: App Name to "My Gas Station v2"
   - Change: Timezone to "America/New_York"
   - Change: Currency to "USD"
   - Change: Auto Logout to "60"
   - Maintenance Mode: "off"
2. Click: Save General Settings button
3. EXPECT: Success message appears
4. VERIFY: Settings saved
5. Reload page (F5)
6. EXPECT: Changes persist
```

#### Test 2.3 - Business Settings
```
1. Click: Business tab
2. Fill in:
   - Business Name: Ron's Gas Station
   - Address: 123 Main St, Metro Manila
   - Phone: 02-123-4567
   - Email: info@rongasstation.com
   - Registration #: REG-2026-001
   - Tax ID: TIN-123-456-789
3. Click: Save Business Settings button
4. EXPECT: Success message
5. Reload page (F5)
6. EXPECT: Changes persist
```

#### Test 2.4 - Receipt Settings
```
1. Click: Receipt tab
2. Fill in:
   - Receipt Header: "Welcome to Ron's Gas Station"
   - Receipt Footer: "Thank you for your purchase!"
   - Print Width: "80"
   - Show Loyalty Points: "Yes"
   - Show Tax Breakdown: "Yes"
3. Click: Save Receipt Settings button
4. EXPECT: Success message
5. VERIFY: Changes saved
```

#### Test 2.5 - Loyalty Settings
```
1. Click: Loyalty tab
2. Set:
   - Loyalty Enabled: "Yes"
   - Points per Peso: "1.5"
   - Minimum Purchase: "500"
   - Points Expiry: "365"
3. Click: Save Loyalty Settings button
4. EXPECT: Success message
5. Reload page (F5)
6. EXPECT: Changes persist
```

#### Test 2.6 - View Audit Logs
```
1. Click: Audit Logs tab
2. EXPECT: Table displays recent system activities
3. EXPECT: Columns show (Date/Time, User, Action, Description, Table)
4. EXPECT: Latest activities from your testing appear
5. VERIFY: Timestamps are recent
6. NOTE: Each setting change you made should appear here
```

#### Test 2.7 - Create Database Backup
```
1. In Audit Logs tab:
2. Click: Create Database Backup button
3. EXPECT: Confirmation alert
4. Click: OK
5. EXPECT: Success message with backup info
6. EXPECT: Filename displayed (e.g., backup_2026-11-27_14-30-45.sql)
7. EXPECT: File size shown (e.g., 2.00 MB)
8. NOTE: Backup file created in backend/database/backups/
```

---

### Test Session 3: Cross-Feature Testing (10 minutes)

#### Test 3.1 - User + Settings Integration
```
1. Create new user with specific role
2. In Settings, enable loyalty program
3. Go back to Users page
4. EXPECT: New user still visible in list
5. VERIFY: Can still search/filter normally
```

#### Test 3.2 - Audit Log Verification
```
1. Create a new user
2. Go to Settings → Audit Logs tab
3. EXPECT: Create user action appears in log
4. Edit a setting
5. EXPECT: Setting change appears in log
6. Create a backup
7. EXPECT: Backup action appears in log
```

#### Test 3.3 - Non-Admin Access
```
1. Logout (top right menu → Logout)
2. Login as: manager@gasstation.com / password123
3. Try: Navigate to /users in address bar
4. EXPECT: Redirected or see "unauthorized" message
5. Try: Navigate to /settings in address bar
6. EXPECT: Redirected or see "unauthorized" message
7. NOTE: These pages should be Admin-only
8. Logout and login as admin again
```

---

### Test Session 4: Error Handling (10 minutes)

#### Test 4.1 - Form Validation
```
1. Users page → Click + Add New User
2. Leave all fields empty
3. Click: Save User
4. EXPECT: Browser shows validation errors
5. Fill: First name only
6. Click: Save User
7. EXPECT: Validation error (more fields required)
```

#### Test 4.2 - Duplicate Email
```
1. Users page → Click + Add New User
2. Use existing email (e.g., admin@gasstation.com)
3. Click: Save User
4. EXPECT: Error message about duplicate email
```

#### Test 4.3 - Invalid Input
```
1. Settings page → General tab
2. Change: Auto Logout to "-5"
3. Try: Save
4. EXPECT: Either saved or validation error
5. NOTE: Check if system handles negative values
```

#### Test 4.4 - Network Error Simulation
```
1. Users page
2. Open F12 (Developer Tools)
3. Click: Network tab
4. Throttle: Set to "Offline"
5. Click: Search for user
6. EXPECT: Error message (network unavailable)
7. Throttle: Back to "No throttling"
```

---

### Test Session 5: UI/UX Testing (10 minutes)

#### Test 5.1 - Dark Mode
```
1. Toggle dark mode (usually top right of sidebar)
2. Users page should be dark
3. Settings page should be dark
4. EXPECT: Text readable
5. EXPECT: Buttons visible
6. EXPECT: Tables readable
7. Try: Modals in dark mode
8. EXPECT: Good contrast
```

#### Test 5.2 - Responsive Design
```
1. Users page
2. Open F12 (Developer Tools)
3. Click: Toggle Device Toolbar
4. Set: iPhone 12 (mobile view)
5. EXPECT: Page responsive
6. EXPECT: Table scrollable
7. EXPECT: Buttons accessible
8. Try: iPad view
9. EXPECT: Good tablet layout
```

#### Test 5.3 - Loading States
```
1. Users page
2. Open F12 → Network tab
3. Throttle: Set to "Slow 3G"
4. Click: Search or filter
5. EXPECT: Loading message/spinner appears
6. WAIT: Results load
7. EXPECT: Loading disappears
8. VERIFY: Results display correctly
```

#### Test 5.4 - Modal Behavior
```
1. Users page → Click + Add New User
2. Modal appears
3. Try: Clicking outside modal
4. EXPECT: Either closes or stays (design choice)
5. Click: Cancel button
6. EXPECT: Modal closes
7. Click: + Add New User again
8. EXPECT: Form is empty (reset)
```

---

## 📊 Expected Results Summary

| Feature | Expected Result | Status |
|---------|-----------------|--------|
| Users page loads | ✅ Shows existing users | Test 1.1 |
| Search works | ✅ Filters by name/email | Test 1.2 |
| Filter by role | ✅ Shows selected role only | Test 1.3 |
| Filter by status | ✅ Shows active/inactive | Test 1.4 |
| Create user | ✅ User added to list | Test 1.5 |
| Edit user | ✅ Changes persisted | Test 1.6 |
| Reset password | ✅ Password changed | Test 1.7 |
| Deactivate user | ✅ Status updated | Test 1.8 |
| Settings load | ✅ All tabs visible | Test 2.1 |
| Save general | ✅ Settings persist | Test 2.2 |
| Save business | ✅ Info saved | Test 2.3 |
| Save receipt | ✅ Settings persist | Test 2.4 |
| Save loyalty | ✅ Settings persist | Test 2.5 |
| Audit logs | ✅ Shows recent activity | Test 2.6 |
| Backup db | ✅ Backup created | Test 2.7 |
| Dark mode | ✅ Full theme support | Test 5.1 |
| Mobile responsive | ✅ Adapts to screen | Test 5.2 |

---

## 🐛 If Something Breaks

### Users Page Not Loading
```
1. Clear cache: Ctrl+Shift+Delete
2. Reload: F5
3. Check console: F12 → Console
4. Look for: Red error messages
5. If JWT error: Try logout/login
6. If 404: Backend not running
7. If CORS: Check backend/config/cors.php
```

### Settings Not Saving
```
1. Check browser console (F12)
2. Check network tab (F12 → Network)
3. Look for: 500 or 400 error
4. Check backend logs if available
5. Try: Smaller change (1 field at a time)
6. Try: Different setting first
```

### Audit Logs Not Showing
```
1. Perform action (create user)
2. Wait 2-3 seconds
3. Reload page (F5)
4. Logs should appear
5. If still empty, check network tab
6. If error, check backend logs
```

### Backup Fails
```
1. Ensure mysqldump in system PATH
2. Check XAMPP MySQL is running
3. Verify database credentials
4. Check backend/database/backups/ folder exists
5. Check folder permissions (should be writable)
6. Try: Running backup from command line
```

---

## ✅ Sign-Off Checklist

When all tests pass:
- [ ] All user management features working
- [ ] All settings features working
- [ ] Audit logs recording activities
- [ ] Database backup creating files
- [ ] Dark mode functional
- [ ] Mobile responsive
- [ ] No console errors
- [ ] All validation working
- [ ] Non-admins cannot access
- [ ] Ready for Phase 5 Option D

---

## 📞 Quick Reference

### Admin Login
```
Email: admin@gasstation.com
Password: password123
```

### Database Alter Query
If database not updated:
```
File: database/phase4_alter.sql
Run in: phpMyAdmin SQL tab
```

### Test User Creation
```
Name: John Doe
Email: john@example.com
Phone: 09123456789
Role: Cashier
Status: Active
```

### Test Settings
```
App Name: Test Gas Station
Currency: PHP
Timezone: Asia/Manila
Maintenance: Off
```

---

## 🎯 Success Criteria

**Phase 5 Option C is successfully tested when:**
1. ✅ All user management operations work
2. ✅ All settings update and persist
3. ✅ Audit logs record all activities
4. ✅ Database backups create successfully
5. ✅ No errors in browser console
6. ✅ UI responsive on all devices
7. ✅ Dark mode fully functional
8. ✅ Authorization working correctly
9. ✅ All forms validate inputs
10. ✅ No broken features from previous phases

---

**Next Step**: After testing Phase 5 Option C, proceed to Phase 5 Option D (Cashier Shift Management)

**Estimated Testing Time**: 60-75 minutes total  
**Expected Result**: Full system ready for next phase ✅
