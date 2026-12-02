# 🗄️ Database Migration: MySQL to PostgreSQL

This guide helps you migrate from local MySQL to Supabase PostgreSQL.

---

## 📋 Key Differences to Know

### MySQL → PostgreSQL Syntax Changes

| Feature | MySQL | PostgreSQL |
|---------|-------|-----------|
| **Auto Increment** | `AUTO_INCREMENT` | `SERIAL` or `GENERATED ALWAYS AS IDENTITY` |
| **Quotes** | ``` ` ``` (backticks) | `"` (double quotes) |
| **String Concat** | `CONCAT()` or `+` | `\|\|` |
| **Limit Clause** | `LIMIT 10 OFFSET 5` | `LIMIT 10 OFFSET 5` ✓ (same) |
| **Boolean** | `0/1` | `true/false` or `0/1` |
| **Text Length** | `TEXT` limited | `TEXT` unlimited |
| **Datetime** | `DATETIME` | `TIMESTAMP` |

---

## 🔄 Option 1: Manual Migration (Recommended)

### Step 1: Prepare Your Schema

Create a PostgreSQL-compatible schema file. Update these patterns:

**Before (MySQL):**
```sql
CREATE TABLE users (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(255) NOT NULL,
  ...
);
```

**After (PostgreSQL):**
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  ...
);
```

### Step 2: Common Conversion Rules

1. **Replace backticks with double quotes (or remove):**
   ```sql
   -- MySQL
   SELECT `id`, `name` FROM `users`
   
   -- PostgreSQL
   SELECT id, name FROM users
   ```

2. **Replace AUTO_INCREMENT:**
   ```sql
   -- MySQL
   id INT AUTO_INCREMENT PRIMARY KEY
   
   -- PostgreSQL
   id SERIAL PRIMARY KEY
   ```

3. **Replace CHARSET:**
   ```sql
   -- MySQL
   CREATE TABLE users ( ... ) CHARACTER SET utf8mb4
   
   -- PostgreSQL
   -- PostgreSQL handles UTF8 by default
   ```

4. **Replace DATETIME with TIMESTAMP:**
   ```sql
   -- MySQL
   created_at DATETIME DEFAULT CURRENT_TIMESTAMP
   
   -- PostgreSQL
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   ```

### Step 3: Import to Supabase

1. Go to Supabase Dashboard
2. Click **SQL Editor**
3. Click **New Query**
4. Paste your PostgreSQL schema
5. Click **Run**
6. Verify tables were created

---

## 🛠️ Option 2: Automated Migration Tool

### Using pgloader (If you have local access)

1. Install pgloader: https://pgloader.io/

2. Create migration file `migrate.pgloader`:
   ```
   LOAD DATABASE
     FROM mysql://root@localhost/gasoline_station_db
     INTO postgresql://postgres:password@your-host.supabase.co:5432/postgres
   WITH skip truncate, create tables, include no drop
   EXCLUDING TABLE NAMES MATCHING 'ib_'
   ;
   ```

3. Run:
   ```bash
   pgloader migrate.pgloader
   ```

---

## 📝 Updated Database Schema for PostgreSQL

Here's your schema converted to PostgreSQL syntax:

```sql
-- Roles Table
CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Users Table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  role_id INT NOT NULL,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- Branches Table
CREATE TABLE branches (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255),
  phone VARCHAR(20),
  email VARCHAR(255),
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customers Table
CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  loyalty_card_number VARCHAR(50) UNIQUE,
  registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Fuel Types Table
CREATE TABLE fuel_types (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(10) UNIQUE,
  current_price DECIMAL(10, 2),
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Fuel Inventory Table
CREATE TABLE fuel_inventory (
  id SERIAL PRIMARY KEY,
  fuel_type_id INT NOT NULL,
  current_stock DECIMAL(10, 2),
  reorder_level DECIMAL(10, 2),
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (fuel_type_id) REFERENCES fuel_types(id)
);

-- Products Table
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  barcode VARCHAR(50) UNIQUE,
  category VARCHAR(100),
  price DECIMAL(10, 2),
  reorder_level INT,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product Inventory Table
CREATE TABLE product_inventory (
  id SERIAL PRIMARY KEY,
  product_id INT NOT NULL,
  current_stock INT,
  reorder_level INT,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Sales Table
CREATE TABLE sales (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  total_amount DECIMAL(10, 2),
  payment_method VARCHAR(50),
  transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(20) DEFAULT 'completed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Sale Items Table
CREATE TABLE sale_items (
  id SERIAL PRIMARY KEY,
  sale_id INT NOT NULL,
  item_type VARCHAR(20),
  item_id INT,
  quantity DECIMAL(10, 2),
  unit_price DECIMAL(10, 2),
  total_price DECIMAL(10, 2),
  FOREIGN KEY (sale_id) REFERENCES sales(id)
);

-- Suppliers Table
CREATE TABLE suppliers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  contact_person VARCHAR(255),
  phone VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  supplier_type VARCHAR(50),
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Fuel Deliveries Table
CREATE TABLE fuel_deliveries (
  id SERIAL PRIMARY KEY,
  supplier_id INT,
  fuel_type_id INT,
  quantity DECIMAL(10, 2),
  cost DECIMAL(10, 2),
  delivery_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
  FOREIGN KEY (fuel_type_id) REFERENCES fuel_types(id)
);

-- Fuel Stock Movements Table
CREATE TABLE fuel_stock_movements (
  id SERIAL PRIMARY KEY,
  fuel_type_id INT,
  movement_type VARCHAR(50),
  quantity DECIMAL(10, 2),
  reference_id INT,
  notes TEXT,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (fuel_type_id) REFERENCES fuel_types(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Product Stock Movements Table
CREATE TABLE product_stock_movements (
  id SERIAL PRIMARY KEY,
  product_id INT,
  movement_type VARCHAR(50),
  quantity INT,
  reference_id INT,
  notes TEXT,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Loyalty Cards Table
CREATE TABLE loyalty_cards (
  id SERIAL PRIMARY KEY,
  card_number VARCHAR(50) UNIQUE NOT NULL,
  customer_id INT,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Loyalty Points Transactions Table
CREATE TABLE loyalty_points_transactions (
  id SERIAL PRIMARY KEY,
  loyalty_card_id INT,
  transaction_type VARCHAR(50),
  points INT,
  reference_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (loyalty_card_id) REFERENCES loyalty_cards(id)
);

-- Voucher Cards Table
CREATE TABLE voucher_cards (
  id SERIAL PRIMARY KEY,
  card_number VARCHAR(50) UNIQUE NOT NULL,
  initial_balance DECIMAL(10, 2),
  current_balance DECIMAL(10, 2),
  status VARCHAR(20) DEFAULT 'active',
  expiry_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Voucher Redemptions Table
CREATE TABLE voucher_redemptions (
  id SERIAL PRIMARY KEY,
  voucher_card_id INT,
  amount DECIMAL(10, 2),
  sale_id INT,
  redeemed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (voucher_card_id) REFERENCES voucher_cards(id),
  FOREIGN KEY (sale_id) REFERENCES sales(id)
);

-- System Settings Table
CREATE TABLE system_settings (
  id SERIAL PRIMARY KEY,
  setting_key VARCHAR(255) UNIQUE NOT NULL,
  setting_value TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit Logs Table
CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INT,
  action VARCHAR(255),
  entity_type VARCHAR(100),
  entity_id INT,
  changes TEXT,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Cashier Shifts Table
CREATE TABLE cashier_shifts (
  id SERIAL PRIMARY KEY,
  user_id INT,
  shift_date DATE,
  opening_balance DECIMAL(10, 2),
  closing_balance DECIMAL(10, 2),
  shift_start TIMESTAMP,
  shift_end TIMESTAMP,
  status VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Refunds Table
CREATE TABLE refunds (
  id SERIAL PRIMARY KEY,
  sale_id INT,
  refund_amount DECIMAL(10, 2),
  reason TEXT,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP,
  FOREIGN KEY (sale_id) REFERENCES sales(id)
);
```

---

## ✅ Post-Migration Verification

After migration, verify everything:

```sql
-- Check all tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';

-- Check row counts
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM fuel_types;
SELECT COUNT(*) FROM products;

-- Check sample data
SELECT * FROM users LIMIT 5;
SELECT * FROM fuel_types LIMIT 5;
```

---

## 🔧 Update Backend Connection

Update your PHP backend `database.php`:

```php
<?php
class Database {
    private $host;
    private $db_name;
    private $username;
    private $password;
    private $conn;

    public function connect() {
        // For PostgreSQL
        $dsn = 'pgsql:host=' . $this->host . ';port=5432;dbname=' . $this->db_name;
        
        try {
            $this->conn = new PDO($dsn, $this->username, $this->password);
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            return $this->conn;
        } catch(PDOException $e) {
            echo 'Connection Error: ' . $e->getMessage();
            return null;
        }
    }
}
?>
```

---

## 📊 Data Validation Queries

Run these to verify data integrity:

```sql
-- Verify user count
SELECT COUNT(*) as user_count FROM users;

-- Verify products
SELECT COUNT(*) as product_count FROM products;

-- Verify sales
SELECT COUNT(*) as sale_count FROM sales;

-- Check for missing foreign keys
SELECT * FROM users WHERE role_id NOT IN (SELECT id FROM roles);

-- View sample transactions
SELECT s.id, u.username, s.total_amount, s.transaction_date 
FROM sales s 
JOIN users u ON s.user_id = u.id 
LIMIT 10;
```

---

## 🆘 Common Issues

### "SERIAL type not found"

PostgreSQL might be old. Use instead:
```sql
id INTEGER NOT NULL DEFAULT nextval('table_name_id_seq')
```

### "Unicode characters not displaying"

Ensure database is UTF-8:
```sql
ALTER DATABASE postgres SET client_encoding TO 'UTF-8';
```

### "Timestamp with timezone issues"

Use `TIMESTAMP WITH TIME ZONE` for explicit timezone handling:
```sql
created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
```

---

## 📚 Additional Resources

- [PostgreSQL vs MySQL](https://www.postgresql.org/about/featurematrix.html)
- [PostgreSQL Data Types](https://www.postgresql.org/docs/current/datatype.html)
- [pgAdmin Tutorial](https://www.pgadmin.org/docs/pgadmin4/latest/index.html)

---

**Version:** 1.0  
**Last Updated:** December 2026  
**Status:** Ready for Production
