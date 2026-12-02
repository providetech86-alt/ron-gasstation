# 🗄️ Phase 4: Database Setup Instructions

## 🚨 CRITICAL: READ THIS BEFORE PROCEEDING

Your Phase 4 (Customer & Loyalty Management) **backend and frontend are ready**, but the **database needs to be updated** with new tables and columns.

The error you're seeing:
```
Unknown column 'c.phone_number' in 'field list'
Table 'gasoline_station_db.loyalty_tiers' doesn't exist
```

This is **expected** - it means the database schema hasn't been updated yet.

---

## ⚡ Quick Fix (5 minutes)

### Step 1: Open phpMyAdmin
1. Go to: `http://localhost/phpmyadmin`
2. Login (default: root, no password)
3. Click on **gasoline_station_db** database on the left

### Step 2: Copy SQL Queries
1. Open: `database/phase4_alter.sql` (in your project folder)
2. Copy **ALL the text** (Ctrl+A then Ctrl+C)

### Step 3: Execute Queries in phpMyAdmin
1. Click the **SQL** tab at the top
2. Paste the SQL code into the text area (Ctrl+V)
3. Click the blue **Go** button at the bottom right
4. ✅ All queries should execute successfully (no red errors)

### Step 4: Verify Success
After the queries run, you should see:
- ✅ "Success" messages
- ✅ No error messages in red

### Step 5: Refresh Browser & Test
1. Refresh the web application (F5)
2. Go to **Customers** page - should load without errors
3. Go to **Loyalty Cards** page - should load without errors
4. Try creating a test customer
5. Try issuing a loyalty card

---

## 📋 What These Queries Do

The `phase4_alter.sql` file contains **8 safe UPDATE/ALTER operations** that:

### ✅ What It DOES:
- ✅ Creates `loyalty_tiers` table (new)
- ✅ Adds `first_name`, `last_name`, `phone_number`, `date_registered` to `customers`
- ✅ Adds `loyalty_tier_id`, `current_points`, `card_issued_date` to `loyalty_cards`
- ✅ Adds `notes` to `loyalty_points_transactions`
- ✅ Migrates data from old columns to new columns
- ✅ Creates indexes for performance
- ✅ Inserts 4 loyalty tier levels (Bronze, Silver, Gold, Platinum)

### ❌ What It DOESN'T Do:
- ❌ Drop any existing tables
- ❌ Delete any existing data
- ❌ Rename existing columns (preserves `full_name`, `contact_number`, `registration_date`)
- ❌ Change anything about existing features

**Result:** All existing data is preserved, new columns are added for Phase 4 features.

---

## 🔍 Detailed Query Breakdown

### Section 1: Create loyalty_tiers Table
```sql
CREATE TABLE IF NOT EXISTS loyalty_tiers (...)
```
**Purpose:** New table to define loyalty program tiers  
**Data:** Empty initially, will be populated with defaults  
**Columns:** id, tier_name, minimum_points, points_multiplier, benefits

---

### Section 2: Update Customers Table
```sql
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS first_name VARCHAR(50),
...
```
**Purpose:** Add columns the controllers need  
**Migration:** Splits `full_name` into `first_name` and `last_name`  
**Migration:** Copies `contact_number` to `phone_number`  
**Data Loss:** ❌ None - old columns preserved

---

### Section 3: Update Loyalty Cards Table
```sql
ALTER TABLE loyalty_cards 
ADD COLUMN IF NOT EXISTS loyalty_tier_id INT DEFAULT 1,
...
```
**Purpose:** Add columns for tier management and points tracking  
**Migration:** Copies `available_points` to `current_points`  
**Migration:** Copies `registration_date` to `card_issued_date`  
**Foreign Key:** Links to loyalty_tiers table

---

### Section 4: Update Points Transactions Table
```sql
ALTER TABLE loyalty_points_transactions 
ADD COLUMN IF NOT EXISTS notes TEXT;
```
**Purpose:** Add notes field for transaction details  
**Data Loss:** ❌ None

---

### Section 5: Insert Default Loyalty Tiers
```sql
INSERT IGNORE INTO loyalty_tiers (...) VALUES
(1, 'Bronze', ...),
(2, 'Silver', ...),
...
```
**Purpose:** Populate loyalty tier levels  
**Data:**
- Bronze: 0 points (default for new customers)
- Silver: 500+ points (1.25x multiplier, 5% discount)
- Gold: 1500+ points (1.5x multiplier, 10% discount)
- Platinum: 3000+ points (2x multiplier, 15% discount)

---

## ✅ Verification Checklist

After running the queries, verify success:

### 1. Check Database Structure
In phpMyAdmin, click the **customers** table in the left sidebar and look for these columns:
- ✅ `first_name`
- ✅ `last_name`
- ✅ `phone_number`
- ✅ `date_registered`

### 2. Check Loyalty Cards Table
Click the **loyalty_cards** table and verify:
- ✅ `loyalty_tier_id`
- ✅ `current_points`
- ✅ `card_issued_date`

### 3. Check Loyalty Tiers Table
Click the **loyalty_tiers** table and verify:
- ✅ Table exists
- ✅ Contains 4 rows (Bronze, Silver, Gold, Platinum)

### 4. Test in Browser
1. Go to `http://localhost:5173/customers`
2. Should show customer list (no errors)
3. Go to `http://localhost:5173/loyalty-cards`
4. Should show loyalty cards (no errors)

---

## 🐛 Troubleshooting

### Error: "Unknown column 'x' in 'field list'"
**Cause:** Queries didn't run successfully  
**Solution:** 
1. Check if there are red error messages in phpMyAdmin
2. Run each query manually one at a time
3. Check exact error message
4. Contact support with the error details

### Error: "Table doesn't exist"
**Cause:** Some ALTER/CREATE statements failed  
**Solution:**
1. Run the SQL from `phase4_alter.sql` again
2. Make sure you're in the correct database (gasoline_station_db)
3. Copy/paste entire file, don't skip queries

### Pages Still Show Errors
**Cause:** Browser cache or database change not reflected  
**Solution:**
1. Hard refresh browser (Ctrl+Shift+Delete or Cmd+Shift+Delete)
2. Close and reopen browser
3. Clear browser cache
4. Try incognito/private mode

### Specific Query Error
If a specific query fails:
1. Note the error message exactly
2. It's likely because the column already exists or has a different name
3. Run only the queries that haven't been applied yet

---

## 📊 Expected Results

After successful execution:

### Customers Table
```
+-----+---------------+----------+----------+--------------+
| id  | customer_code | phone_no | first_nm | last_nm      |
+-----+---------------+----------+----------+--------------+
| 1   | CUST001       | 09123... | Juan     | Dela Cruz    |
+-----+---------------+----------+----------+--------------+
```

### Loyalty Cards Table
```
+---+-----------+--------+--------+------+
| id| card_no   | points | tier_id| stat |
+---+-----------+--------+--------+------+
| 1 | LOYAL-... | 1250   | 2      | active|
+---+-----------+--------+--------+------+
```

### Loyalty Tiers Table
```
+----+----------+-------+-------+
| id | tier_nm  | points| mult  |
+----+----------+-------+-------+
| 1  | Bronze   | 0     | 1.00  |
| 2  | Silver   | 500   | 1.25  |
| 3  | Gold     | 1500  | 1.50  |
| 4  | Platinum | 3000  | 2.00  |
+----+----------+-------+-------+
```

---

## 🎓 What Happens Next

### Phase 4 Features Unlocked:

1. **Customer Management**
   - Add/edit customer profiles
   - Track purchase history
   - View customer details
   - Search customers

2. **Loyalty Program**
   - Issue loyalty cards
   - Track loyalty points
   - Automatic tier upgrades (Bronze → Silver → Gold → Platinum)
   - Points earning on purchases
   - Points redemption

3. **Points System**
   - Earn points per peso spent
   - Different earn rates per tier
   - Transaction history tracking
   - Tier-based multipliers

4. **Customer Reports**
   - Top customers by purchases
   - Loyalty program statistics
   - Points distribution
   - Tier breakdown

---

## 🚀 Next Steps

### After Database is Updated:

1. ✅ Refresh browser
2. ✅ Test Customers page - create a new customer
3. ✅ Test Loyalty Cards page - issue a card to the customer
4. ✅ Test POS - make a sale and earn points
5. ✅ Check points appear on loyalty card
6. ✅ Test tier automatic upgrade

### Once Verified:

Ready to test Phase 4 features! Start with:
- Creating test customers
- Issuing loyalty cards
- Making test purchases with POS
- Verifying points are earned
- Checking tier upgrades happen automatically

---

## 💡 Tips

**Before applying:**
- Backup your database (download from phpMyAdmin)
- Make sure no one is using the system
- Test on dev database first if available

**During execution:**
- Don't close phpMyAdmin while running
- Don't refresh or navigate away
- Wait for all queries to complete
- Watch for any error messages

**After execution:**
- Verify all 4 tables exist
- Check data migration completed
- Test in browser
- Clear browser cache if needed

---

## ❓ Questions?

If you encounter errors:
1. Note the exact error message
2. Check which query failed
3. Review the query in `phase4_alter.sql`
4. Try running just that query
5. Check database structure in phpMyAdmin

**Most common issue:** Browser cache - hard refresh (Ctrl+Shift+R or Cmd+Shift+R)

---

## 📞 Support

If the queries don't work:
- Error happens in Step 3 (SQL execution)
- Check database name is `gasoline_station_db`
- Make sure you're logged into phpMyAdmin
- Try copying queries one section at a time

---

**Status:** ⏳ Waiting for you to execute the SQL queries!  
**Estimated Time:** 5 minutes  
**Difficulty:** ⭐ Very Easy  
**Data Risk:** ⭐ None - completely safe

🎉 **After this step, Phase 4 is fully functional!**
