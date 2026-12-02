# Fix: "Unknown column 'c.phone_number'" Error

## 🔴 Problem
When accessing Customers page, you see:
```
Error: Failed to fetch customers: SQLSTATE[42S22]: Column not found: 1054 Unknown column 'c.phone_number' in 'field list'
```

## ✅ Root Cause
The database schema has the original columns:
- ✅ `contact_number` (exists)
- ✅ `full_name` (exists)
- ✅ `registration_date` (exists)

But the backend code expects Phase 4 columns that were never created:
- ❌ `phone_number` (missing)
- ❌ `first_name` (missing)
- ❌ `last_name` (missing)
- ❌ `date_registered` (missing)

Also missing:
- ❌ `loyalty_tiers` table (doesn't exist)
- ❌ `loyalty_tier_id` column in `loyalty_cards` (missing)

## 🔧 Solution (1 Minute)

### Step 1: Run Phase 4 Migration Tool
Visit this URL:
```
http://localhost/ron-gasstation/backend/apply-phase4-migration.php
```

Wait for JSON response showing:
```json
{
  "success": true,
  "message": "Phase 4 migration applied successfully!",
  "steps": [
    {"name": "Database Connection", "status": "success"},
    {"name": "Adding columns to customers table", "status": "success"},
    {"name": "Migrating customer data", "status": "success"},
    {"name": "Creating loyalty_tiers table", "status": "success"},
    ...
  ]
}
```

### Step 2: Verify Changes
In phpMyAdmin, verify these exist:
1. **customers table** has columns:
   - `first_name` ✅
   - `last_name` ✅
   - `phone_number` ✅
   - `date_registered` ✅

2. **loyalty_cards table** has columns:
   - `loyalty_tier_id` ✅
   - `current_points` ✅
   - `card_issued_date` ✅

3. **loyalty_tiers table** exists:
   - Should have 4 rows (Bronze, Silver, Gold, Platinum) ✅

### Step 3: Clear Cache & Test
1. Press: `Ctrl+Shift+Delete`
2. Clear: Cookies and cached data
3. Go to: `http://localhost:5173`
4. Click: **Customers** tab
5. ✅ Should now work!

---

## 📋 What The Migration Does

### Creates:
- ✅ `loyalty_tiers` table with 4 tier levels
- ✅ Columns in `customers`: first_name, last_name, phone_number, date_registered
- ✅ Columns in `loyalty_cards`: loyalty_tier_id, current_points, card_issued_date

### Migrates Data:
- ✅ Splits `full_name` → `first_name` + `last_name`
- ✅ Copies `contact_number` → `phone_number`
- ✅ Copies `registration_date` → `date_registered`
- ✅ Copies `available_points` → `current_points`
- ✅ Assigns `loyalty_tier_id` based on points

### Preserves:
- ✅ All original columns (backward compatible)
- ✅ All existing data
- ✅ All relationships

---

## 🎯 Expected Results After Fix

| Component | Before | After |
|-----------|--------|-------|
| Customers page | ❌ Error | ✅ Works |
| Loyalty page | ❌ Error | ✅ Works |
| `phone_number` search | ❌ Error | ✅ Works |
| `first_name` / `last_name` | ❌ Not available | ✅ Available |
| Loyalty tiers | ❌ Missing | ✅ 4 tiers |

---

## 🚀 Complete Workflow

```
1. Database has old schema
   ↓
2. Run: apply-phase4-migration.php
   ↓
3. All missing columns created
   ↓
4. Data automatically migrated
   ↓
5. loyalty_tiers table created
   ↓
6. Indexes added for performance
   ↓
7. Clear cache and restart browser
   ↓
8. ✅ Customers page works!
```

---

## ✅ Files Created

**Backend Tool:**
- `backend/apply-phase4-migration.php` - Master migration tool

**Documentation:**
- `COLUMN_NOT_FOUND_FIX.md` - This file

---

## 📝 Why This Happened

The system was built in phases:
1. **Phase 1-3:** Original schema created with basic columns
2. **Phase 4:** New features needed new columns (first_name, phone_number, etc.)
3. **Migration SQL files** were created but never executed
4. **Code** was updated to use new columns
5. **Result:** Mismatch between code and database

This tool fixes the mismatch by executing the Phase 4 migration.

---

## 🆘 If Still Not Working

### Check 1: Verify Migration Ran
1. Run tool again: `apply-phase4-migration.php`
2. Look for: `"success": true`
3. Check step statuses

### Check 2: Verify in phpMyAdmin
1. Go to: `http://localhost/phpmyadmin`
2. Click: **customers** table
3. Click: **Structure** tab
4. Look for: `phone_number`, `first_name`, `last_name` columns
5. If not there, something failed

### Check 3: Check Error Messages
1. In migration tool response
2. Look for any steps with `"status": "error"`
3. Note the error message
4. Try the migration again

### Check 4: MySQL Logs
If migration fails, check:
1. MySQL might have restrictions
2. XAMPP MySQL might need restart
3. Try restarting XAMPP services

---

## 📞 Support Checklist

Before asking for help:
- [ ] Ran apply-phase4-migration.php tool
- [ ] Got "success": true response
- [ ] Verified columns in phpMyAdmin
- [ ] Cleared browser cache (Ctrl+Shift+Delete)
- [ ] Restarted browser
- [ ] Tried Customers page again
- [ ] Checked browser console (F12) for errors

---

## ⏱️ Time Estimate

| Step | Time |
|------|------|
| Run migration tool | 1 second |
| Verify in phpMyAdmin | 1 minute |
| Clear cache | 10 seconds |
| Restart browser | 5 seconds |
| Test | 1 minute |
| **TOTAL** | **3 minutes** |

---

## 🎉 Success Indicators

After running the fix:

✅ Customers page loads  
✅ No "Unknown column" errors  
✅ Customer list displays  
✅ Can search by phone_number  
✅ Can see first_name and last_name  
✅ Loyalty page works  
✅ Loyalty tiers show  
✅ No errors in console (F12)  

---

## 📚 Reference

**Migration Tool:**
- URL: `http://localhost/ron-gasstation/backend/apply-phase4-migration.php`
- Purpose: Apply Phase 4 database changes
- Safe: Yes - idempotent, won't duplicate data

**Documentation:**
- Phase 4 Details: `PHASE_4_DATABASE_SETUP.md`
- Migration SQL: `database/phase4_alter.sql`
- Migration Script: `database/phase4_migration.sql`

---

**Version:** 1.0  
**Date:** December 1, 2026  
**Status:** ✅ Ready

**👉 NEXT STEP: Visit `http://localhost/ron-gasstation/backend/apply-phase4-migration.php`**

