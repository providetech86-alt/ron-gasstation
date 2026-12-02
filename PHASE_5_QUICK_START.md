# Phase 5 Option C - Quick Start Guide

## ⚡ 5-Minute Setup

### Step 1: Verify Database
Make sure Phase 4 database alter query was run. If not:
1. Open phpMyAdmin
2. Go to: `gasoline_station_db`
3. Click: `SQL` tab
4. Paste content from: `database/phase4_alter.sql`
5. Click: `Go`

### Step 2: Check Backend Running
```
Backend URL: http://localhost/ron-gasstation/backend
Frontend URL: http://localhost:5173
```

### Step 3: Clear Browser Cache
- Press: `Ctrl + Shift + Delete`
- Clear: All time / All cookies and cached images
- Click: Clear

### Step 4: Login as Admin
- **Email**: `admin@gasstation.com`
- **Password**: `password123`

### Step 5: Navigate to New Pages
In left sidebar under "System":
- Click: **Users** → Manage system users
- Click: **Settings** → Configure system

---

## 🎯 What to Test

### Users Page
1. ✅ See user statistics (Total, Active, Inactive, Admin)
2. ✅ Search for users
3. ✅ Filter by role
4. ✅ Create new user (click + Add New User)
5. ✅ Edit user (click Edit button)
6. ✅ Reset password (click Reset button)
7. ✅ Deactivate user (click Deactivate button)

### System Settings Page
1. ✅ **General Tab**: Change app name, timezone, currency
2. ✅ **Business Tab**: Enter business information
3. ✅ **Receipt Tab**: Configure receipt header/footer
4. ✅ **Loyalty Tab**: Adjust loyalty points settings
5. ✅ **Audit Logs Tab**: View system activities, create backup

---

## 📋 Test Cases

### Test 1: Create New User
```
1. Click: Users menu
2. Click: + Add New User button
3. Fill in:
   - First Name: John
   - Last Name: Doe
   - Email: john@example.com
   - Phone: 09123456789
   - Role: Select Cashier
   - Status: Active
4. Click: Save User
5. Verify: User appears in table
```

### Test 2: Reset User Password
```
1. Click: Users menu
2. Find user to reset
3. Click: Reset button
4. Enter new password: NewPassword123
5. Click: Reset Password
6. Verify: Success message appears
```

### Test 3: Save General Settings
```
1. Click: Settings menu
2. Change: App Name to "My Gas Station"
3. Change: Currency to USD
4. Click: Save General Settings
5. Verify: Success message appears
```

### Test 4: Create Database Backup
```
1. Click: Settings menu
2. Click: Audit Logs tab
3. Click: Create Database Backup button
4. Click: OK in confirmation dialog
5. Verify: Success message with backup file size
```

---

## ✨ Features at a Glance

### Users Management
- 👥 View all system users
- 🔍 Search and filter users
- ➕ Create new users
- ✏️ Edit user information
- 🔑 Reset user passwords
- 🚫 Deactivate user accounts
- 📊 User statistics dashboard

### System Settings
- ⚙️ General application settings
- 🏢 Business information
- 🧾 Receipt customization
- 💎 Loyalty program settings
- 📋 Audit log viewing
- 💾 Database backups

---

## 🆘 Common Issues

### Users page shows "Failed to fetch users"
**Solution**: 
- Verify backend is running
- Check browser console (F12) for errors
- Try clearing cache (Ctrl+Shift+Delete)
- Reload page (F5)

### Settings don't save
**Solution**:
- Check if you're logged in as Admin
- Verify network tab in F12 shows 200 status
- Check for error message on page

### "Only administrators can..." error
**Solution**:
- Must be logged in as Admin
- Use: admin@gasstation.com / password123

### Database backup fails
**Solution**:
- Ensure XAMPP MySQL is running
- Check if mysqldump exists in system
- Verify database credentials

---

## 🔄 Navigation

### From Dashboard
1. Left sidebar → Look for **System** section
2. Click **Users** or **Settings**

### Browser Back
- Use browser back button to return to previous page
- Or click menu items again

### Tab Navigation
In System Settings:
- Click tab names to switch between sections
- Each tab saves independently

---

## 📞 Quick Reference

### Admin Login
```
Email: admin@gasstation.com
Password: password123
```

### Key Pages
- Users: `/users`
- Settings: `/settings`
- Audit Logs: Included in Settings page

### Database Tables
- `users` - User accounts
- `system_settings` - Configuration
- `audit_logs` - Activity history

---

## ✅ Success Indicators

You'll know Phase 5 Option C is working when:
- ✅ Users page loads with existing users
- ✅ Can create a new user
- ✅ Settings page has 5 tabs
- ✅ Can save settings successfully
- ✅ Audit logs show recent activities
- ✅ Can create database backup
- ✅ All pages have dark mode support
- ✅ No errors in browser console (F12)

---

## 📚 Documentation

For detailed information:
- **Full Docs**: PHASE_5_USER_MANAGEMENT_COMPLETE.md
- **API Docs**: API_DOCUMENTATION.md
- **Previous Phases**: PHASE_4_LOYALTY_COMPLETE.md

---

## 🚀 Next Steps

After testing Phase 5 Option C:
1. ✅ Verify all tests pass
2. ✅ Check database backup works
3. 👉 Ready for Phase 5 Option D (Cashier Shift Management)

**Estimated Time to Test**: 10-15 minutes

---

**Last Updated**: November 27, 2026
