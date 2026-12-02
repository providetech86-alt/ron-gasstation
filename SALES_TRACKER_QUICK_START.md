# Sales Tracker - Quick Start Guide

## What is Sales Tracker?
The Sales Tracker displays all completed sales transactions from your gasoline station database in real-time. It shows transaction details, customer information, payment methods, and sales statistics.

## Accessing Sales Tracker

### Step 1: Login
1. Open the application in your browser
2. Login with your credentials (Manager or Administrator role)

### Step 2: Navigate to Sales Tracker
1. Click on "Sales Tracker" in the main navigation menu
2. The page loads automatically with today's transactions

## Features Overview

### Statistics Dashboard
At the top of the page, you'll see 5 key metrics:
- **Total Sales**: Sum of all transaction amounts (₱)
- **Transactions**: Count of all transactions
- **Fuel Sales**: Revenue from fuel sales only (₱)
- **Product Sales**: Revenue from product sales only (₱)
- **Avg Transaction**: Average transaction amount (₱)

### Transaction List
A table showing all transactions with columns:
- **Transaction #**: Unique identifier
- **Date & Time**: When the transaction occurred
- **Type**: Fuel, Product, or Mixed
- **Amount**: Total amount in Pesos
- **Payment Method**: Cash, GCash, Maya, Card, etc.
- **Items**: Number of items in transaction
- **Cashier**: Name of cashier who processed
- **Actions**: View details button

## Using Filters

### Filter by Date Range
```
Select from dropdown:
- Today: Current day transactions
- Yesterday: Previous day transactions
- Last 7 Days: Past week transactions
- Last 30 Days: Past month transactions
```

### Filter by Transaction Type
```
Select from dropdown:
- All Types: Show all transactions
- Fuel Only: Only fuel sales
- Products Only: Only product sales
- Mixed (Fuel & Products): Both combined
```

### Search Transactions
1. Enter search term in the search box
2. Search works on:
   - Transaction number (e.g., "TXN-20240115-0001")
   - Cashier name (e.g., "John Doe")
   - Payment method (e.g., "cash")

## Common Tasks

### Task 1: View Today's Sales
1. Date Range: Select "Today"
2. Type Filter: Select "All Types"
3. Search: Leave empty
4. Stats update automatically

### Task 2: Check Fuel Sales Only
1. Date Range: Select desired range
2. Type Filter: Select "Fuel Only"
3. Table shows only fuel transactions
4. Stats recalculate in real-time

### Task 3: Find a Specific Transaction
1. Search box: Type transaction number
2. E.g., "TXN-20240115" to find transactions
3. Results filter as you type

### Task 4: Check Cashier Performance
1. Date Range: Select range (e.g., "Last 7 Days")
2. Search: Type cashier name
3. See all transactions processed by that cashier

### Task 5: View Transaction Details
1. Find transaction in table
2. Click the eye icon (👁️) on the right
3. Modal shows complete details:
   - Transaction #
   - Date & Time
   - Type & Amount
   - Payment Method
   - Items Count
   - Cashier & Customer
   - Status

## Understanding Transaction Types

| Type | Description | Sold By |
|------|-------------|---------|
| Fuel Only | Only gasoline/diesel | Fuel pump |
| Product Only | Snacks, drinks, etc. | POS register |
| Mixed | Fuel + Products together | Both |

## Payment Methods

| Method | Description |
|--------|-------------|
| cash | Physical money |
| gcash | GCash mobile payment |
| maya | Maya mobile payment |
| debit_card | Bank debit card |
| credit_card | Bank credit card |
| other | Other methods |

## Buttons & Controls

| Button | Function |
|--------|----------|
| Refresh | Reload data from database |
| Export | Download data (coming soon) |
| Eye Icon | View transaction details |

## Tips & Tricks

1. **Large Date Range?**
   - Use specific filters to narrow down
   - Fuel/Product filter helps quickly
   - Search for specific transactions

2. **Need Past Data?**
   - Use "Last 30 Days" to see monthly trends
   - Change dates manually if needed

3. **No Data Showing?**
   - Check date range (might be in future)
   - Verify transaction type filter
   - Try refreshing the page

4. **Performance Slow?**
   - Narrow the date range
   - Use type or payment filter
   - Close other tabs/applications

## Mobile Usage

Sales Tracker is fully responsive:
- Swipe right to see more columns on mobile
- Same filters available on all devices
- Touch-friendly buttons and controls

## Troubleshooting

### "No transactions found"
- Change date range
- Remove filters
- Check if transactions exist in database

### Statistics show 0
- No transactions match filters
- Try removing filters
- Check date range

### Page loading slowly
- Use narrower date range
- Apply type filter
- Refresh page

### Can't access Sales Tracker
- Verify you're logged in
- Check user role (Manager/Admin required for most)
- Contact system administrator

## Real-Time Updates

The page shows data from your database:
- Real-time transaction access
- Updates when you click Refresh
- Statistics recalculate with filters

## Security Notes

- Only your role-authorized transactions visible
- Administrators see all transactions
- Managers see branch transactions
- Cashiers see own transactions

## Next Steps

1. **Now**: Explore current transactions
2. **Later**: Check daily reports
3. **Advanced**: Use Reports section for analytics
4. **Future**: Export and printing features

## Support

For help:
1. Check this guide for common tasks
2. Review transaction details
3. Contact your system administrator
4. Check the full documentation (SALES_TRACKER_GUIDE.md)

---

**Ready to use?** Click on **Sales Tracker** in the menu and start exploring!
