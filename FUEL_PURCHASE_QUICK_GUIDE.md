# Fuel Price-Based Purchase - Quick Guide

## 🎯 What Changed?

Cashiers and Admins can now **buy fuel by price amount** instead of just liters!

**Before:** Click fuel → Enter liters → Add to cart
**After:** Click fuel → Enter price (₱) → System calculates liters → Add to cart

---

## 💰 How to Use

### Step 1: Select Fuel Type
- Go to **POS** page
- Click on **Fuel** tab
- Click on a fuel card (Diesel, Gasoline, etc.)
- A modal dialog will appear

### Step 2: Enter Price Amount
```
Example:
┌─────────────────────────────────┐
│ Add Diesel                    ✕ │
├─────────────────────────────────┤
│ Current Price: ₱50.00/L         │
│                                 │
│ Enter Amount (₱):               │
│ [1000                         ] │
│                                 │
│ You will get: 20.00 L          │
│                                 │
│ [Cancel] [Add to Cart]          │
└─────────────────────────────────┘
```

### Step 3: Confirm and Proceed
- Click **"Add to Cart"** (or press Enter)
- Fuel appears in cart with:
  - Quantity in Liters (20.00 L)
  - Total amount (₱1,000.00)
- Continue adding other items as usual

---

## 📊 Calculation Formula

```
Liters = Price Amount ÷ Price Per Liter
```

**Example:**
- Price entered: ₱1,000
- Price per liter: ₱50.00
- Liters calculated: 1,000 ÷ 50 = 20 Liters

---

## ✨ Key Features

| Feature | Detail |
|---------|--------|
| **Input** | Enter any price amount (₱) |
| **Auto Calculate** | System shows liters in real-time |
| **Flexible** | Works with any fuel price |
| **Decimal Support** | Shows precise liter amounts (e.g., 20.50 L) |
| **Combine** | Add same fuel multiple times, quantities merge |
| **Quick Entry** | Press Enter to add fuel |

---

## 🛒 Cart Display

### Fuel Item in Cart:
```
┌──────────────────────────────────┐
│ Diesel                        [✕]│
│ ₱50.00 / liter                   │
│                                  │
│ [−] [20.50] [+]        ₱1025.00  │
└──────────────────────────────────┘
```

- Can adjust quantity using +/− buttons or by typing
- Minimum step: 0.1 liters
- Total recalculates automatically

---

## 💡 Use Cases

| Scenario | How to Use |
|----------|-----------|
| Customer wants ₱1000 worth of fuel | Enter 1000 → System calculates liters |
| Customer wants specific liters | Use the quantity field to adjust |
| Budget-conscious customer | Enter their budget amount |
| Fuel card top-up | Enter amount → Receives liters |
| Mixed fuel purchase | Add different fuels by price, all go to cart |

---

## ⚙️ Technical Details

| Aspect | Details |
|--------|---------|
| **Frontend Only** | No backend changes needed |
| **Input Validation** | Only accepts amounts > 0 |
| **Error Handling** | Shows helpful messages for invalid input |
| **Compatibility** | Works with discounts, loyalty, vouchers |
| **Precision** | 2 decimal places for prices, quantities |

---

## 🎓 Examples

### Example 1: Single Diesel Purchase
```
1. Click Diesel card → Modal opens
2. Current Price shown: ₱50.00/L
3. Enter: 1500
4. See: "You will get: 30.00 L"
5. Click "Add to Cart"
6. Result: 30 L of Diesel @ ₱1,500 total
```

### Example 2: Multiple Fuel Purchases
```
1. Add Diesel by ₱1000 → 20 L added
2. Click same Diesel → Modal opens again
3. Enter: 500
4. Result: Previous 20 L + new 10 L = 30 L total
```

### Example 3: Mixed Fuels
```
1. Add Diesel ₱1000 (20 L)
2. Add Gasoline ₱800 (16 L)
3. Add Kerosene ₱200 (4 L)
4. Cart shows all three fuels
5. Checkout as normal
```

---

## 🚫 Troubleshooting

| Issue | Solution |
|-------|----------|
| Modal doesn't open | Make sure you clicked the fuel card, not empty area |
| Blank input shows error | Enter a price amount > 0 |
| Quantity seems wrong | Check the price per liter, recalculate manually |
| Fuel not added | Ensure you clicked "Add to Cart" button |
| Need to edit liters | Click ± buttons or type directly in quantity field in cart |

---

## 📝 Notes

- ✅ Works for all fuel types (Diesel, Gasoline, Kerosene, etc.)
- ✅ Works for both Cashier and Admin roles
- ✅ Integrates with existing loyalty and discount features
- ✅ All receipts and reports work normally
- ⚠️ Price per liter is set by system settings (not editable from POS)
- ⚠️ Stock checks still apply (can't buy more than available)

---

## ❓ FAQ

**Q: What if I enter a price the system can't calculate exactly?**
A: The system shows decimal liters (e.g., 25.50 L). This is normal and accurate.

**Q: Can I go back and change the price after adding to cart?**
A: Yes! Use the quantity field in cart to adjust, or remove and re-add with new price.

**Q: Does this work for products too?**
A: No, only for fuel. Products still use quantity-based selection.

**Q: What happens if fuel price changes?**
A: Existing cart items keep their amounts. New items use updated prices.

**Q: Can I delete the price/quantity?**
A: Yes, click the trash icon to remove any item from cart.

---

**Version:** 1.0  
**Last Updated:** December 2026  
**Compatibility:** Cashier & Admin roles in POS system
