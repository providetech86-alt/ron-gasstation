# 🔧 Phase 4 Database Migration - FIX GUIDE

## ❌ Issue

You're getting these errors:
1. `Unknown column 'c.phone_number'` - The customers table uses different column names
2. `Table 'loyalty_tiers' doesn't exist` - Loyalty tables haven't been created yet

## ✅ Solution

The migration file has been created: `database/phase4_migration.sql`

---

## 🛠️ How to Fix (Follow These Steps)

### Step 1: Open phpMyAdmin
1. Go to http://localhost/phpmyadmin
2. Log in with your credentials

### Step 2: Select Your Database
1. Click on `gasoline_station_db` on the left side
2. You should see your existing tables

### Step 3: Import the Migration File
1. Click the **Import** tab at the top
2. Click **Choose File**
3. Navigate to: `c:\xampp\htdocs\ron-gasstation\database\phase4_migration.sql`
4. Click **Import**
5. Wait for the import to complete

### Alternative: Run SQL Directly

If Import doesn't work, follow these steps:

1. Click the **SQL** tab
2. Copy and paste the content from `database/phase4_migration.sql`
3. Click **Go** to execute

---

## 📋 What the Migration Does

The migration file will:

1. **Create loyalty_tiers table** ✅
   - Bronze tier (0 points)
   - Silver tier (500 points)
   - Gold tier (1500 points)
   - Platinum tier (3000 points)

2. **Recreate customers table** with correct columns:
   - `first_name` (instead of full_name)
   - `last_name` (separate column)
   - `phone_number` (key field)
   - `email`
   - `date_registered`
   - `total_purchases`

3. **Create loyalty_cards table** with:
   - Links to customers
   - Links to loyalty_tiers
   - Point tracking
   - Status management

4. **Create loyalty_points_transactions table** for:
   - Earning points
   - Redeeming points
   - Full history

---

## 🚀 After Migration

### Test That It Works:

1. **Go to Customers page**
   - Click menu: Customers
   - You should see empty customer list (no errors)

2. **Add a Customer**
   - Click "Add Customer"
   - Fill in details:
     - First Name: John
     - Last Name: Doe
     - Phone: 09123456789
     - Email: john@example.com
   - Click "Add Customer"
   - Should show success message

3. **Issue Loyalty Card**
   - Go to Loyalty Cards
   - Click "Issue Card"
   - Enter customer ID: 1
   - Click "Issue Card"
   - Should show success with card number

4. **Add Points**
   - In Loyalty Cards, click the up arrow (Add Points)
   - Enter points: 100
   - Click "Add Points"
   - Should show success

---

## ✅ Verification Checklist

After migration, verify by running these SQL commands in phpMyAdmin SQL tab:

```sql
-- Check loyalty_tiers table
SELECT * FROM loyalty_tiers;
-- Should show 4 tiers: Bronze, Silver, Gold, Platinum

-- Check customers table structure
DESCRIBE customers;
-- Should have: first_name, last_name, phone_number

-- Check loyalty_cards table structure
DESCRIBE loyalty_cards;
-- Should have: customer_id, loyalty_tier_id, card_number, current_points

-- Check loyalty_points_transactions table structure
DESCRIBE loyalty_points_transactions;
-- Should exist with transaction history fields
```

---

## 🆘 Troubleshooting

### If Import Fails

**Error: "Unknown column 'x' in 'field list'"**
- Make sure you're importing the **phase4_migration.sql** file, not the original schema.sql

**Error: "Duplicate entry for key 'PRIMARY'"**
- Clear the entire database first (or use fresh database)
- Then import the migration file

**Error: "Table already exists"**
- The migration drops and recreates tables
- If it fails partway, manually drop these tables in phpMyAdmin:
  ```sql
  DROP TABLE IF EXISTS loyalty_points_transactions;
  DROP TABLE IF EXISTS loyalty_cards;
  DROP TABLE IF EXISTS loyalty_tiers;
  DROP TABLE IF EXISTS customers;
  ```
- Then try import again

---

## 📝 Manual Fix (If Still Having Issues)

If automatic migration doesn't work, manually run these in phpMyAdmin:

### 1. First, drop existing tables:
```sql
DROP TABLE IF EXISTS loyalty_points_transactions;
DROP TABLE IF EXISTS loyalty_cards;
DROP TABLE IF EXISTS loyalty_tiers;
DROP TABLE IF EXISTS customers;
```

### 2. Then create loyalty_tiers:
```sql
CREATE TABLE loyalty_tiers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tier_name VARCHAR(50) NOT NULL UNIQUE,
    minimum_points INT NOT NULL DEFAULT 0,
    points_multiplier DECIMAL(3, 2) NOT NULL DEFAULT 1.00,
    benefits TEXT,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 3. Create customers:
```sql
CREATE TABLE customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_code VARCHAR(20) NOT NULL UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50),
    phone_number VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    address TEXT,
    total_purchases DECIMAL(15, 2) DEFAULT 0.00,
    date_registered TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 4. Create loyalty_cards:
```sql
CREATE TABLE loyalty_cards (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    loyalty_tier_id INT NOT NULL DEFAULT 1,
    card_number VARCHAR(50) NOT NULL UNIQUE,
    current_points INT DEFAULT 0,
    card_issued_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (loyalty_tier_id) REFERENCES loyalty_tiers(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 5. Create loyalty_points_transactions:
```sql
CREATE TABLE loyalty_points_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    loyalty_card_id INT NOT NULL,
    transaction_type ENUM('earn', 'redeem', 'expired', 'adjusted') NOT NULL,
    points_earned INT NOT NULL,
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (loyalty_card_id) REFERENCES loyalty_cards(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 6. Insert loyalty tiers:
```sql
INSERT INTO loyalty_tiers (tier_name, minimum_points, points_multiplier, benefits) VALUES
('Bronze', 0, 1.00, 'Basic tier - 1 point per peso spent'),
('Silver', 500, 1.25, 'Silver tier - 1.25 points per peso spent + 5% discount'),
('Gold', 1500, 1.5, 'Gold tier - 1.5 points per peso spent + 10% discount'),
('Platinum', 3000, 2.0, 'Platinum tier - 2 points per peso spent + 15% discount + Priority support');
```

---

## ✅ You're Done!

Once migration is complete:
1. Refresh your browser (Ctrl+F5)
2. Go to **Customers** page - should load without errors
3. Go to **Loyalty Cards** page - should load without errors
4. Create a test customer and loyalty card

**All Phase 4 features should now work!** 🎉

---

## 📞 Still Have Issues?

If you're still getting errors after migration:

1. **Check phpMyAdmin** - Verify tables exist and have correct columns
2. **Clear browser cache** - Ctrl+Shift+Delete, then Ctrl+F5
3. **Restart XAMPP** - Stop and start Apache & MySQL
4. **Check API URL** - Make sure it's `http://localhost/ron-gasstation/backend`

---

**Migration File Location:** `c:\xampp\htdocs\ron-gasstation\database\phase4_migration.sql`

**Last Updated:** November 27, 2026  
**Status:** Ready to Fix Phase 4 Database Issues
