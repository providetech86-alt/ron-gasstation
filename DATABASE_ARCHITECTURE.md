# 🏗️ Complete System Architecture Diagram

## End-to-End System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                          YOUR COMPUTER (XAMPP)                             │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │                                                                    │   │
│  │  LAYER 1: FRONTEND (React Application)                            │   │
│  │  ═══════════════════════════════════════════════════════════════  │   │
│  │                                                                    │   │
│  │  Port: 5173                                                        │   │
│  │  Technology: React.js, Vite, Tailwind CSS                         │   │
│  │  Location: c:\xampp\htdocs\ron-gasstation\gasoline-station-app     │   │
│  │                                                                    │   │
│  │  Components:                                                       │   │
│  │  ├── App.jsx (Main router)                                        │   │
│  │  ├── AuthContext (Session management)                             │   │
│  │  ├── Pages:                                                        │   │
│  │  │   ├── Login.jsx                                                │   │
│  │  │   ├── Dashboard.jsx                                            │   │
│  │  │   ├── ProductInventory.jsx                                     │   │
│  │  │   ├── FuelInventory.jsx                                        │   │
│  │  │   ├── Suppliers.jsx                                            │   │
│  │  │   ├── Reports (5 types)                                        │   │
│  │  │   └── ...                                                      │   │
│  │  └── Services: axios (HTTP client)                                │   │
│  │                                                                    │   │
│  │  User Interactions:                                                │   │
│  │  - Type username/password                                          │   │
│  │  - Click buttons                                                   │   │
│  │  - View tables & charts                                            │   │
│  │  - Perform CRUD operations                                         │   │
│  │                                                                    │   │
│  └────────┬─────────────────────────────────────────────────────────┘   │
│           │                                                              │
│           │ HTTP Requests                                               │
│           │ (with axios + withCredentials: true)                        │
│           │                                                              │
│           ↓                                                              │
│  ┌────────────────────────────────────────────────────────────────────┐  │
│  │                                                                    │  │
│  │  LAYER 2: BACKEND API (PHP)                                       │  │
│  │  ═══════════════════════════════════════════════════════════════  │  │
│  │                                                                    │  │
│  │  Port: 80 (Apache Web Server)                                     │  │
│  │  Technology: PHP 8.x + Apache                                     │  │
│  │  Location: c:\xampp\htdocs\ron-gasstation\backend\                │  │
│  │                                                                    │  │
│  │  Entry Point:                                                     │  │
│  │  └── index.php (Router)                                           │  │
│  │      ├── Checks request path                                      │  │
│  │      ├── Routes to appropriate controller                         │  │
│  │      └── Returns JSON response                                    │  │
│  │                                                                    │  │
│  │  Controllers:                                                     │  │
│  │  ├── AuthController (login/logout)                               │  │
│  │  ├── DashboardController (stats & charts)                        │  │
│  │  ├── InventoryController (products & fuel)                       │  │
│  │  ├── POSController (point of sale)                               │  │
│  │  ├── SupplierController (suppliers)                              │  │
│  │  ├── CustomerController (customers)                              │  │
│  │  ├── LoyaltyController (loyalty program)                         │  │
│  │  ├── VoucherController (vouchers)                                │  │
│  │  ├── UserManagementController (users)                            │  │
│  │  ├── SystemSettingsController (settings)                         │  │
│  │  ├── ReportsController (reports)                                 │  │
│  │  ├── FuelDeliveryController (deliveries)                         │  │
│  │  └── ... (12 total controllers)                                  │  │
│  │                                                                    │  │
│  │  Middleware:                                                      │  │
│  │  ├── Auth.php (Authentication & authorization)                   │  │
│  │  │   ├── Checks if $_SESSION['user_id'] exists                   │  │
│  │  │   ├── Verifies user has correct role                          │  │
│  │  │   └── Returns 401 if not authenticated                        │  │
│  │  └── CORS config (Cross-Origin Resource Sharing)                 │  │
│  │                                                                    │  │
│  │  Session Management:                                              │  │
│  │  ├── session_start() - Loads/creates PHP session                 │  │
│  │  ├── $_SESSION variables:                                         │  │
│  │  │   ├── user_id (1, 2, 3, etc.)                                 │  │
│  │  │   ├── username ('admin', 'manager', 'cashier1', etc.)         │  │
│  │  │   ├── role_id (1, 2, 3)                                       │  │
│  │  │   ├── role_name ('Administrator', 'Manager', 'Cashier')       │  │
│  │  │   ├── branch_id (1 or more)                                   │  │
│  │  │   ├── full_name                                               │  │
│  │  │   └── permissions (array)                                     │  │
│  │  └── Session cookie: PHPSESSID (sent to browser)                 │  │
│  │                                                                    │  │
│  │  Request Processing:                                              │  │
│  │  1. Receive HTTP request (GET, POST, PUT, DELETE)                │  │
│  │  2. Start session (session_start())                              │  │
│  │  3. Check authentication (Auth::validate())                      │  │
│  │  4. Check authorization (Auth::checkRole())                      │  │
│  │  5. Get user info from $_SESSION                                 │  │
│  │  6. Build database query (usually filtered by branch_id)         │  │
│  │  7. Execute query                                                │  │
│  │  8. Format response                                              │  │
│  │  9. Send JSON response with Set-Cookie header                    │  │
│  │                                                                    │  │
│  │  Helpers:                                                         │  │
│  │  └── Response.php (Standardized responses)                        │  │
│  │      ├── success() - 200 OK                                       │  │
│  │      ├── error() - 400 Bad Request                                │  │
│  │      ├── unauthorized() - 401 Unauthorized                        │  │
│  │      ├── forbidden() - 403 Forbidden                              │  │
│  │      └── serverError() - 500 Server Error                         │  │
│  │                                                                    │  │
│  └────────┬─────────────────────────────────────────────────────────┘  │
│           │                                                              │
│           │ SQL Queries                                                 │
│           │ (via PDO - PHP Data Objects)                                │
│           │                                                              │
│           ↓                                                              │
│  ┌────────────────────────────────────────────────────────────────────┐  │
│  │                                                                    │  │
│  │  LAYER 3: DATABASE (MySQL)                                        │  │
│  │  ═══════════════════════════════════════════════════════════════  │  │
│  │                                                                    │  │
│  │  Port: 3306                                                       │  │
│  │  Technology: MySQL 5.7+ / MariaDB                                 │  │
│  │  Database Name: gasoline_station_db                               │  │
│  │  Location: XAMPP MySQL Server                                     │  │
│  │                                                                    │  │
│  │  Connection Method:                                               │  │
│  │  PDO('mysql:host=localhost;dbname=gasoline_station_db')           │  │
│  │  Username: root                                                    │  │
│  │  Password: (empty/blank)                                           │  │
│  │                                                                    │  │
│  │  Tables (26 total):                                               │  │
│  │  ├── Authentication & Users (3)                                   │  │
│  │  │   ├── users (login accounts)                                   │  │
│  │  │   ├── roles (admin, manager, cashier)                          │  │
│  │  │   └── branches (store locations)                               │  │
│  │  │                                                                │  │
│  │  ├── Inventory & Products (10)                                    │  │
│  │  │   ├── products (product master list)                           │  │
│  │  │   ├── product_inventory (stock per branch)                     │  │
│  │  │   ├── product_categories (categories)                          │  │
│  │  │   ├── product_stock_movements (audit trail)                    │  │
│  │  │   ├── fuel_types (fuel types)                                  │  │
│  │  │   ├── fuel_inventory (fuel stock per branch)                   │  │
│  │  │   ├── fuel_deliveries (delivery tracking)                      │  │
│  │  │   ├── fuel_stock_movements (fuel audit trail)                  │  │
│  │  │   ├── suppliers (vendor master list)                           │  │
│  │  │   └── cashier_shifts (shift management)                        │  │
│  │  │                                                                │  │
│  │  ├── Sales & Transactions (8)                                     │  │
│  │  │   ├── sales (transactions)                                     │  │
│  │  │   ├── sale_items (products/fuel in sale)                       │  │
│  │  │   ├── sale_payments (payment methods)                          │  │
│  │  │   ├── sale_discounts (discounts applied)                       │  │
│  │  │   ├── refunds (refund records)                                 │  │
│  │  │   ├── cashier_shifts (shift management)                        │  │
│  │  │   ├── cashier_shift_transactions (shift items)                 │  │
│  │  │   └── audit_logs (complete activity log)                       │  │
│  │  │                                                                │  │
│  │  ├── Customer & Loyalty (5)                                       │  │
│  │  │   ├── customers (customer directory)                           │  │
│  │  │   ├── loyalty_cards (loyalty program)                          │  │
│  │  │   ├── loyalty_points_transactions (points history)             │  │
│  │  │   ├── voucher_cards (discount vouchers)                        │  │
│  │  │   └── voucher_redemptions (voucher history)                    │  │
│  │  │                                                                │  │
│  │  └── System (1)                                                   │  │
│  │      └── system_settings (configuration)                          │  │
│  │                                                                    │  │
│  │  Data Types Used:                                                 │  │
│  │  - INT (IDs)                                                      │  │
│  │  - VARCHAR (text/codes)                                           │  │
│  │  - DECIMAL (money/quantities)                                     │  │
│  │  - DATE/TIMESTAMP (dates)                                         │  │
│  │  - ENUM (statuses)                                                │  │
│  │  - JSON (complex data)                                            │  │
│  │  - TEXT (descriptions)                                            │  │
│  │                                                                    │  │
│  │  Relationships:                                                   │  │
│  │  - 50+ Foreign Keys                                               │  │
│  │  - 1:1, 1:Many, Many:Many relationships                           │  │
│  │  - ON DELETE CASCADE for data integrity                           │  │
│  │  - Proper normalization (3NF)                                     │  │
│  │                                                                    │  │
│  │  Indexes (40+):                                                   │  │
│  │  - PRIMARY KEYs on all tables                                     │  │
│  │  - FOREIGN KEYs for relationships                                 │  │
│  │  - Regular indexes on frequently queried columns                  │  │
│  │  - UNIQUE indexes on codes/identifiers                            │  │
│  │                                                                    │  │
│  │  Query Examples:                                                  │  │
│  │  - SELECT * FROM users WHERE username='admin'                     │  │
│  │  - SELECT p.*, pi.available_quantity                              │  │
│  │    FROM products p                                                │  │
│  │    JOIN product_inventory pi                                      │  │
│  │    WHERE pi.branch_id = 1                                         │  │
│  │  - INSERT INTO audit_logs (user_id, action, ...)                  │  │
│  │  - UPDATE sales SET transaction_status='completed'                │  │
│  │                                                                    │  │
│  └────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Sequence

### Scenario: User Logs In and Views Product Inventory

```
┌────────────────────────────────────────────────────────────────────┐
│ STEP 1: User opens http://localhost:5173                          │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│ Browser                    React App              Backend      MySQL│
│    │                           │                    │            │ │
│    │─────────────────────────->│                    │            │ │
│    │   Load app               │                    │            │ │
│    │                          │                    │            │ │
│    │                          │─────GET /auth/user│            │ │
│    │                          │─────────────────->│            │ │
│    │                          │                   │            │ │
│    │                          │                   │ No session!│ │
│    │                          │                   │ No query   │ │
│    │                          │                   │            │ │
│    │                          │<────401 not logged│            │ │
│    │                          │                   │            │ │
│    │<────────login page───────│                   │            │ │
│    │   (no DB access yet)     │                   │            │ │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────┐
│ STEP 2: User enters admin/password123 and clicks Login            │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│ Browser                    React App              Backend      MySQL│
│    │                           │                    │            │ │
│    │─────────────────────────->│                    │            │ │
│    │   User typed             │                    │            │ │
│    │   username & password    │                    │            │ │
│    │                          │─────POST /auth/login            │ │
│    │                          │  {admin,password123}            │ │
│    │                          │─────────────────->│            │ │
│    │                          │                   │            │ │
│    │                          │                   │ SELECT * FROM users
│    │                          │                   │   WHERE username=admin
│    │                          │                   │            │ │
│    │                          │                   │<─────────user data
│    │                          │                   │   id:1, name: admin
│    │                          │                   │   password: (hash)
│    │                          │                   │            │ │
│    │                          │                   │ password_verify()
│    │                          │                   │   MATCH! ✓  │ │
│    │                          │                   │            │ │
│    │                          │                   │ SELECT * FROM roles
│    │                          │                   │   WHERE id=1
│    │                          │                   │            │ │
│    │                          │                   │<────role: Administrator
│    │                          │                   │            │ │
│    │                          │                   │ SELECT * FROM branches
│    │                          │                   │   WHERE id=1
│    │                          │                   │            │ │
│    │                          │                   │<────Main Branch
│    │                          │                   │            │ │
│    │                          │                   │ $_SESSION['user_id']=1
│    │                          │                   │ $_SESSION['role_id']=1
│    │                          │                   │ $_SESSION['branch_id']=1
│    │                          │                   │            │ │
│    │                          │                   │ INSERT INTO audit_logs
│    │                          │                   │   (login record)
│    │                          │                   │            │ │
│    │                          │                   │            ├->logged
│    │                          │                   │            │ │
│    │                          │                   │ UPDATE users
│    │                          │                   │   SET last_login=NOW()
│    │                          │                   │            │ │
│    │                          │                   │            ├->updated
│    │                          │                   │            │ │
│    │                          │<────200 OK + user data         │ │
│    │                          │  + Set-Cookie: PHPSESSID=abc123│ │
│    │                          │                   │            │ │
│    │<─────redirect dashboard─│                   │            │ │
│       + store session cookie  │                   │            │ │
│    │   PHPSESSID=abc123       │                   │            │ │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────┐
│ STEP 3: Dashboard loads and displays data                         │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│ Browser                    React App              Backend      MySQL│
│    │                           │                    │            │ │
│    │─────────────────────────->│                    │            │ │
│    │   Dashboard render       │                    │            │ │
│    │                          │─────GET /dashboard/stats       │ │
│    │                          │  + Cookie: PHPSESSID=abc123    │ │
│    │                          │─────────────────->│            │ │
│    │                          │                   │            │ │
│    │                          │                   │ session_start()
│    │                          │                   │   Loads PHPSESSID
│    │                          │                   │   $_SESSION['user_id']=1 ✓
│    │                          │                   │            │ │
│    │                          │                   │ Auth::checkRole()
│    │                          │                   │   AUTHENTICATED ✓
│    │                          │                   │            │ │
│    │                          │                   │ SELECT COUNT(*),SUM(*)
│    │                          │                   │   FROM sales
│    │                          │                   │   WHERE branch_id=1
│    │                          │                   │            │ │
│    │                          │                   │            ├->150 sales
│    │                          │                   │            │ ₱5000 total
│    │                          │                   │ SELECT... FROM customers
│    │                          │                   │            │ │
│    │                          │                   │            ├->500 customers
│    │                          │                   │ SELECT... FROM fuel_inventory
│    │                          │                   │            │ │
│    │                          │                   │            ├->4 fuel types
│    │                          │                   │            │ │
│    │                          │<────200 OK + stats             │ │
│    │                          │  {sales: 150, ...}             │ │
│    │                          │                   │            │ │
│    │<────dashboard display───│                   │            │ │
│    │  8 stat cards + 3 charts│                   │            │ │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────┐
│ STEP 4: User clicks "Inventory > Product Inventory"              │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│ Browser                    React App              Backend      MySQL│
│    │                           │                    │            │ │
│    │                          │─────GET /inventory/products    │ │
│    │                          │  + Cookie: PHPSESSID=abc123    │ │
│    │                          │─────────────────->│            │ │
│    │                          │                   │            │ │
│    │                          │                   │ session_start()
│    │                          │                   │   PHPSESSID found!
│    │                          │                   │   $_SESSION loaded ✓
│    │                          │                   │            │ │
│    │                          │                   │ Auth::checkRole()
│    │                          │                   │   ['Admin','Manager']
│    │                          │                   │   user.role='Administrator' ✓
│    │                          │                   │            │ │
│    │                          │                   │ $branchId = 1
│    │                          │                   │            │ │
│    │                          │                   │ SELECT p.*, pc.*, s.*,
│    │                          │                   │        pi.available_quantity
│    │                          │                   │ FROM products p
│    │                          │                   │ JOIN product_inventory pi
│    │                          │                   │ JOIN product_categories pc
│    │                          │                   │ JOIN suppliers s
│    │                          │                   │ WHERE pi.branch_id=1
│    │                          │                   │   AND p.status='active'
│    │                          │                   │            │ │
│    │                          │                   │            ├->20 products
│    │                          │                   │            │  ├─ Soft Drink
│    │                          │                   │            │  │  stock: 50
│    │                          │                   │            │  ├─ Chips
│    │                          │                   │            │  │  stock: 5
│    │                          │                   │            │  ├─ Water
│    │                          │                   │            │  │  stock: 0
│    │                          │                   │            │  └─ ...
│    │                          │                   │            │ │
│    │                          │<────200 OK + products          │ │
│    │                          │  [{name, stock, ...}, ...]     │ │
│    │                          │                   │            │ │
│    │<────product table────────│                   │            │ │
│    │  All 20 products visible │                   │            │ │
│    │  with stock levels       │                   │            │ │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Session Management Architecture

```
┌──────────────────────────────────────────────────────┐
│          SESSION COOKIE LIFECYCLE                    │
├──────────────────────────────────────────────────────┤
│                                                      │
│  1. LOGIN                                            │
│     Backend creates: $_SESSION['user_id'] = 1        │
│     Sends: Set-Cookie: PHPSESSID=abc123              │
│     ↓                                                │
│  2. BROWSER STORES                                   │
│     Stores cookie: PHPSESSID=abc123                  │
│     Marked: Path=/, HttpOnly, SameSite=None          │
│     ↓                                                │
│  3. EVERY REQUEST                                    │
│     Browser includes: Cookie: PHPSESSID=abc123       │
│     With every GET/POST/PUT/DELETE request           │
│     ↓                                                │
│  4. BACKEND RECOGNIZES                               │
│     Receives: PHPSESSID=abc123 in request            │
│     Calls: session_start()                           │
│     Loads: $_SESSION data from server storage        │
│     ↓                                                │
│  5. AUTHENTICATED                                    │
│     $_SESSION['user_id'] = 1 (found!)                │
│     User is authenticated for this request           │
│     Can query database                               │
│     ↓                                                │
│  6. LOGOUT                                           │
│     Backend: session_destroy()                       │
│     Browser: Cookie deleted                          │
│     Next request: No PHPSESSID sent                  │
│     Result: Redirects to login                       │
│     ↓                                                │
│  7. SESSION EXPIRES (default: 24 mins)               │
│     If cookie not sent for 24 mins                   │
│     Backend: Session file deleted                    │
│     Next request: Old cookie rejected                │
│     Result: Redirects to login                       │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## 📡 API Endpoint Architecture

```
Frontend Request
      ↓
http://localhost:5173
      ↓
React Component
      ↓
axios.get/post/put/delete(url, data, {withCredentials: true})
      ↓
Browser
  - Adds session cookie automatically
  - Sets headers
  - Encodes data
      ↓
HTTP Request
  - Method: GET/POST/PUT/DELETE
  - URL: /inventory/products
  - Headers: {...}
  - Cookies: PHPSESSID=abc123
  - Body (if POST): {JSON data}
      ↓
Network
      ↓
Port 80 (Apache)
      ↓
backend/index.php
  - parse_url() gets /inventory/products
  - Routes to InventoryController
  - Calls getProductInventory()
      ↓
InventoryController
  - require config/database.php
  - $db = new Database()
  - $conn = $db->getConnection()
  - Calls Auth::checkRole()
      ↓
Auth::checkRole()
  - session_start() loads PHPSESSID
  - Checks $_SESSION['user_id']
  - Checks $_SESSION['role_name']
  - If valid: return user data
  - If invalid: Response::forbidden()
      ↓
Database::getConnection()
  - new PDO(mysql:localhost;dbname=...)
  - Connects to MySQL port 3306
      ↓
If Authenticated:
  - Execute prepared statement
  - Bind parameters
  - Query database
  - Fetch results
  - Close statement
      ↓
Return response
  - Response::success($data)
  - Set headers
  - Echo JSON
      ↓
HTTP Response
  - Status: 200 OK
  - Headers: Content-Type: application/json
  - Cookies: PHPSESSID (maintained)
  - Body: JSON data
      ↓
Browser
  - Updates session cookie
  - Receives response
      ↓
React
  - Promise resolved
  - Update component state
  - Re-render with new data
      ↓
UI
  - Display table/chart
  - User sees data
```

---

## 🎯 Key Connection Points

### Connection 1: Browser ↔ React (Local)
```
No network required
Direct JavaScript execution
Memory-based state
LocalStorage for persistence
```

### Connection 2: React ↔ Backend (HTTP)
```
Protocol: HTTP (not HTTPS in development)
Address: http://localhost/ron-gasstation/backend
Port: 80 (Apache)
Method: axios with withCredentials: true
Cookies: Automatically sent and received
Session: Maintained across requests
```

### Connection 3: Backend ↔ MySQL (Local)
```
Protocol: TCP/IP
Host: localhost (127.0.0.1)
Port: 3306 (MySQL)
Driver: PDO (PHP Data Objects)
Auth: root / (blank password)
Connection pooling: Not used (new connection per request)
Charset: utf8mb4
```

### Connection 4: Everything ↔ Session Cookie
```
Created: Backend on login
Stored: Browser automatically
Sent: With every request (unless withCredentials set)
Verified: Backend on every request
Expires: After 24 minutes of inactivity (default)
Security: HttpOnly flag prevents JavaScript access
```

---

## 🚀 Complete Flow Summary

```
START
  ↓
User opens http://localhost:5173
  ↓
React app loads, checks authentication
  ↓
No session yet? → Show login form
  ↓
User enters credentials
  ↓
React sends POST /auth/login
  ↓
Backend receives request
  ↓
MySQL queries: SELECT from users, roles, branches
  ↓
Password verified? YES
  ↓
Create PHP session with user data
  ↓
Send session cookie to browser
  ↓
Browser stores cookie automatically
  ↓
React redirects to dashboard
  ↓
React makes GET /dashboard/stats (cookie included)
  ↓
Backend session_start() loads cookie
  ↓
Auth::checkRole() verifies authenticated
  ↓
MySQL queries: SELECT from sales, customers, fuel_inventory
  ↓
Backend returns statistics JSON
  ↓
React displays dashboard
  ↓
User clicks: Inventory → Product Inventory
  ↓
React makes GET /inventory/products (cookie included)
  ↓
Backend verifies session (cookie)
  ↓
MySQL queries: SELECT from products, inventory, categories, suppliers
  ↓
Backend returns product list JSON
  ↓
React displays product table
  ↓
✅ ALL DATABASE RECORDS VISIBLE
  ↓
User can:
  - Edit products
  - Add stock
  - View history
  - Generate reports
  - ... (all with database backing)
  ↓
Session maintained automatically:
  - Cookie sent with every request
  - Backend verifies on every request
  - Session lasts until logout or timeout
  ↓
END (or Logout)
```

---

## ✨ Why It All Works Together

**Three independent systems:**
1. **React (Frontend)** - User interface
2. **PHP (Backend)** - Business logic & authentication
3. **MySQL (Database)** - Data persistence

**Connected by:**
1. **HTTP Protocol** - React ↔ Backend
2. **SQL Queries** - Backend ↔ MySQL
3. **Session Cookies** - Keeps user authenticated

**Result:** Seamless integrated system where:
- Login creates a session
- Session authenticates all requests
- All requests query the database
- All data displays in the UI

**Everything working in perfect harmony!** 🎉

