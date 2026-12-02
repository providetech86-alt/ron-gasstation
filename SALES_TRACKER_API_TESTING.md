# Sales Tracker API Testing Guide

## API Endpoint: `/reports/sales/transactions`

### Quick Reference
- **Base URL**: `http://localhost/ron-gasstation/backend`
- **Full URL**: `http://localhost/ron-gasstation/backend/reports/sales/transactions`
- **Method**: GET
- **Authentication**: Bearer Token (required)
- **Content-Type**: application/json

## Request Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| start_date | YYYY-MM-DD | No | 30 days ago | Start date for filtering |
| end_date | YYYY-MM-DD | No | Today | End date for filtering |
| type | string | No | all | Transaction type (all, fuel_only, product_only, mixed) |
| payment | string | No | all | Payment method filter |
| limit | integer | No | 1000 | Records per page |
| offset | integer | No | 0 | Pagination offset |

## Testing Methods

### Method 1: Using cURL

#### Basic Request (All Today's Transactions)
```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions" \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -H "Content-Type: application/json"
```

#### With Date Range
```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?start_date=2024-01-01&end_date=2024-01-31" \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -H "Content-Type: application/json"
```

#### Filter Fuel Only
```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?type=fuel_only" \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -H "Content-Type: application/json"
```

#### Filter by Payment Method
```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?payment=cash" \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -H "Content-Type: application/json"
```

#### With Pagination
```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?limit=50&offset=0" \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -H "Content-Type: application/json"
```

#### Combined Filters
```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?start_date=2024-01-01&end_date=2024-01-31&type=fuel_only&limit=100" \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -H "Content-Type: application/json"
```

### Method 2: Using Postman

#### Setup
1. Open Postman
2. Create new GET request
3. URL: `http://localhost/ron-gasstation/backend/reports/sales/transactions`

#### Add Headers
1. Click "Headers" tab
2. Add header: `Authorization` = `Bearer YOUR_AUTH_TOKEN`
3. Add header: `Content-Type` = `application/json`

#### Add Query Parameters
1. Click "Params" tab
2. Add parameters:
   - start_date: 2024-01-01
   - end_date: 2024-01-31
   - type: fuel_only
   - limit: 100

#### Send Request
1. Click "Send" button
2. View response in body

### Method 3: Using JavaScript/Fetch API

#### Basic Request
```javascript
fetch('http://localhost/ron-gasstation/backend/reports/sales/transactions', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer YOUR_AUTH_TOKEN',
    'Content-Type': 'application/json'
  }
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Error:', error));
```

#### With Query Parameters
```javascript
const params = new URLSearchParams({
  start_date: '2024-01-01',
  end_date: '2024-01-31',
  type: 'fuel_only',
  limit: 100
});

fetch(`http://localhost/ron-gasstation/backend/reports/sales/transactions?${params}`, {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer YOUR_AUTH_TOKEN',
    'Content-Type': 'application/json'
  }
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Error:', error));
```

#### Using Axios
```javascript
const axios = require('axios');

axios.get('http://localhost/ron-gasstation/backend/reports/sales/transactions', {
  params: {
    start_date: '2024-01-01',
    end_date: '2024-01-31',
    type: 'fuel_only'
  },
  headers: {
    'Authorization': 'Bearer YOUR_AUTH_TOKEN',
    'Content-Type': 'application/json'
  }
})
.then(response => {
  console.log(response.data);
})
.catch(error => {
  console.error('Error:', error);
});
```

### Method 4: Using PHP

```php
<?php
$url = 'http://localhost/ron-gasstation/backend/reports/sales/transactions';
$params = [
    'start_date' => '2024-01-01',
    'end_date' => '2024-01-31',
    'type' => 'fuel_only'
];
$query_string = http_build_query($params);
$full_url = $url . '?' . $query_string;

$headers = [
    'Authorization: Bearer YOUR_AUTH_TOKEN',
    'Content-Type: application/json'
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $full_url);
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

$response = curl_exec($ch);
curl_close($ch);

$data = json_decode($response, true);
print_r($data);
?>
```

## Test Cases

### Test Case 1: Get Today's Transactions
**URL**: `/reports/sales/transactions`  
**Expected**: All completed transactions from today  
**Success Response**: 200 with transaction array

```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions" \
  -H "Authorization: Bearer TOKEN"
```

### Test Case 2: Get Specific Date Range
**URL**: `/reports/sales/transactions?start_date=2024-01-01&end_date=2024-01-31`  
**Expected**: Transactions between Jan 1-31, 2024  
**Success Response**: 200 with filtered transactions

```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?start_date=2024-01-01&end_date=2024-01-31" \
  -H "Authorization: Bearer TOKEN"
```

### Test Case 3: Filter Fuel Only
**URL**: `/reports/sales/transactions?type=fuel_only`  
**Expected**: Only fuel transactions  
**Success Response**: 200 with fuel-only array

```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?type=fuel_only" \
  -H "Authorization: Bearer TOKEN"
```

### Test Case 4: Filter Product Only
**URL**: `/reports/sales/transactions?type=product_only`  
**Expected**: Only product transactions  
**Success Response**: 200 with product-only array

```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?type=product_only" \
  -H "Authorization: Bearer TOKEN"
```

### Test Case 5: Filter Mixed
**URL**: `/reports/sales/transactions?type=mixed`  
**Expected**: Mixed transactions only  
**Success Response**: 200 with mixed array

```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?type=mixed" \
  -H "Authorization: Bearer TOKEN"
```

### Test Case 6: Pagination
**URL**: `/reports/sales/transactions?limit=50&offset=0`  
**Expected**: First 50 transactions  
**Success Response**: 200 with limited results

```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?limit=50&offset=0" \
  -H "Authorization: Bearer TOKEN"
```

### Test Case 7: Payment Filter
**URL**: `/reports/sales/transactions?payment=cash`  
**Expected**: Cash transactions only  
**Success Response**: 200 with cash transactions

```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?payment=cash" \
  -H "Authorization: Bearer TOKEN"
```

### Test Case 8: Combined Filters
**URL**: `/reports/sales/transactions?start_date=2024-01-01&type=fuel_only&limit=100`  
**Expected**: January fuel transactions, max 100  
**Success Response**: 200 with filtered limited results

```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?start_date=2024-01-01&type=fuel_only&limit=100" \
  -H "Authorization: Bearer TOKEN"
```

### Test Case 9: No Auth Token
**URL**: `/reports/sales/transactions`  
**Headers**: None  
**Expected**: Authorization error  
**Error Response**: 401 Unauthorized

```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions"
```

### Test Case 10: Invalid Date Format
**URL**: `/reports/sales/transactions?start_date=01-01-2024`  
**Expected**: Query might not work as expected  
**Note**: Use YYYY-MM-DD format

```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?start_date=01-01-2024" \
  -H "Authorization: Bearer TOKEN"
```

## Expected Response Format

### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": 1,
        "transaction_number": "TXN-20240115-0001",
        "transaction_date": "2024-01-15T10:30:00+00:00",
        "transaction_type": "fuel_only",
        "total_amount": "1500.00",
        "amount_paid": "1500.00",
        "payment_method": "cash",
        "transaction_status": "completed",
        "cashier_name": "John Doe",
        "customer_name": null,
        "branch_name": "Main Branch",
        "items_count": 1,
        "loyalty_points_earned": 0,
        "loyalty_points_redeemed": 0
      }
    ],
    "total": 150,
    "limit": 1000,
    "offset": 0,
    "pages": 1
  }
}
```

### Error Response (401 Unauthorized)
```json
{
  "success": false,
  "message": "Unauthorized"
}
```

### Error Response (500 Server Error)
```json
{
  "success": false,
  "message": "Failed to fetch sales transactions: [Error details]"
}
```

## Response Field Descriptions

| Field | Type | Description |
|-------|------|-------------|
| success | boolean | Request success status |
| data | object | Response data container |
| transactions | array | Array of transaction objects |
| id | integer | Transaction ID in database |
| transaction_number | string | Unique transaction identifier |
| transaction_date | string | ISO 8601 timestamp |
| transaction_type | string | fuel_only, product_only, or mixed |
| total_amount | string | Final amount in Pesos |
| amount_paid | string | Amount actually paid |
| payment_method | string | Cash, GCash, Maya, Card, etc. |
| transaction_status | string | completed, cancelled, refunded, voided |
| cashier_name | string | Name of cashier who processed |
| customer_name | string | Customer name (null if walk-in) |
| branch_name | string | Branch where sale occurred |
| items_count | integer | Number of items in transaction |
| loyalty_points_earned | integer | Points earned in this transaction |
| loyalty_points_redeemed | integer | Points redeemed in this transaction |
| total | integer | Total matching records |
| limit | integer | Records per page |
| offset | integer | Current page offset |
| pages | integer | Total number of pages |

## Common Issues & Solutions

### Issue 1: "Unauthorized" Error
**Cause**: Missing or invalid token  
**Solution**: 
1. Get valid token from login endpoint
2. Add `Authorization: Bearer TOKEN` header
3. Verify token is not expired

### Issue 2: Empty Results
**Cause**: Date range doesn't contain transactions  
**Solution**:
1. Verify date format (YYYY-MM-DD)
2. Try wider date range
3. Remove type filter
4. Check database has transactions

### Issue 3: Slow Response
**Cause**: Large dataset  
**Solution**:
1. Use date range filter
2. Use type filter
3. Reduce limit value
4. Check database indexes

### Issue 4: CORS Error
**Cause**: Cross-origin request blocked  
**Solution**:
1. Check CORS configuration
2. Verify backend CORS headers
3. Use same origin
4. Use proxy for development

### Issue 5: Invalid Parameter Values
**Cause**: Wrong parameter values  
**Solution**:
1. Use valid values: fuel_only, product_only, mixed
2. Use valid dates: YYYY-MM-DD
3. Use valid payment methods
4. Check parameter names (case-sensitive)

## Performance Testing

### Load Test Script (using Apache Bench)
```bash
# Test with 100 requests, 10 concurrent
ab -n 100 -c 10 -H "Authorization: Bearer TOKEN" \
  "http://localhost/ron-gasstation/backend/reports/sales/transactions"
```

### Stress Test
```bash
# Test with 1000 requests
ab -n 1000 -c 50 -H "Authorization: Bearer TOKEN" \
  "http://localhost/ron-gasstation/backend/reports/sales/transactions"
```

## Monitoring & Debugging

### Enable Query Logging
1. Edit `backend/config/database.php`
2. Add error mode: `PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION`
3. Check error logs

### View API Response Headers
```bash
curl -i -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions" \
  -H "Authorization: Bearer TOKEN"
```

### Check Database Query Time
```bash
# In MySQL
SET PROFILING = 1;
# Run query
SHOW PROFILES;
```

## Integration Testing Checklist

- [ ] API returns data for all date ranges
- [ ] Filters work individually
- [ ] Filters work in combination
- [ ] Pagination works correctly
- [ ] Error handling works
- [ ] Authentication required
- [ ] Response format is correct
- [ ] All fields populated correctly
- [ ] No sensitive data exposed
- [ ] Performance is acceptable

## Documentation

For more information, see:
- Full API Documentation: SALES_TRACKER_GUIDE.md
- Quick Start Guide: SALES_TRACKER_QUICK_START.md
- Implementation Details: SALES_TRACKER_IMPLEMENTATION_SUMMARY.md

---

**Version**: 1.0.0  
**Last Updated**: January 2024  
**Status**: Ready for Testing
