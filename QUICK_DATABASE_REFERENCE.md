# ⚡ Quick Database Reference Guide

## What Happens When You Login

### Step 1: React App Checks Session
```
Browser → React App (port 5173)
  ↓
React calls: GET http://localhost/ron-gasstation/backend/auth/user
  ↓
No session yet? → Redirect to Login page
```

### Step 2: You Enter Credentials
```
You type:
- Username: admin
- Password: password123
  ↓
Click Login button
```

### Step 3: Backend Authenticates
```
Backend receives POST request to /auth/login
  ↓
Database queries:
  SELECT * FROM users WHERE username = 'admin'
  SELECT * FROM roles WHERE id = user.role_id
  SELECT * FROM branches WHERE id = user.branch_id
  ↓
Verify password matches ✓
  ↓
Create PHP Session:
  $_SESSION['user_id'] = 1
  $_SESSION['username'] = 'admin'
  $_SESSION['role_id'] = 1
  $_SESSION['role_name'] = 'Administrator'
  $_SESSION['branch_id'] = 1
  ↓
INSERT INTO audit_logs (login record)
  ↓
UPDATE users SET last_login = NOW()
```

### Step 4: Session Established
```
Browser receives:
  ✓ User data
  ✓ Session cookie
  
Browser automatically stores cookie
  ↓
On EVERY future request:
  Cookie is sent with the request
```

### Step 5: Access Product Inventory
```
You click: Inventory → Product Inventory
  ↓
React makes: GET /inventory/products
(Browser includes session cookie automatically)
  ↓
Backend verifies:
  Session exists? ✓ YES
  Is authenticated? ✓ YES
  Has permission? ✓ YES (Administrator role)
  ↓
Database query:
  SELECT p.*, pi.available_quantity, pc.category_name, s.supplier_name
  FROM products p
  JOIN product_inventory pi ON p.id = pi.product_id
  JOIN product_categories pc ON p.category_id = pc.id
  JOIN suppliers s ON p.supplier_id = s.id
  WHERE pi.branch_id = 1 AND p.status = 'active'
  ↓
Returns ALL product records
  ↓
React displays in table ✓
```

---

## 🗄️ Main Database Tables

| Table | Purpose | Accessed When |
|-------|---------|---------------|
| **users** | User accounts | Login |
| **roles** | User permissions | Login |
| **branches** | Store locations | Login, Any query |
| **audit_logs** | Activity log | Every action |
| **products** | Product catalog | Inventory page |
| **product_inventory** | Stock by branch | Inventory page |
| **product_categories** | Product types | Inventory page |
| **suppliers** | Vendor info | Inventory page |
| **sales** | Transactions | Dashboard, Reports |
| **sale_items** | Items in sales | Dashboard, Reports |
| **fuel_types** | Fuel types | Fuel inventory |
| **fuel_inventory** | Fuel stock | Fuel inventory |
| **customers** | Customer records | Customer page |
| **loyalty_cards** | Loyalty program | Loyalty page |
| **voucher_cards** | Discount codes | Voucher page |

---

## 🔄 Data Flow Per Page

### Dashboard
```
Database Queries:
1. SELECT COUNT(*), SUM(total_amount) FROM sales
2. SELECT DATE(...), SUM(total_amount) FROM sales GROUP BY DATE(...)
3. SELECT fuel_name, SUM(quantity) FROM sale_items JOIN fuel_types
4. SELECT payment_method, COUNT(...) FROM sales GROUP BY payment_method

Result: 8 stat cards + 3 charts
```

### Product Inventory
```
Database Query:
  SELECT p.*, pi.available_quantity, pc.category_name, s.supplier_name
  FROM products p
  JOIN product_inventory pi
  JOIN product_categories pc
  JOIN suppliers s
  WHERE pi.branch_id = 1 AND p.status = 'active'

Result: Table with all products
```

### Fuel Inventory
```
Database Query:
  SELECT fi.*, ft.fuel_name
  FROM fuel_inventory fi
  JOIN fuel_types ft
  WHERE fi.branch_id = 1

Result: Table with all fuel types and stock
```

### Suppliers
```
Database Query:
  SELECT * FROM suppliers WHERE status = 'active'

Result: List of all suppliers
```

---

## 📡 API Endpoints & Their Database Queries

### Authentication
```
POST /auth/login
  → SELECT from users, roles, branches
  → INSERT into audit_logs
  → UPDATE users (last_login)

POST /auth/logout
  → INSERT into audit_logs
  → Destroy session

GET /auth/user
  → SELECT from users, roles, branches
```

### Dashboard
```
GET /dashboard/stats
  → SELECT from sales, customers, fuel_inventory

GET /dashboard/charts
  → SELECT from sales, sale_items, fuel_types

GET /dashboard/activities
  → SELECT from audit_logs, users
```

### Inventory - Products
```
GET /inventory/products
  → SELECT from products, product_inventory, product_categories, suppliers

POST /inventory/products
  → INSERT into products
  → INSERT into product_inventory
  → INSERT into audit_logs

PUT /inventory/products/{id}
  → UPDATE products
  → INSERT into audit_logs

POST /inventory/products/stock-in
  → UPDATE product_inventory
  → INSERT into product_stock_movements
  → INSERT into audit_logs

GET /inventory/products/movements
  → SELECT from product_stock_movements
```

### Inventory - Fuel
```
GET /inventory/fuel
  → SELECT from fuel_inventory, fuel_types

PUT /inventory/fuel/{id}
  → UPDATE fuel_inventory
  → INSERT into audit_logs

POST /inventory/fuel/adjust
  → UPDATE fuel_inventory
  → INSERT into fuel_stock_movements
  → INSERT into audit_logs
```

---

## ✅ Why You Now See Data

**Before Login:**
```
Session Empty
  ↓
Auth::checkRole() fails
  ↓
Returns: "Please login to access this resource"
```

**After Login:**
```
Session Created with:
  - user_id ✓
  - username ✓
  - role_id ✓
  - role_name ✓
  - branch_id ✓
  - permissions ✓
  ↓
Auth::checkRole() succeeds ✓
  ↓
Queries execute
  ↓
Data displays ✓
```

---

## 🔐 Session Security

1. **Created on login** - PHP session created with user data
2. **Sent via cookie** - Session cookie sent to browser
3. **Sent with requests** - Browser sends cookie automatically (withCredentials: true)
4. **Verified on backend** - Each request checks $_SESSION exists
5. **Role-based access** - Only allow authorized queries
6. **Branch-filtered** - Queries limited to user's branch
7. **Audit logged** - Every action recorded with user & timestamp

---

## 📊 Database Size

```
Database: gasoline_station_db

Tables: 26 total
├── Authentication (3): users, roles, branches
├── Transactions (8): sales, sale_items, sale_payments, sale_discounts, refunds, etc.
├── Inventory (10): products, product_inventory, fuel_inventory, suppliers, etc.
├── Customer (5): customers, loyalty_cards, loyalty_points_transactions, etc.
├── Vouchers (2): voucher_cards, voucher_redemptions
└── System (3): system_settings, audit_logs, cashier_shifts

Columns: 200+
Relationships: 50+ foreign keys
Indexes: 40+ for performance
```

---

## 🚀 Complete Login to Data Flow (Summary)

```
1. Open http://localhost:5173
   ↓
2. No session → Login page shown
   ↓
3. Enter: admin / password123
   ↓
4. POST /auth/login
   ↓
5. Backend queries users/roles/branches
   ↓
6. Password verified ✓
   ↓
7. Session created in PHP
   ↓
8. Browser receives session cookie
   ↓
9. Redirect to dashboard
   ↓
10. Dashboard queries: SELECT from sales, fuel_inventory, customers
    ↓
11. 8 stat cards + 3 charts display ✓
    ↓
12. Click: Inventory → Product Inventory
    ↓
13. GET /inventory/products (with session cookie)
    ↓
14. Backend verifies session ✓
    ↓
15. Database query returns products
    ↓
16. Table displays with:
    - Product names
    - Stock levels (available_quantity)
    - Prices
    - Categories
    - Suppliers
    - Stock status (normal/low/out)
    ✓ ALL RECORDS VISIBLE
```

---

## 💡 Remember

✅ **Session = Permission to access data**  
✅ **Without login = No session = No data**  
✅ **With login = Session exists = Full database access**  
✅ **Every request includes session cookie automatically**  
✅ **Backend verifies session before returning any data**

---

**You're all set!** Login and all database records will be instantly available. 🎉

