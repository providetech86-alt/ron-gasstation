# API Documentation - Gasoline Station Management System

## Base URL
```
http://localhost/ron-gasstation/backend
```

## Authentication
All protected endpoints require an active session. Session is created upon successful login.

**Session Cookie:** PHP session cookie (automatically managed)

---

## API Endpoints

### 1. Authentication Endpoints

#### POST /auth/login
**Description:** Authenticate user and create session

**Request Body:**
```json
{
  "username": "admin",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "username": "admin",
      "full_name": "System Administrator",
      "email": "admin@gasstation.com",
      "role_id": 1,
      "role_name": "Administrator",
      "branch_id": 1,
      "branch_name": "Main Station",
      "permissions": ["all"]
    }
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid username or password",
  "errors": null
}
```

---

#### POST /auth/logout
**Description:** End user session

**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully",
  "data": null
}
```

---

#### GET /auth/user
**Description:** Get current authenticated user information

**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "user": {
      "id": 1,
      "username": "admin",
      "full_name": "System Administrator",
      "email": "admin@gasstation.com",
      "role_id": 1,
      "role_name": "Administrator",
      "branch_id": 1,
      "branch_name": "Main Station",
      "permissions": ["all"]
    }
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Not logged in",
  "errors": null
}
```

---

### 2. Dashboard Endpoints

#### GET /dashboard/stats
**Description:** Get dashboard statistics

**Authentication:** Required

**Query Parameters:**
- `date_filter` (optional): `today`, `yesterday`, `this_week`, `this_month`, `custom`
- `start_date` (optional): `YYYY-MM-DD` (required if date_filter is 'custom')
- `end_date` (optional): `YYYY-MM-DD` (required if date_filter is 'custom')

**Example Request:**
```
GET /dashboard/stats?date_filter=today
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "sales": {
      "total_transactions": "15",
      "total_sales": "45250.00",
      "total_fuel_sales": "35000.00",
      "total_product_sales": "10250.00",
      "average_transaction_value": "3016.67"
    },
    "fuel": {
      "total_liters_sold": "550.50",
      "total_fuel_types": "4",
      "total_stock_liters": "19000.00"
    },
    "loyalty": {
      "active_members": "3",
      "total_points_available": "450",
      "points_earned": "120",
      "points_redeemed": "50"
    },
    "vouchers": {
      "total_vouchers_redeemed": "5",
      "total_discount_given": "500.00"
    },
    "inventory": {
      "low_stock_fuel": "0",
      "low_stock_products": "2"
    }
  }
}
```

---

#### GET /dashboard/charts
**Description:** Get chart data for dashboard visualizations

**Authentication:** Required

**Query Parameters:**
- `type` (required): Chart type
  - `daily_sales` - Last 7 days sales
  - `weekly_sales` - Last 12 weeks sales
  - `fuel_sales_by_type` - Fuel type comparison
  - `payment_methods` - Payment distribution
  - `cashier_performance` - Cashier sales

**Example Request:**
```
GET /dashboard/charts?type=daily_sales
```

**Success Response (200) - Daily Sales:**
```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "date": "2026-11-21",
      "total_sales": "12500.00"
    },
    {
      "date": "2026-11-22",
      "total_sales": "15300.00"
    },
    {
      "date": "2026-11-23",
      "total_sales": "11800.00"
    }
  ]
}
```

**Success Response (200) - Fuel Sales by Type:**
```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "fuel_name": "Regular Gasoline 91",
      "total_liters": "250.50",
      "total_sales": "16407.75"
    },
    {
      "fuel_name": "Premium Gasoline 95",
      "total_liters": "180.00",
      "total_sales": "12780.00"
    }
  ]
}
```

**Success Response (200) - Payment Methods:**
```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "payment_method": "cash",
      "transaction_count": "45",
      "total_amount": "125000.00"
    },
    {
      "payment_method": "gcash",
      "transaction_count": "30",
      "total_amount": "85000.00"
    }
  ]
}
```

---

#### GET /dashboard/activities
**Description:** Get recent activities for dashboard

**Authentication:** Required

**Query Parameters:**
- `limit` (optional): Number of records (default: 10)

**Example Request:**
```
GET /dashboard/activities?limit=5
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "recent_transactions": [
      {
        "transaction_number": "TXN-2026-0001",
        "total_amount": "2500.00",
        "transaction_date": "2026-11-27 15:30:25",
        "cashier_name": "Cashier One",
        "customer_name": "Juan Dela Cruz"
      }
    ],
    "recent_loyalty_cards": [
      {
        "card_number": "LC-2026-0001",
        "full_name": "Juan Dela Cruz",
        "registration_date": "2026-11-27"
      }
    ]
  }
}
```

---

## Response Format

All API responses follow this standard format:

### Success Response
```json
{
  "success": true,
  "message": "Success message here",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message here",
  "errors": null or {
    // Validation errors if applicable
  }
}
```

---

## HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful request |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | Server error occurred |

---

## Error Messages

### Authentication Errors
- `"Please login to access this resource"` - No active session
- `"Invalid username or password"` - Login failed
- `"You don't have permission to access this resource"` - Insufficient role permissions

### Validation Errors
- `"Username and password are required"` - Missing required fields
- `"Invalid date format"` - Date parameter format error

### Server Errors
- `"Login failed: [error details]"` - Database or system error
- `"Failed to fetch dashboard stats: [error details]"` - Query error

---

## Request Examples

### Using cURL

**Login:**
```bash
curl -X POST http://localhost/ron-gasstation/backend/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}' \
  -c cookies.txt
```

**Get Dashboard Stats:**
```bash
curl -X GET "http://localhost/ron-gasstation/backend/dashboard/stats?date_filter=today" \
  -b cookies.txt
```

**Logout:**
```bash
curl -X POST http://localhost/ron-gasstation/backend/auth/logout \
  -b cookies.txt
```

---

### Using JavaScript (Axios)

**Login:**
```javascript
import axios from 'axios';

const login = async () => {
  try {
    const response = await axios.post(
      'http://localhost/ron-gasstation/backend/auth/login',
      {
        username: 'admin',
        password: 'password123'
      },
      {
        withCredentials: true
      }
    );
    
    console.log('User:', response.data.data.user);
  } catch (error) {
    console.error('Login failed:', error.response.data.message);
  }
};
```

**Get Dashboard Stats:**
```javascript
const getStats = async () => {
  try {
    const response = await axios.get(
      'http://localhost/ron-gasstation/backend/dashboard/stats',
      {
        params: { date_filter: 'today' },
        withCredentials: true
      }
    );
    
    console.log('Stats:', response.data.data);
  } catch (error) {
    console.error('Failed to fetch stats:', error.response.data.message);
  }
};
```

---

## Future Endpoints (Planned)

### Phase 2: POS
- `POST /pos/transaction` - Create new sale
- `GET /pos/fuel-types` - Get available fuel types
- `GET /pos/products` - Get products
- `POST /pos/apply-loyalty` - Apply loyalty points
- `POST /pos/apply-voucher` - Apply voucher
- `GET /pos/receipt/:id` - Get receipt

### Phase 3: Inventory
- `GET /inventory/fuel` - List fuel inventory
- `POST /inventory/fuel/delivery` - Record fuel delivery
- `PUT /inventory/fuel/:id` - Update fuel inventory
- `GET /inventory/products` - List products
- `POST /inventory/products` - Add product
- `PUT /inventory/products/:id` - Update product
- `DELETE /inventory/products/:id` - Delete product

### Phase 4: Customers & Loyalty
- `GET /customers` - List customers
- `POST /customers` - Register customer
- `PUT /customers/:id` - Update customer
- `GET /loyalty/:cardNumber` - Get loyalty card
- `POST /loyalty/register` - Register loyalty card
- `POST /loyalty/redeem` - Redeem points

### Phase 5: Vouchers
- `GET /vouchers` - List vouchers
- `POST /vouchers` - Create voucher
- `PUT /vouchers/:id` - Update voucher
- `POST /vouchers/redeem` - Redeem voucher
- `GET /vouchers/:code/validate` - Validate voucher

### Phase 6: Reports
- `GET /reports/sales` - Sales reports
- `GET /reports/fuel` - Fuel reports
- `GET /reports/inventory` - Inventory reports
- `GET /reports/export` - Export report

---

## Rate Limiting
Currently no rate limiting implemented. Consider implementing for production:
- 100 requests per minute per IP
- 1000 requests per hour per user

---

## CORS Configuration
Currently configured to allow all origins for development:
```
Access-Control-Allow-Origin: *
```

**Production:** Restrict to specific domains

---

## Security Best Practices

### For API Consumers
1. Always use HTTPS in production
2. Store session cookies securely
3. Never log sensitive data
4. Implement request timeout
5. Validate all responses
6. Handle errors gracefully

### For API Developers
1. Use prepared statements (already implemented)
2. Validate all inputs
3. Sanitize outputs
4. Log security events
5. Implement rate limiting
6. Use HTTPS only in production

---

## Testing the API

### Postman Collection
Create a Postman collection with:
1. Login request
2. Get user request
3. Get dashboard stats
4. Get charts
5. Logout request

### Test Flow
1. POST login (save session)
2. GET user (verify session)
3. GET stats (test data retrieval)
4. GET charts (test different chart types)
5. POST logout (clean up)

---

## Support

For API issues:
1. Check error message
2. Verify authentication
3. Validate request format
4. Check server logs
5. Review documentation

---

**API Version:** 1.0.0
**Last Updated:** November 27, 2026
**Documentation Status:** Phase 1 Complete
