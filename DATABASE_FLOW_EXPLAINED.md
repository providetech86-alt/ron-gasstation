# 🗄️ Database Flow: What Happens When You Login

## Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│ 1. YOU OPEN THE WEBSITE                                             │
│    URL: http://localhost:5173                                       │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 2. REACT APP LOADS                                                  │
│    - main.jsx starts                                                │
│    - App.jsx initializes routing                                    │
│    - AuthProvider starts (from context/AuthContext.jsx)             │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 3. AUTH PROVIDER CHECKS SESSION                                     │
│    - Calls checkAuth() on component mount                           │
│    - Makes HTTP GET to /auth/user                                   │
│    - Sent to: http://localhost/ron-gasstation/backend/auth/user     │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 4. BACKEND RECEIVES REQUEST                                         │
│    - File: backend/index.php                                        │
│    - Routes to: AuthController::getCurrentUser()                    │
│    - Checks if PHP session exists                                   │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 5a. NO SESSION YET (First Visit)                                    │
│    ✗ No user logged in                                              │
│    ✗ $_SESSION['user_id'] is empty                                  │
│    → Returns error: "Not logged in"                                 │
│    → React redirects to /login page                                 │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 6. LOGIN FORM DISPLAYS                                              │
│    - File: pages/Login.jsx                                          │
│    - Shows: Username & Password inputs                              │
│    - User enters: admin / password123                               │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 7. YOU CLICK LOGIN BUTTON                                           │
│    - Calls: useAuth().login(username, password)                     │
│    - Makes HTTP POST to /auth/login                                 │
│    - Sends JSON: { username: "admin", password: "password123" }     │
│    - Sent to: http://localhost/ron-gasstation/backend/auth/login    │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 8. BACKEND PROCESSES LOGIN                                          │
│    - File: backend/controllers/AuthController.php                   │
│    - Method: login()                                                │
│    - Receives username & password                                   │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 9. DATABASE QUERY #1: FIND USER                                     │
│    ┌───────────────────────────────────────────────────────────┐   │
│    │ SELECT u.*, r.role_name, r.permissions, b.branch_name    │   │
│    │ FROM users u                                              │   │
│    │ INNER JOIN roles r ON u.role_id = r.id                   │   │
│    │ LEFT JOIN branches b ON u.branch_id = b.id               │   │
│    │ WHERE u.username = 'admin' AND u.status = 'active'       │   │
│    └───────────────────────────────────────────────────────────┘   │
│                                                                     │
│    Database: gasoline_station_db                                   │
│    Tables Accessed:                                                │
│    - users (find the admin user)                                   │
│    - roles (get admin's permissions)                               │
│    - branches (get branch info)                                    │
│                                                                     │
│    Result: User record with role and branch info                   │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 10. VERIFY PASSWORD                                                 │
│    - Compares: password_verify("password123", hashed_password)     │
│    - If matches: Continue                                           │
│    - If not: Return error "Invalid username or password"            │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 11. CREATE PHP SESSION                                              │
│    - Sets $_SESSION['user_id'] = 1                                  │
│    - Sets $_SESSION['username'] = 'admin'                           │
│    - Sets $_SESSION['full_name'] = 'Administrator'                  │
│    - Sets $_SESSION['role_id'] = 1                                  │
│    - Sets $_SESSION['role_name'] = 'Administrator'                  │
│    - Sets $_SESSION['branch_id'] = 1                                │
│    - Sets $_SESSION['permissions'] = [...]                          │
│                                                                     │
│    ✓ SESSION CREATED & STORED IN PHP                               │
│    ✓ BROWSER RECEIVES SESSION COOKIE                               │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 12. DATABASE QUERY #2: UPDATE LAST LOGIN                            │
│    ┌───────────────────────────────────────────────────────────┐   │
│    │ UPDATE users                                              │   │
│    │ SET last_login = NOW()                                    │   │
│    │ WHERE id = 1                                              │   │
│    └───────────────────────────────────────────────────────────┘   │
│                                                                     │
│    - Updates: users table                                           │
│    - Records: When user last logged in                              │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 13. DATABASE QUERY #3: LOG AUDIT TRAIL                              │
│    ┌───────────────────────────────────────────────────────────┐   │
│    │ INSERT INTO audit_logs                                    │   │
│    │ (user_id, action_type, table_name, ip_address, ...)       │   │
│    │ VALUES (1, 'login', 'users', '127.0.0.1', ...)            │   │
│    └───────────────────────────────────────────────────────────┘   │
│                                                                     │
│    - Logs: audit_logs table                                        │
│    - Records: Who logged in and when                               │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 14. RETURN LOGIN SUCCESS                                            │
│    - Response sent with:                                            │
│      ✓ User data (id, username, role, etc.)                        │
│      ✓ Permissions array                                            │
│      ✓ Set-Cookie header (PHP session cookie)                      │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 15. REACT STORES USER DATA                                          │
│    - Updates: useAuth().user state                                  │
│    - Browser: Stores session cookie automatically                   │
│    - Redirects: To /dashboard                                       │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 16. DASHBOARD LOADS                                                 │
│    - File: pages/Dashboard.jsx                                      │
│    - Makes 4 API requests:                                          │
│      1. GET /dashboard/stats                                        │
│      2. GET /dashboard/charts?type=daily_sales                      │
│      3. GET /dashboard/charts?type=fuel_sales_by_type               │
│      4. GET /dashboard/charts?type=payment_methods                  │
│    - Browser includes: Session cookie with each request             │
│    - Sent to: http://localhost/ron-gasstation/backend/...           │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 17. BACKEND RECEIVES DASHBOARD REQUESTS                             │
│    - File: backend/index.php                                        │
│    - Routes to: DashboardController                                 │
│    - Checks: Auth::checkRole(['Administrator', 'Manager'])          │
│    - Validates: $_SESSION['user_id'] exists (IT DOES NOW!)          │
│    - Allowed: ✓ User is logged in and authenticated                 │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 18. DATABASE QUERIES FOR DASHBOARD STATS                            │
│    ┌───────────────────────────────────────────────────────────┐   │
│    │ Query 1: Get sales statistics                             │   │
│    │ SELECT COUNT(*), SUM(total_amount) FROM sales             │   │
│    │                                                            │   │
│    │ Query 2: Get daily sales data                             │   │
│    │ SELECT DATE(transaction_date), SUM(total_amount)          │   │
│    │ FROM sales GROUP BY DATE(transaction_date)                │   │
│    │                                                            │   │
│    │ Query 3: Get fuel sales by type                           │   │
│    │ SELECT ft.fuel_name, SUM(si.quantity)                     │   │
│    │ FROM sale_items si                                        │   │
│    │ JOIN fuel_types ft ON si.fuel_type_id = ft.id             │   │
│    │                                                            │   │
│    │ Query 4: Get payment method breakdown                     │   │
│    │ SELECT payment_method, COUNT(*), SUM(amount_paid)         │   │
│    │ FROM sales GROUP BY payment_method                        │   │
│    └───────────────────────────────────────────────────────────┘   │
│                                                                     │
│    Tables Accessed (READ ONLY):                                    │
│    - sales                                                          │
│    - sale_items                                                     │
│    - fuel_types                                                     │
│    - customers (for loyalty data)                                   │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 19. REACT RECEIVES DASHBOARD DATA                                   │
│    - Response includes:                                             │
│      ✓ Total sales count & amount                                  │
│      ✓ Daily sales chart data                                       │
│      ✓ Fuel sales breakdown                                         │
│      ✓ Payment methods breakdown                                    │
│    - Charts render on dashboard                                     │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 20. USER CLICKS "INVENTORY > PRODUCT INVENTORY"                     │
│    - Navigates to: /inventory/products                              │
│    - File: pages/ProductInventory.jsx                               │
│    - useEffect triggers fetchProducts()                             │
│    - Makes HTTP GET to /inventory/products                          │
│    - Sent to: http://localhost/ron-gasstation/backend/inventory/... │
│    - Browser includes: Session cookie automatically                 │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 21. BACKEND PROCESSES PRODUCT INVENTORY REQUEST                     │
│    - File: backend/controllers/InventoryController.php              │
│    - Method: getProductInventory()                                  │
│    - Checks: Auth::checkRole(['Administrator', 'Manager'])          │
│    - Gets: Current user from $_SESSION (session already exists!)    │
│    - Allowed: ✓ Authenticated & has permission                      │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 22. DATABASE QUERY: GET ALL PRODUCTS                                │
│    ┌───────────────────────────────────────────────────────────┐   │
│    │ SELECT                                                    │   │
│    │   p.id, p.product_code, p.barcode, p.product_name,       │   │
│    │   p.purchase_price, p.selling_price, p.reorder_level,    │   │
│    │   p.unit_of_measurement, p.expiration_date,              │   │
│    │   pc.category_name, s.supplier_name,                     │   │
│    │   pi.available_quantity, pi.last_stock_update,           │   │
│    │   CASE WHEN pi.available_quantity <= p.reorder_level     │   │
│    │     THEN 'low'                                            │   │
│    │     WHEN pi.available_quantity = 0 THEN 'out'             │   │
│    │     ELSE 'normal' END as stock_status                     │   │
│    │ FROM products p                                            │   │
│    │ INNER JOIN product_inventory pi                           │   │
│    │   ON p.id = pi.product_id                                 │   │
│    │ LEFT JOIN product_categories pc                           │   │
│    │   ON p.category_id = pc.id                                │   │
│    │ LEFT JOIN suppliers s ON p.supplier_id = s.id             │   │
│    │ WHERE pi.branch_id = 1 AND p.status = 'active'            │   │
│    │ ORDER BY p.product_name                                   │   │
│    └───────────────────────────────────────────────────────────┘   │
│                                                                     │
│    Tables Accessed (READ ONLY):                                    │
│    - products (all product details)                                │
│    - product_inventory (stock levels per branch)                   │
│    - product_categories (category names)                           │
│    - suppliers (supplier names)                                    │
│                                                                     │
│    Example Result:                                                 │
│    ┌─────────────────────────────────────────────────────────┐    │
│    │ ID │ Name        │ Stock │ Status │ Price │ Category    │    │
│    ├─────────────────────────────────────────────────────────┤    │
│    │ 1  │ Soft Drink  │ 50    │ normal │ 50.00 │ Beverage    │    │
│    │ 2  │ Chips       │ 5     │ low    │ 35.00 │ Snack       │    │
│    │ 3  │ Water       │ 0     │ out    │ 20.00 │ Beverage    │    │
│    └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 23. REACT RECEIVES PRODUCT DATA                                     │
│    - Response includes: Array of all products with:                 │
│      ✓ Product names, codes, barcodes                              │
│      ✓ Stock levels (available_quantity)                            │
│      ✓ Prices (purchase & selling)                                  │
│      ✓ Category & supplier info                                     │
│      ✓ Stock status (normal/low/out)                                │
│    - Updates: products state                                        │
│    - Renders: Table with all records                                │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 24. ✅ PRODUCT INVENTORY PAGE DISPLAYS                              │
│    - Shows: All gas station products in a table                     │
│    - Columns: Product name, stock, status, price, etc.              │
│    - Actions: Edit, Stock In, View History buttons                  │
│    - User can now: Search, filter, add products, etc.               │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Database Tables Used in This Flow

### During Login:
1. **users** - Find user by username
2. **roles** - Get user's role and permissions
3. **branches** - Get branch information
4. **audit_logs** - Record login event

### During Dashboard Load:
1. **sales** - Calculate sales statistics
2. **sale_items** - Get detailed sales items
3. **fuel_types** - Get fuel type names
4. **customers** - Customer-related stats

### During Product Inventory Load:
1. **products** - Get all product details
2. **product_inventory** - Get stock levels by branch
3. **product_categories** - Get category names
4. **suppliers** - Get supplier names

---

## 🔄 Session Flow Summary

```
No Session
    ↓
You Login (POST /auth/login)
    ↓
Backend creates PHP Session ($_SESSION set)
    ↓
Browser receives Session Cookie
    ↓
Session Cookie stored in Browser
    ↓
Session Cookie sent with EVERY request (withCredentials: true)
    ↓
Backend checks $_SESSION (Session exists!)
    ↓
✓ Authenticated! Access granted
    ↓
You can see ALL records from database
```

---

## 🔐 Security Flow

1. **Login** → Password verified against hash
2. **Session Created** → User data stored in PHP session
3. **Cookie Sent** → Secure session cookie to browser
4. **Every Request** → Cookie verified on backend
5. **Role Check** → Verify user has permission
6. **Database Query** → Execute with branch_id from session

---

## 📝 Key Points

✅ **Sessions** - PHP sessions are created on login and persist across requests
✅ **Cookies** - Browser automatically sends session cookie with each request
✅ **Authentication** - Backend verifies session exists before allowing queries
✅ **Authorization** - Role-based access control via Auth::checkRole()
✅ **Multi-branch** - Queries filtered by branch_id from session
✅ **Audit Trail** - Every action logged to audit_logs table
✅ **Database** - All data stored in `gasoline_station_db` MySQL database

---

**Result:** When you login and navigate to Product Inventory, the system:
1. Verifies your session is valid
2. Queries the database for your branch's products
3. Displays all products, stock levels, prices, and categories
4. All 26 tables are connected and working together seamlessly

