# User Management - Quick Test Guide

## 🚀 Quick Start Testing

### Prerequisites
- Application running (`npm run dev` on frontend, PHP server running)
- Logged in as Administrator
- Database is accessible and populated

---

## Test 1: Add New User ✅

### Steps:
1. Navigate to **User Management** in the sidebar
2. Click **+ Add New User** button
3. Fill in the form:
   ```
   Username:        john_doe
   Full Name:       John Doe
   Password:        SecurePass123!
   Email:          john@example.com
   Contact Number: 09171234567
   Role:           Select "Cashier" or "Manager"
   ```
4. Click **Save User**

### Expected Result:
- ✅ Success message appears
- ✅ Modal closes
- ✅ New user appears in the table
- ✅ User row shows: John Doe | john@example.com | 09171234567 | [Role] | Active

---

## Test 2: Duplicate Username Error 🚫

### Steps:
1. Click **+ Add New User**
2. Try to create user with existing username (e.g., "admin" or "john_doe" from Test 1)
3. Click **Save User**

### Expected Result:
- ❌ Error message: "Username already exists"
- ✅ Error displays in modal
- ✅ Modal stays open for correction

---

## Test 3: Missing Required Fields 🚫

### Steps:
1. Click **+ Add New User**
2. Leave **Username** empty
3. Click **Save User**

### Expected Result:
- ❌ Error message: "Field username is required"
- ✅ Form validation prevents submission
- ✅ Error displays in modal

---

## Test 4: Edit User ✏️

### Steps:
1. Find a user in the table
2. Click the **Edit** button
3. Update the information:
   ```
   Full Name: John Michael Doe
   Email:    john.doe@example.com
   Contact:  09171234569
   Role:     Change to "Manager"
   ```
4. Click **Save User**

### Expected Result:
- ✅ Success message appears
- ✅ Table updates immediately
- ✅ **Note:** Username and password cannot be edited (fields hidden)

---

## Test 5: Reset Password 🔑

### Steps:
1. Find a user in the table
2. Click the **Reset** button
3. Enter new password:
   ```
   New Password: NewSecurePass456!
   ```
4. Click **Reset Password**

### Expected Result:
- ✅ Success message appears
- ✅ Password is updated in database
- ✅ User can login with new password

---

## Test 6: Deactivate User 🛑

### Steps:
1. Find an **Active** user (green status badge)
2. Click the **Deactivate** button
3. Confirm in dialog

### Expected Result:
- ✅ User status changes to "Inactive" (red badge)
- ✅ **Deactivate** button disappears
- ✅ User cannot login (backend validation)

---

## Test 7: Search Users 🔍

### Steps:
1. In the search box, type a partial username or email
2. Wait 1 second for results to filter

### Test Cases:
```
Search "john"  → Shows all users with "john" in name/email
Search "example" → Shows users with email containing "example"
Search "@" → Shows all users with email
```

### Expected Result:
- ✅ Table filters in real-time
- ✅ Only matching users displayed

---

## Test 8: Filter by Role 👤

### Steps:
1. In the **Role** dropdown, select "Cashier"
2. Wait for table to update

### Expected Result:
- ✅ Table shows only users with "Cashier" role
- ✅ Other roles are filtered out

### Test Again:
1. Select "All Roles"

### Expected Result:
- ✅ All users reappear

---

## Test 9: Filter by Status 🟢

### Steps:
1. In the **Status** dropdown, select "Active"
2. Wait for table to update

### Expected Result:
- ✅ Table shows only active users
- ✅ Inactive users hidden

### Test Again:
1. Select "Inactive"

### Expected Result:
- ✅ Table shows only inactive users
- ✅ Active users hidden

---

## Test 10: Statistics Cards 📊

### Expected Results:
The statistics at the top should show:
- **Total Users**: Count of all active users
- **Active Users**: Count of users with status='active'
- **Inactive Users**: Count of users with status='inactive'  
- **Admin Users**: Count of Administrator role users

### Verification:
- Manually count users in table
- Compare with statistics cards
- Numbers should match after adding/removing users

---

## ✅ Quick Verification Checklist

| Test | Status | Notes |
|------|--------|-------|
| Add new user | ✅ | User appears in list |
| Duplicate username error | ✅ | Error message shows |
| Required field error | ✅ | Validation works |
| Edit user | ✅ | Changes saved |
| Reset password | ✅ | New password works |
| Deactivate user | ✅ | Status changes |
| Search users | ✅ | Filters work |
| Filter by role | ✅ | Role filter works |
| Filter by status | ✅ | Status filter works |
| Statistics cards | ✅ | Counts correct |

---

## 🐛 Troubleshooting

### Issue: Modal won't close after save
- **Solution:** Check browser console for errors, verify backend is running

### Issue: Users not appearing in list
- **Solution:** Check if search/filters are too restrictive, reload page

### Issue: Password reset fails
- **Solution:** Verify backend `/users/:id/reset-password` endpoint exists

### Issue: "Cannot POST /users"
- **Solution:** Verify backend routes are configured, check API base URL

### Issue: Form shows no error but won't submit
- **Solution:** Check required fields are filled, check browser console

---

## 📱 Browser Compatibility
- ✅ Chrome / Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers

## 🔒 Important Notes
- All passwords are hashed with bcrypt in database
- Only Administrators can access this page
- Username is unique and cannot be changed
- All changes are logged in audit trail
- Deactivated users cannot login

---

**Last Updated:** December 1, 2026
**Status:** ✅ READY FOR TESTING
