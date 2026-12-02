# Database Fix Guide - Fix Data Not Showing in Tabs

## Issue Summary
Data is not displaying in various tabs (Fuel Inventory, Product Inventory, Suppliers, Customers, etc.) even though the backend controllers are configured correctly.

## Root Causes

1. **Database not seeded** - The initial data population may not have been executed
2. **Database connection issues** - PHP cannot connect to MySQL properly  
3. **Session/Authentication issues** - User not properly authenticated causing API failures
4. **Missing branch association** - User branch_id not set in session

## Solution: Step-by-Step Fix

### STEP 1: Verify MySQL is Running
1. Open XAMPP Control Panel
2. Check that **Apache** shows as "Running" (green)
3. Check that **MySQL** shows as "Running" (green)
4. If not running, click "Start" on each service

### STEP 2: Execute Database Seeding

Execute the following SQL files in order using phpMyAdmin:

1. **Go to phpMyAdmin**
   - URL: http://localhost/phpmyadmin
   - Log in with: root (no password)

2. **Select Database**
   - Click on `gasoline_station_db` from left sidebar

3. **Execute seed.sql** (if not already executed)
   - Click "Import" tab
   - Browse to: `c:\xampp\htdocs\ron-gasstation\database\seed.sql`
   - Click "Import"

4. **Verify Data Exists**
   - Click "SQL" tab
   - Run these queries to check:
   ```sql
   -- Check fuel inventory data
   SELECT COUNT(*) as fuel_count FROM fuel_inventory;
   
   -- Check product inventory data
   SELECT COUNT(*) as product_count FROM product_inventory;
   
   -- Check suppliers data
   SELECT COUNT(*) as suppliers_count FROM suppliers;
   
   -- Check customers data
   SELECT COUNT(*) as customers_count FROM customers;
   
   -- Check users data
   SELECT COUNT(*) as users_count FROM users;
   ```

### STEP 3: Verify Backend Connection

Create a test file: `c:\xampp\htdocs\ron-gasstation\backend\test-database.php`

Copy this code:
```php
<?php
// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/config/database.php';

try {
    $db = new Database();
    $conn = $db->getConnection();
    
    if ($conn) {
        // Test fuel inventory
        $stmt = $conn->prepare("SELECT COUNT(*) as count FROM fuel_inventory");
        $stmt->execute();
        $fuel = $stmt->fetch()['count'];
        
        // Test products
        $stmt = $conn->prepare("SELECT COUNT(*) as count FROM products");
        $stmt->execute();
        $products = $stmt->fetch()['count'];
        
        // Test suppliers
        $stmt = $conn->prepare("SELECT COUNT(*) as count FROM suppliers");
        $stmt->execute();
        $suppliers = $stmt->fetch()['count'];
        
        // Test customers
        $stmt = $conn->prepare("SELECT COUNT(*) as count FROM customers");
        $stmt->execute();
        $customers = $stmt->fetch()['count'];
        
        echo json_encode([
            'success' => true,
            'connection' => 'OK',
            'data' => [
                'fuel_inventory' => $fuel,
                'products' => $products,
                'suppliers' => $suppliers,
                'customers' => $customers
            ]
        ], JSON_PRETTY_PRINT);
    } else {
        echo json_encode(['success' => false, 'error' => 'No connection']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_PRETTY_PRINT);
}
?>
```

Access it: http://localhost/ron-gasstation/backend/test-database.php

### STEP 4: Check Login and Session

1. Clear browser cookies (F12 → Application → Clear Storage)
2. Go to: http://localhost:5173
3. Login with:
   - Username: `admin`
   - Password: `password123`
4. Open browser console (F12)
5. Check for any errors

### STEP 5: Verify API Response

In browser console, run:
```javascript
// Test fuel inventory API
fetch('http://localhost/ron-gasstation/backend/inventory/fuel', {
  credentials: 'include'
})
.then(r => r.json())
.then(d => console.log('Fuel Inventory:', d))
.catch(e => console.error('Error:', e));

// Test suppliers API
fetch('http://localhost/ron-gasstation/backend/suppliers', {
  credentials: 'include'
})
.then(r => r.json())
.then(d => console.log('Suppliers:', d))
.catch(e => console.error('Error:', e));
```

## If Issue Persists

### A. Full Database Reset

1. In phpMyAdmin, go to `gasoline_station_db`
2. Click "Operations" → "Drop Database" (Be careful!)
3. Create new database named `gasoline_station_db`
4. Go to "Import" tab
5. Import `c:\xampp\htdocs\ron-gasstation\database\schema.sql`
6. Go to "Import" again
7. Import `c:\xampp\htdocs\ron-gasstation\database\seed.sql`

### B. Check Backend Errors

Add this to `backend/index.php` after CORS config (line 11):

```php
// Error logging for debugging
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/error.log');

// Log all requests
$request_data = [
    'method' => $_SERVER['REQUEST_METHOD'],
    'path' => $path,
    'timestamp' => date('Y-m-d H:i:s')
];
error_log(json_encode($request_data));
```

Then check: `c:\xampp\htdocs\ron-gasstation\backend\error.log`

### C. Reinitialize Frontend

1. Delete node_modules:
   ```powershell
   cd c:\xampp\htdocs\ron-gasstation\gasoline-station-app
   rmdir /s /q node_modules
   ```

2. Reinstall dependencies:
   ```powershell
   npm install
   ```

3. Restart dev server:
   ```powershell
   npm run dev
   ```

## Quick Verification Commands

### In MySQL via phpMyAdmin, check each table:

```sql
-- Verify all tables have data
SELECT 'Users' as table_name, COUNT(*) as count FROM users
UNION
SELECT 'Branches', COUNT(*) FROM branches
UNION
SELECT 'Fuel Types', COUNT(*) FROM fuel_types
UNION
SELECT 'Fuel Inventory', COUNT(*) FROM fuel_inventory
UNION
SELECT 'Products', COUNT(*) FROM products
UNION
SELECT 'Product Inventory', COUNT(*) FROM product_inventory
UNION
SELECT 'Suppliers', COUNT(*) FROM suppliers
UNION
SELECT 'Customers', COUNT(*) FROM customers
UNION
SELECT 'Loyalty Cards', COUNT(*) FROM loyalty_cards
UNION
SELECT 'Vouchers', COUNT(*) FROM voucher_cards
ORDER BY count DESC;
```

## Expected Results After Fix

✅ All inventory tabs show data  
✅ Suppliers page displays supplier list  
✅ Products page shows products  
✅ Customers page shows customer list  
✅ Fuel inventory has 4 fuel types with stock  
✅ All reports generate successfully  

## Prevention

After fixing, make regular backups:
1. Go to System Settings
2. Click "Database Backup"
3. Save backup file weekly

---

**If still having issues after these steps, run the diagnostic test below:**

