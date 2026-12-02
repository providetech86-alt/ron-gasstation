# Fuel Price-Based Purchase Feature

## Overview
The Point of Sales (POS) system has been enhanced to allow cashiers and admin users to purchase fuel by **entering a price amount in PHP** instead of just entering liters. The system automatically calculates the liters based on the current price per liter.

## How It Works

### For Cashiers and Admins:

1. **Click on a Fuel Type**
   - In the POS page, click on the "Fuel" tab to view available fuel types
   - Click on any fuel card (e.g., Diesel, Gasoline, etc.)
   - A modal dialog will appear instead of directly adding to cart

2. **Enter Price Amount**
   - In the modal, you'll see the current price per liter displayed (e.g., ₱50.00/L)
   - Enter the desired amount in PHP (e.g., 1000 for ₱1,000)
   - You can press Enter or click "Add to Cart" button

3. **Automatic Liter Calculation**
   - The system shows real-time calculation: "You will get: XX.XX L"
   - This is calculated as: Amount ÷ Price per Liter = Liters
   - Example: ₱1,000 ÷ ₱50/L = 20 Liters

4. **Add to Cart**
   - Click "Add to Cart" to add the fuel to your cart
   - The cart will show:
     - Fuel type name
     - Price per liter
     - Quantity in liters (with decimal precision)
     - Total amount

## Features

### Modal Dialog
- Clean, centered modal overlay
- Displays fuel name and current price per liter
- Input field for entering the amount
- Real-time calculation preview
- Cancel and Add to Cart buttons
- Keyboard support (press Enter to add)

### Price-Based Calculation
- Input: Price amount in PHP (can be any value > 0)
- Automatic output: Liters calculated based on current fuel price
- Decimal support: Shows liters with 2 decimal places
- Validation: Prevents empty or zero amounts

### Cart Display for Fuel Items
- Shows quantity in liters (e.g., "20.50 L")
- Displays price per liter information
- Allows manual adjustment of quantity in liters
- Minimum quantity adjustment: 0.1 liters (can be changed in input step attribute)

### Combining Fuel Purchases
- If you add the same fuel type multiple times, the quantities are combined
- Example: Add Diesel 1000 PHP + Diesel 500 PHP = Total 30 L of Diesel

## Technical Implementation

### Frontend Changes (POS.jsx)
1. Added new state variables:
   - `showFuelPriceModal`: Controls modal visibility
   - `selectedFuel`: Stores selected fuel details
   - `fuelPrice`: Stores the entered price amount

2. New functions:
   - `addFuelToCart()`: Processes the fuel price to calculate liters
   - `handleKeyPressOnFuelPrice()`: Handles Enter key on price input
   - Modified `addToCart()`: Opens modal for fuel instead of direct addition

3. New UI Component:
   - Modal dialog with styled overlay
   - Price input field with validation
   - Real-time calculation display
   - Action buttons

### Backend Compatibility
- No backend changes required
- Backend still receives items with quantity in liters
- Works with existing inventory and transaction system

## Workflow Example

```
Cashier User Flow:
├─ Click on "Diesel" fuel card
├─ Modal appears showing: "Current Price: ₱50.00/L"
├─ Enter: 1000
├─ See preview: "You will get: 20.00 L"
├─ Click "Add to Cart"
├─ Cart updates showing: "Diesel 20.00 L - ₱1000.00"
├─ Continue adding other items
├─ Proceed to checkout as normal
└─ Transaction processes with liters calculated from price
```

## User Interface Elements

### Fuel Card Enhancement
- Added hint text: "Click to enter price amount"
- Maintains existing fuel information display
- Shows price per liter clearly
- Shows available stock

### Modal Dialog
- **Header**: Shows fuel name with close button
- **Current Price Display**: Shows ₱XX.XX/L in blue
- **Input Field**: 
  - Placeholder: "e.g., 1000"
  - Type: Number
  - Step: 0.01
  - Min: 0
  - Auto-focused for quick entry
- **Preview Box**: 
  - Shows in blue when user enters amount
  - Displays: "You will get: XX.XX L"
- **Buttons**:
  - Cancel: Closes modal without adding
  - Add to Cart: Adds fuel with calculated liters

## Error Handling

1. **Empty Amount**: Shows validation error if amount is not entered
2. **Zero or Negative**: Prevents adding with amount ≤ 0
3. **User Feedback**: Shows helpful alert messages
4. **Input Validation**: Only accepts numeric values > 0

## Benefits

✅ **Faster Checkout**: Customers often know their budget (1000 PHP) rather than liters needed
✅ **Flexible Purchases**: Support any price point, not just common liter amounts
✅ **Accurate Calculation**: Automatic conversion prevents human error
✅ **Better UX**: Clear preview shows exactly how many liters customer will receive
✅ **Compatible**: Works with existing loyalty, discounts, and transaction features

## Testing Checklist

- [x] Click on fuel card opens modal
- [x] Modal displays correct fuel name and price
- [x] Entering price shows liter calculation in preview
- [x] Can press Enter to add fuel
- [x] Can click "Add to Cart" button
- [x] Fuel appears in cart with correct details
- [x] Quantity can be edited in cart
- [x] Multiple fuel purchases can be combined
- [x] Modal can be closed with Cancel or X button
- [x] Transaction completes with calculated liters
- [x] Receipt shows correct quantities and amounts

## Notes

- The feature currently only affects fuel purchases
- Product purchases still use quantity-based selection
- All existing discount, loyalty, and voucher features continue to work
- Backend calculations remain unchanged
- Quantity in cart is shown in liters for fuel (decimal precision)

## Future Enhancements

Possible improvements:
1. Add preset price buttons (e.g., ₱500, ₱1000, ₱2000)
2. Show fuel type image in modal
3. Add quantity-based purchase option as alternative
4. Store price preferences per fuel type
5. Add notes/tags to fuel purchases
