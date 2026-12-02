# 🎯 What Happens On Login - Visual Guide

## The Complete Journey

### 🌐 You Open: http://localhost:5173

```
┌─────────────────────────┐
│   Browser              │
│   Port: 5173           │
│   React App Loads      │
└──────────────┬──────────┘
               │
               │ Loads index.html
               │ Runs main.jsx
               │ Renders App.jsx
               │
               ↓
        ┌──────────────┐
        │ AuthProvider │
        │ Checks Auth  │
        └──────┬───────┘
               │
               │ GET /auth/user (with withCredentials: true)
               │
               ↓
        HTTP REQUEST
        ┌─────────────────────────────────────────┐
        │ Browser → Backend                       │
        │ GET http://localhost/ron-gasstation/    │
        │     backend/auth/user                   │
        │                                         │
        │ Cookies: (none yet)                     │
        └────────────────┬────────────────────────┘
                         │
                         ↓
        ┌─────────────────────────────────────────┐
        │ Backend (PHP)                           │
        │ Port: 80 (Apache)                       │
        │ File: backend/index.php                 │
        │                                         │
        │ Checks: session_start()                 │
        │ Looks for: $_SESSION['user_id']         │
        │                                         │
        │ Result: NOT FOUND (empty)               │
        └────────────────┬────────────────────────┘
                         │
                         ↓
        HTTP RESPONSE
        ┌─────────────────────────────────────────┐
        │ Backend → Browser                       │
        │ Status: 401 Unauthorized                │
        │ Message: "Not logged in"                │
        │                                         │
        │ Cookies: (none)                         │
        └────────────────┬────────────────────────┘
                         │
                         ↓
        ┌──────────────────────────────────────────┐
        │ React App receives response              │
        │ user = null                              │
        │ Redirects to: /login                     │
        │                                          │
        │ 📄 LOGIN PAGE DISPLAYS                   │
        │                                          │
        │ ┌────────────────────────────────────┐  │
        │ │      Login Form                    │  │
        │ │  ┌──────────────────────────────┐ │  │
        │ │  │ Username: [____________]     │ │  │
        │ │  │ Password: [____________]     │ │  │
        │ │  │                              │ │  │
        │ │  │  [Login Button]              │ │  │
        │ │  └──────────────────────────────┘ │  │
        │ └────────────────────────────────────┘  │
        └──────────────────────────────────────────┘
```

---

### 👤 You Enter Credentials

```
┌────────────────────────────────────┐
│ Username: admin                    │
│ Password: password123              │
│                                    │
│ [Login Button Clicked ✓]           │
└────────────┬───────────────────────┘
             │
             ↓
React calls: useAuth().login(username, password)
             │
             ↓
        HTTP REQUEST
        ┌──────────────────────────────────────────┐
        │ Browser → Backend                        │
        │ POST /auth/login                         │
        │ Body: { username: "admin",               │
        │         password: "password123" }        │
        │                                          │
        │ Cookies: (empty - first request)         │
        └────────────┬─────────────────────────────┘
                     │
                     ↓
        ┌──────────────────────────────────────────┐
        │ Backend (PHP)                            │
        │ File: backend/controllers/AuthController │
        │ Method: login()                          │
        │                                          │
        │ 1. Receives: admin / password123         │
        │                                          │
        │ 2. Database Query #1:                    │
        │    SELECT * FROM users                   │
        │    WHERE username = 'admin'              │
        │                                          │
        │    Result: User found!                   │
        │    ├─ id: 1                              │
        │    ├─ username: admin                    │
        │    ├─ full_name: Administrator           │
        │    ├─ role_id: 1                         │
        │    ├─ branch_id: 1                       │
        │    ├─ password: (hashed)                 │
        │    └─ status: active                     │
        │                                          │
        │ 3. Verify password:                      │
        │    password_verify("password123",        │
        │                    hashed_password)      │
        │    Result: ✓ MATCH                       │
        │                                          │
        │ 4. Database Query #2:                    │
        │    SELECT * FROM roles WHERE id = 1     │
        │                                          │
        │    Result: Role found!                   │
        │    ├─ role_name: Administrator           │
        │    ├─ permissions: ['all']               │
        │    └─ description: Full access           │
        │                                          │
        │ 5. Database Query #3:                    │
        │    SELECT * FROM branches WHERE id = 1  │
        │                                          │
        │    Result: Branch found!                 │
        │    ├─ branch_name: Main Branch           │
        │    ├─ branch_code: MB-001                │
        │    └─ address: 123 Gas Street            │
        │                                          │
        │ 6. ✅ ALL CHECKS PASSED - CREATE SESSION│
        │                                          │
        │    $_SESSION['user_id'] = 1              │
        │    $_SESSION['username'] = 'admin'       │
        │    $_SESSION['full_name'] = 'Admin'      │
        │    $_SESSION['role_id'] = 1              │
        │    $_SESSION['role_name'] = 'Admin'      │
        │    $_SESSION['branch_id'] = 1            │
        │    $_SESSION['permissions'] = ['all']    │
        │                                          │
        │    ✓ SESSION CREATED & STORED IN PHP    │
        │                                          │
        │ 7. Database Query #4:                    │
        │    UPDATE users                          │
        │    SET last_login = NOW()                │
        │    WHERE id = 1                          │
        │                                          │
        │    Result: Updated ✓                     │
        │                                          │
        │ 8. Database Query #5:                    │
        │    INSERT INTO audit_logs (              │
        │      user_id=1, action='login',          │
        │      ip='127.0.0.1', timestamp=NOW()     │
        │    )                                     │
        │                                          │
        │    Result: Logged ✓                      │
        └────────────┬─────────────────────────────┘
                     │
                     ↓
        HTTP RESPONSE
        ┌──────────────────────────────────────────┐
        │ Backend → Browser                        │
        │ Status: 200 OK                           │
        │ Body: {                                  │
        │   success: true,                         │
        │   data: {                                │
        │     user: {                              │
        │       id: 1,                             │
        │       username: 'admin',                 │
        │       full_name: 'Administrator',        │
        │       role_name: 'Administrator',        │
        │       branch_id: 1,                      │
        │       permissions: ['all']               │
        │     }                                    │
        │   }                                      │
        │ }                                        │
        │                                          │
        │ Headers: Set-Cookie: PHPSESSID=abc123;   │
        │          Path=/; HttpOnly; SameSite=None │
        │                                          │
        │ ✓ SESSION COOKIE SENT TO BROWSER         │
        └────────────┬─────────────────────────────┘
                     │
                     ↓
        ┌──────────────────────────────────────────┐
        │ Browser receives response                │
        │                                          │
        │ 1. Stores session cookie:                │
        │    PHPSESSID = abc123                    │
        │                                          │
        │ 2. React updates state:                  │
        │    useAuth().user = {                    │
        │      id: 1,                              │
        │      username: 'admin',                  │
        │      ...                                 │
        │    }                                     │
        │                                          │
        │ 3. Redirects to: /dashboard              │
        │                                          │
        │ ✅ LOGIN SUCCESSFUL                      │
        └──────────────────────────────────────────┘
```

---

### 📊 Dashboard Loads (Session Active)

```
┌────────────────────────────────────┐
│ Dashboard Page Loads               │
│                                    │
│ useEffect(() => {                  │
│   fetchStats()                     │
│ }, [])                             │
│                                    │
│ Makes 4 Parallel API Calls:        │
└────────────┬───────────────────────┘
             │
      ┌──────┼──────┬──────┬────────┐
      ↓      ↓      ↓      ↓        ↓
   Call 1  Call 2  Call 3  Call 4  (All with withCredentials: true)
      │      │      │      │
      ↓      ↓      ↓      ↓
   GET /dashboard/stats
   GET /dashboard/charts?type=daily_sales
   GET /dashboard/charts?type=fuel_sales_by_type
   GET /dashboard/charts?type=payment_methods
      │      │      │      │
      ↓      ↓      ↓      ↓
        HTTP REQUESTS
        ┌────────────────────────────────────┐
        │ Browser → Backend                  │
        │ All requests include:              │
        │ Cookies: PHPSESSID=abc123          │
        │          (automatically!)          │
        └────────────┬───────────────────────┘
                     │
                     ↓
        ┌────────────────────────────────────┐
        │ Backend (PHP)                      │
        │ File: backend/index.php            │
        │ Routes to: DashboardController     │
        │                                    │
        │ For each request:                  │
        │ 1. session_start()                 │
        │    → Looks for PHPSESSID cookie    │
        │    → Found! ✓                      │
        │    → Loads $_SESSION data:         │
        │       $_SESSION['user_id'] = 1     │
        │       $_SESSION['branch_id'] = 1   │
        │       (etc.)                       │
        │                                    │
        │ 2. Auth::checkRole([...])          │
        │    → Checks $_SESSION['user_id']   │
        │    → NOT EMPTY! ✓                  │
        │    → User is authenticated!        │
        │                                    │
        │ 3. Allowed: Proceed with query     │
        │                                    │
        │ Call 1 Query:                      │
        │ SELECT COUNT(*), SUM(total_amount) │
        │ FROM sales                         │
        │ WHERE branch_id = 1                │
        │ Result: 150 sales, $5,000 total    │
        │                                    │
        │ Call 2 Query:                      │
        │ SELECT DATE(...), SUM(...)         │
        │ FROM sales                         │
        │ GROUP BY DATE(...)                 │
        │ Result: Daily breakdown            │
        │                                    │
        │ Call 3 Query:                      │
        │ SELECT ft.fuel_name, SUM(qty)      │
        │ FROM sale_items si                 │
        │ JOIN fuel_types ft                 │
        │ Result: Fuel sales breakdown       │
        │                                    │
        │ Call 4 Query:                      │
        │ SELECT payment_method, COUNT(*)    │
        │ FROM sales                         │
        │ GROUP BY payment_method            │
        │ Result: Payment method breakdown   │
        │                                    │
        │ ✅ ALL QUERIES EXECUTED            │
        └────────────┬───────────────────────┘
                     │
                     ↓
        HTTP RESPONSES (4 responses)
        Each response includes:
        - Status: 200 OK
        - Data: Statistics
        - Cookies: PHPSESSID (refreshed)
                     │
                     ↓
        ┌────────────────────────────────────┐
        │ React receives all 4 responses      │
        │                                    │
        │ Updates state with:                │
        │ - Total sales count                │
        │ - Total revenue                    │
        │ - Daily chart data                 │
        │ - Fuel breakdown data              │
        │ - Payment method breakdown         │
        │                                    │
        │ Renders:                           │
        │ ┌──────────────────────────────┐  │
        │ │        DASHBOARD             │  │
        │ ├──────────────────────────────┤  │
        │ │ 📊 Sales Stats        💰 Revenue │
        │ │ 150 transactions      ₱5,000.00  │
        │ │                                 │
        │ │ ⛽ Fuel Sales        💳 Payments │
        │ │ 1,200 liters         Cash: 3000 │
        │ │                      Card: 2000 │
        │ ├──────────────────────────────┤  │
        │ │        [Daily Chart]          │  │
        │ │ Sales over time ▲             │  │
        │ ├──────────────────────────────┤  │
        │ │      [Fuel Chart]             │  │
        │ │ 95 Octane, Diesel, etc.       │  │
        │ ├──────────────────────────────┤  │
        │ │   [Payment Methods Chart]     │  │
        │ │ Cash 60%, Card 40%            │  │
        │ └──────────────────────────────┘  │
        │                                    │
        │ ✅ DASHBOARD DISPLAYS ALL DATA     │
        └────────────────────────────────────┘
```

---

### 📦 You Navigate to Product Inventory

```
┌────────────────────────────────────┐
│ Click: Inventory → Product Inventory│
│                                    │
│ React Router navigates to:         │
│ URL: http://localhost:5173/        │
│      inventory/products            │
│                                    │
│ Component: ProductInventory.jsx    │
│ useEffect runs: fetchProducts()    │
└────────────┬───────────────────────┘
             │
             ↓
        HTTP REQUEST
        ┌──────────────────────────────────┐
        │ Browser → Backend                │
        │ GET /inventory/products          │
        │                                  │
        │ Cookies: PHPSESSID=abc123        │
        │          (automatically sent!)   │
        │                                  │
        │ Query params: search=''          │
        │               (search term)      │
        └────────────┬──────────────────────┘
                     │
                     ↓
        ┌──────────────────────────────────┐
        │ Backend (PHP)                    │
        │ File: backend/index.php          │
        │ Routes to: InventoryController   │
        │ Method: getProductInventory()    │
        │                                  │
        │ 1. session_start()               │
        │    → Loads PHPSESSID cookie      │
        │    → Restores $_SESSION          │
        │    → user_id = 1 ✓               │
        │    → branch_id = 1 ✓             │
        │                                  │
        │ 2. Auth::checkRole([             │
        │      'Administrator',            │
        │      'Manager'                   │
        │    ])                            │
        │    → Checks $_SESSION['user_id'] │
        │    → NOT EMPTY ✓                 │
        │    → Checks role_name            │
        │    → 'Administrator' ✓           │
        │    → HAS PERMISSION ✓            │
        │                                  │
        │ 3. Allowed! Execute query:       │
        │                                  │
        │    SELECT p.id,                  │
        │           p.product_code,        │
        │           p.barcode,             │
        │           p.product_name,        │
        │           p.purchase_price,      │
        │           p.selling_price,       │
        │           p.reorder_level,       │
        │           p.unit_of_measurement, │
        │           p.expiration_date,     │
        │           pc.category_name,      │
        │           s.supplier_name,       │
        │           pi.available_quantity, │
        │           pi.last_stock_update,  │
        │           CASE                   │
        │             WHEN pi.available_   │
        │             quantity <=          │
        │             p.reorder_level      │
        │             THEN 'low'           │
        │             WHEN pi.available_   │
        │             quantity = 0         │
        │             THEN 'out'           │
        │             ELSE 'normal'        │
        │           END stock_status       │
        │    FROM products p               │
        │    INNER JOIN product_inventory  │
        │      pi ON p.id = pi.product_id  │
        │    LEFT JOIN product_categories  │
        │      pc ON p.category_id=pc.id   │
        │    LEFT JOIN suppliers s         │
        │      ON p.supplier_id = s.id     │
        │    WHERE pi.branch_id = 1        │
        │      AND p.status = 'active'     │
        │    ORDER BY p.product_name       │
        │                                  │
        │ 4. Database executes query       │
        │    Tables accessed:              │
        │    - products (20 rows)          │
        │    - product_inventory (20)      │
        │    - product_categories (5)      │
        │    - suppliers (10)              │
        │                                  │
        │ 5. Results:                      │
        │    ┌─────────────────────────┐  │
        │    │ ID │ Name     │ Stock    │  │
        │    ├─────────────────────────┤  │
        │    │ 1  │ Soft Drink│ 50      │  │
        │    │ 2  │ Chips    │ 5 (low) │  │
        │    │ 3  │ Water    │ 0 (out) │  │
        │    │ 4  │ Snacks   │ 150     │  │
        │    │ 5  │ Coffee   │ 25 (low)│  │
        │    │... │  ...     │ ...     │  │
        │    └─────────────────────────┘  │
        └────────────┬──────────────────────┘
                     │
                     ↓
        HTTP RESPONSE
        ┌──────────────────────────────────┐
        │ Backend → Browser                │
        │ Status: 200 OK                   │
        │ Body: {                          │
        │   success: true,                 │
        │   data: [                        │
        │     {                            │
        │       id: 1,                     │
        │       product_name: 'Soft...',   │
        │       available_quantity: 50,    │
        │       category_name: 'Beverage', │
        │       supplier_name: 'ABC Co.',  │
        │       stock_status: 'normal',    │
        │       ...                        │
        │     },                           │
        │     {...},                       │
        │     ...                          │
        │   ]                              │
        │ }                                │
        │                                  │
        │ Cookies: PHPSESSID (maintained) │
        └────────────┬──────────────────────┘
                     │
                     ↓
        ┌──────────────────────────────────┐
        │ React receives response          │
        │                                  │
        │ Updates state:                   │
        │ setProducts(response.data.data)  │
        │                                  │
        │ Renders ProductInventory table:  │
        │                                  │
        │ ┌──────────────────────────────┐ │
        │ │ PRODUCT INVENTORY            │ │
        │ ├──────────────────────────────┤ │
        │ │ 🔍 Search: [____________]    │ │
        │ │                              │ │
        │ │ Product │Stock │ Category   │ │
        │ ├──────────────────────────────┤ │
        │ │Soft Drk│  50 │ Beverage   │ │
        │ │Chips   │  5  │ Snack (⚠️) │ │
        │ │Water   │  0  │ Beverage(X)│ │
        │ │Snacks  │ 150 │ Snack      │ │
        │ │Coffee  │  25 │ Beverage(⚠️)│
        │ ├──────────────────────────────┤ │
        │ │ Actions: Edit | +Stock | 📋  │ │
        │ └──────────────────────────────┘ │
        │                                  │
        │ ✅ ALL PRODUCTS LOADED & VISIBLE │
        │ ✅ DATABASE RECORDS DISPLAYED    │
        └──────────────────────────────────┘
```

---

## 🎯 Key Takeaways

### Session Management
```
✓ Login creates PHP session with user data
✓ Session cookie sent to browser
✓ Browser automatically sends cookie with every request
✓ Backend verifies session on every request
✓ No session? No data access
✓ Session valid? All data accessible
```

### Database Access
```
Before Login:          After Login:
No session             Session active
  ↓                       ↓
No authentication      Authenticated
  ↓                       ↓
Access Denied          Full database access
  ↓                       ↓
"Please login"         All records visible
error
```

### What Happens Behind the Scenes
```
1. Session Cookie Management
   - Created on login
   - Stored in browser
   - Sent with every request
   - Maintained across pages

2. Database Queries
   - User + roles + branches (login)
   - Audit logs (every action)
   - Products + inventory (product page)
   - Sales + transactions (dashboard)

3. Security Checks
   - Session verification
   - Role-based access
   - Branch filtering
   - Audit logging

4. Data Flow
   Browser → Backend API → Database
   Session cookie ensures user is authenticated
   Branch ID filters data to user's branch
   Role determines what operations are allowed
```

---

## ✅ Summary

When you login to the gas station app:

1. **React** ↔ **Backend** ↔ **MySQL** all connect
2. **Session** is created and stored in PHP
3. **Cookie** is sent to browser and remembered
4. **Every request** includes the session cookie
5. **Backend** verifies session before returning data
6. **All database records** become accessible
7. **Data displays** in tables, charts, and reports

**You can now see:**
✓ All products with stock levels
✓ All sales transactions
✓ All fuel inventory
✓ All customers and suppliers
✓ All reports and analytics

**Everything tied together by one session cookie!** 🎉

