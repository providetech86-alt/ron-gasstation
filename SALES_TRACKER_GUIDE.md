# Sales Tracker Implementation Guide

## Overview
The Sales Tracker is a real-time dashboard that displays all sales and transactions from your gasoline station management system database. It provides managers and administrators with comprehensive visibility into all sales activities.

## Features

### 1. Transaction Display
- **Complete Transaction List**: View all completed sales transactions
- **Detailed Information**: Each transaction shows:
  - Transaction Number (Unique ID)
  - Date & Time of transaction
  - Transaction Type (Fuel, Product, or Mixed)
  - Total Amount
  - Payment Method
  - Number of Items
  - Cashier Name
  - Action Links

### 2. Real-Time Statistics
- **Total Sales**: Sum of all transaction amounts
- **Total Transactions**: Count of all completed sales
- **Fuel Sales**: Revenue from fuel sales only
- **Product Sales**: Revenue from product sales only
- **Average Transaction Value**: Mean transaction amount

### 3. Filtering & Search
- **Date Range Filtering**:
  - Today
  - Yesterday
  - Last 7 Days
  - Last 30 Days

- **Transaction Type Filtering**:
  - All Types
  - Fuel Only
  - Products Only
  - Mixed (Fuel & Products)

- **Search Function**: Search by:
  - Transaction Number
  - Cashier Name
  - Payment Method

### 4. Transaction Details
- Click the eye icon to view complete transaction details
- Shows all transaction information in a modal dialog

## Backend API Endpoint

### Endpoint: `/reports/sales/transactions`
**Method**: GET  
**Authentication**: Required (Bearer Token)  
**Authorized Roles**: Administrator, Manager, Cashier

### Request Parameters
```
GET /reports/sales/transactions?start_date=2024-01-01&end_date=2024-01-31&type=all&limit=1000&offset=0
```

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| start_date | date (Y-m-d) | No | Start date (default: 30 days ago) |
| end_date | date (Y-m-d) | No | End date (default: today) |
| type | string | No | Transaction type: all, fuel_only, product_only, mixed (default: all) |
| payment | string | No | Payment method filter (default: all) |
| limit | integer | No | Records per page (default: 1000) |
| offset | integer | No | Pagination offset (default: 0) |

### Response Format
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
        "customer_name": "Walk-in Customer",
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

## Frontend Component

### File Location
`gasoline-station-app/src/pages/SalesTracker.jsx`

### Key Features
- Real-time data fetching from backend API
- Automatic date range calculations
- Dynamic filtering and search
- Fallback to demo data if API unavailable
- Responsive design for desktop and mobile
- Dark mode support

### Component State
```javascript
const [transactions, setTransactions] = useState([]);      // All fetched transactions
const [filteredTransactions, setFilteredTransactions] = useState([]); // Filtered results
const [loading, setLoading] = useState(true);              // Loading state
const [dateRange, setDateRange] = useState('today');       // Selected date range
const [searchTerm, setSearchTerm] = useState('');          // Search input
const [filterType, setFilterType] = useState('all');       // Type filter
const [stats, setStats] = useState({...});                 // Statistics
```

## Database Tables Used

### Primary Table: `sales`
- Stores all sales transactions
- Key fields:
  - `transaction_number`: Unique identifier
  - `transaction_date`: Timestamp
  - `transaction_type`: Type of sale
  - `total_amount`: Final amount
  - `payment_method`: How it was paid
  - `cashier_id`: Who processed it
  - `customer_id`: Customer reference (optional)
  - `transaction_status`: Current status

### Related Tables
- `users`: For cashier information
- `customers`: For customer information
- `branches`: For branch information
- `sale_items`: For detailed items in each sale

## Usage Instructions

### For Administrators/Managers

1. **Access the Page**
   - Login to the application with appropriate role
   - Navigate to "Sales Tracker" from the main menu

2. **View All Transactions**
   - Page loads automatically showing all transactions
   - Statistics update based on selected filters

3. **Filter Results**
   - Select date range (Today, Yesterday, etc.)
   - Choose transaction type (Fuel, Product, Mixed)
   - Use search to find specific transactions

4. **View Details**
   - Click the eye icon on any transaction
   - Modal displays complete transaction information

5. **Export Data** (Coming Soon)
   - Export button available for future phases
   - Will support Excel, PDF formats

6. **Refresh Data**
   - Click refresh button to reload latest data
   - Automatic refresh available (can be configured)

### For Cashiers
- Can view their own transactions (if permitted by role settings)
- Read-only access to transaction details

## Performance Considerations

### Data Pagination
- Default: 1000 records per request
- Can be adjusted via `limit` parameter
- Use `offset` for pagination if needed

### Optimization Tips
1. **Use date ranges** to limit large datasets
2. **Filter by transaction type** when looking for specific sales
3. **Search** for specific transaction numbers when needed
4. **Regular database maintenance** to keep queries fast

## Error Handling

### API Errors
- Network errors automatically fall back to demo data
- Error messages displayed via SweetAlert2
- Console logs available for debugging

### Data Validation
- All amounts formatted with 2 decimal places
- Dates converted to user's local timezone
- Transaction statuses validated

## Security Features

1. **Authentication Required**
   - Bearer token verification
   - Session-based access control

2. **Role-Based Access Control**
   - Only authorized roles can access
   - Cashiers have limited visibility

3. **Data Sanitization**
   - All inputs properly escaped
   - SQL injection prevention via prepared statements

## Future Enhancements (Phase 5+)

- [ ] Excel/PDF Export functionality
- [ ] Advanced filtering (amount range, specific customers)
- [ ] Transaction printing
- [ ] Real-time auto-refresh
- [ ] Charts and analytics
- [ ] Bulk transaction actions
- [ ] Transaction modification logs
- [ ] Advanced sorting options
- [ ] Saved filters/views
- [ ] Email report generation

## Troubleshooting

### No Data Showing
1. Ensure database is populated with transactions
2. Check date range (may be filtering to empty range)
3. Verify user authentication and permissions
4. Check browser console for API errors

### Slow Performance
1. Narrow date range
2. Apply type filter
3. Use pagination if many records
4. Check database indexes on sales table

### API Connection Issues
1. Verify backend server is running
2. Check CORS configuration in `backend/config/cors.php`
3. Verify authentication token is valid
4. Check network tab in browser developer tools

## Configuration

### Backend Configuration
Located in: `backend/controllers/ReportsController.php`

```php
// Method: getAllSalesTransactions()
// Customize default date range:
$startDate = $_GET['start_date'] ?? date('Y-m-d', strtotime('-30 days'));
// Customize default limit:
$limit = $_GET['limit'] ?? 1000;
```

### Frontend Configuration
Located in: `gasoline-station-app/src/pages/SalesTracker.jsx`

```javascript
const API_URL = 'http://localhost/ron-gasstation/backend';
// Update API_URL to match your backend location
```

## API Integration Example

### cURL Request
```bash
curl -X GET "http://localhost/ron-gasstation/backend/reports/sales/transactions?start_date=2024-01-01&end_date=2024-01-31" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

### JavaScript/Axios Example
```javascript
const fetchTransactions = async () => {
  try {
    const response = await axios.get(
      'http://localhost/ron-gasstation/backend/reports/sales/transactions?start_date=2024-01-01&end_date=2024-01-31',
      {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        withCredentials: true
      }
    );
    console.log(response.data.data.transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
  }
};
```

## Maintenance

### Regular Tasks
1. Monitor database size (sales table can grow large)
2. Archive old transaction records if needed
3. Verify statistics calculations
4. Test backup/restore procedures

### Performance Monitoring
- Monitor query execution time
- Track number of transactions per day
- Adjust indexes if queries become slow
- Consider table partitioning for large databases

## Support & Documentation

For more information:
- Backend API: See ReportsController.php
- Frontend Component: See SalesTracker.jsx
- Database Schema: See database/schema.sql
- System Architecture: See project documentation

---

**Last Updated**: January 2024  
**Status**: Production Ready  
**Version**: 1.0.0
