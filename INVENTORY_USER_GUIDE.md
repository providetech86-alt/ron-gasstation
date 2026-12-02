# 📦 Inventory Management User Guide

## Quick Start Guide for Phase 3 Features

---

## 🎯 Overview

The Inventory Management System allows you to:
- Monitor fuel stock levels in real-time
- Manage product inventory
- Track suppliers
- Record fuel deliveries
- View stock movement history
- Get low stock alerts

**Access Level:** Administrator & Manager only

---

## ⛽ Fuel Inventory Management

### Viewing Fuel Inventory

1. Click **Inventory > Fuel Inventory** in the sidebar
2. You'll see cards for each fuel type showing:
   - Current stock level
   - Stock status (Normal/Low/Over)
   - Min/max levels
   - Purchase and selling prices
   - Total liters sold
   - Stock level progress bar

### Updating Fuel Settings

1. Click the **Edit** button on any fuel card
2. Update the following:
   - Minimum Stock Level (triggers low stock alert)
   - Maximum Stock Level (maximum capacity)
   - Purchase Price per Liter
   - Selling Price per Liter
3. Click **Update** to save changes

### Adjusting Fuel Stock

Manual adjustments allow you to correct stock discrepancies:

1. Click the **Adjust** button on the fuel card
2. Enter the adjustment amount:
   - **Positive number** (e.g., +500) to add liters
   - **Negative number** (e.g., -200) to subtract liters
3. Add a note explaining the reason (required for audit trail)
4. Click **Adjust Stock**
5. System shows:
   - Previous stock
   - Adjustment made
   - New stock level

**Common Adjustment Reasons:**
- Tank calibration correction
- Spillage or evaporation
- Initial stock count
- Transfer from another tank

### Viewing Stock Movement History

1. Click the **History** icon (clock) on any fuel card
2. See all movements including:
   - Date and time
   - Movement type (sale, delivery, adjustment)
   - Liters moved
   - Previous and new stock
   - Notes and reference numbers
3. Last 20 movements shown by default

---

## 📦 Product Inventory Management

### Viewing Products

1. Click **Inventory > Product Inventory** in the sidebar
2. See all products in a table with:
   - Product name and barcode
   - Category
   - Current stock and reorder level
   - Stock status badge
   - Purchase and selling prices
   - Supplier name

### Searching Products

- Use the search bar to find products by:
  - Product name
  - Barcode
  - Product code
- Results filter instantly as you type

### Adding New Products

1. Click the **Add Product** button
2. Fill in the form:
   - **Product Name** (required)
   - **Barcode** (optional, but recommended)
   - **Purchase Price** (required)
   - **Selling Price** (required)
   - **Reorder Level** (default: 10)
   - **Unit of Measurement** (e.g., pcs, bottle, pack)
   - **Description** (optional)
3. Click **Add Product**
4. Product is created with zero initial stock

### Editing Products

1. Click the **Edit** icon (pencil) on any product row
2. Update product details as needed
3. Click **Update** to save changes

**Note:** Editing a product does NOT change its stock quantity. Use Stock In for that.

### Stock In (Receiving Products)

When you receive new stock:

1. Click the **+ icon** on the product row
2. Enter:
   - **Quantity to Add** (required)
   - **Reference Number** (optional, e.g., PO-12345)
   - **Notes** (optional)
3. Click **Add Stock**
4. System shows:
   - Previous stock
   - Quantity added
   - New stock level
5. Movement is recorded in history

### Viewing Product History

1. Click the **History** icon on any product row
2. See all stock movements:
   - Date and time
   - Movement type (sale, stock_in, adjustment)
   - Quantity moved
   - Previous and new stock
   - Reference numbers

---

## 🏢 Supplier Management

### Viewing Suppliers

1. Click **Inventory > Suppliers** in the sidebar
2. See supplier cards with:
   - Supplier name and code
   - Type badge (Fuel/Product/Both)
   - Status badge (Active/Inactive)
   - Contact person
   - Phone number
   - Email address
   - Physical address

### Searching Suppliers

- Use search bar to find by:
  - Supplier name
  - Contact person
  - Phone number
- Use type dropdown to filter by:
  - All Types
  - Fuel suppliers
  - Product suppliers
  - Both

### Adding New Suppliers

1. Click the **Add Supplier** button
2. Fill in the form:
   - **Supplier Name** (required)
   - **Supplier Type** (required: Fuel/Product/Both)
   - **Contact Person** (optional)
   - **Contact Number** (optional)
   - **Email** (optional)
   - **Address** (optional)
3. Click **Add Supplier**
4. Supplier code is auto-generated

### Editing Suppliers

1. Click **Edit** on any supplier card
2. Update supplier information
3. Change status if needed (Active/Inactive)
4. Click **Update Supplier**

### Deactivating Suppliers

1. Click the **Trash** icon on supplier card
2. Confirm deactivation
3. Supplier status changes to Inactive
4. Supplier data is preserved (not deleted)

**Note:** Deactivated suppliers can be reactivated by editing them.

---

## 🚚 Fuel Delivery Management

### Viewing Delivery History

1. Click **Inventory > Fuel Deliveries** in the sidebar
2. See table with all deliveries showing:
   - Delivery reference number
   - Fuel type
   - Supplier name
   - Delivery date
   - Quantity in liters
   - Cost per liter
   - Total delivery cost
   - Who received the delivery

### Summary Statistics

At the bottom of the page, see:
- **Total Deliveries** - Number of delivery records
- **Total Liters Received** - Sum of all deliveries
- **Total Cost** - Total amount spent on fuel

### Recording New Deliveries

When a fuel delivery arrives:

1. Click the **Record Delivery** button
2. Fill in the delivery form:
   - **Fuel Type** (required) - Select from dropdown
   - **Delivery Date** (required) - Defaults to today
   - **Supplier Name** (required) - Enter supplier name
   - **Delivery Reference** (optional) - Auto-generated if empty
   - **Delivered Liters** (required) - Amount received
   - **Cost per Liter** (required) - Purchase price
   - **Delivery Notes** (optional) - Additional information
3. Click **Record Delivery**

**What Happens Automatically:**
- ✅ Fuel inventory is updated (stock increased)
- ✅ Purchase price is updated
- ✅ Stock movement is recorded
- ✅ Delivery record is saved
- ✅ Received by field set to current user

4. Confirmation shows:
   - Previous stock level
   - Liters delivered
   - New stock level

---

## 📊 Low Stock Alerts

### Automatic Monitoring

The system automatically monitors stock levels:

**For Fuel:**
- Alert when current stock < minimum stock level

**For Products:**
- Alert when current stock ≤ reorder level

### Viewing Low Stock Items

Low stock items are indicated by:
- **Red/Orange badges** on inventory pages
- Alerts may appear on dashboard (future feature)

### Responding to Low Stock

When you see low stock alerts:

1. **For Fuel:**
   - Contact fuel supplier
   - Schedule delivery
   - Record delivery when it arrives

2. **For Products:**
   - Check reorder level (is it set correctly?)
   - Contact supplier
   - Create purchase order
   - Record stock in when received

---

## 🔒 Security & Permissions

### Who Can Access?

- ✅ **Administrators** - Full access to all features
- ✅ **Managers** - Full access to all features
- ❌ **Cashiers** - No access to inventory

### Audit Trail

All changes are tracked:
- Who made the change
- When it was made
- What was changed
- Why it was changed (notes)

View audit trails:
- Stock movement history for each item
- User information recorded
- Timestamps on all operations

---

## 💡 Best Practices

### Fuel Inventory

1. **Set Appropriate Levels:**
   - Minimum: Order new stock before reaching this
   - Maximum: Tank capacity (don't overfill)

2. **Regular Checks:**
   - Verify physical stock daily
   - Adjust if discrepancies found
   - Document reasons for adjustments

3. **Price Updates:**
   - Update selling prices as market changes
   - Keep purchase prices current
   - Consider profit margins

### Product Inventory

1. **Accurate Reorder Levels:**
   - Set based on sales velocity
   - Consider supplier lead time
   - Avoid stockouts

2. **Regular Stock Counts:**
   - Physical count weekly/monthly
   - Compare with system stock
   - Adjust discrepancies

3. **Product Information:**
   - Use barcodes when possible
   - Keep supplier info updated
   - Add clear descriptions

### Supplier Management

1. **Complete Information:**
   - Maintain current contact details
   - Update when suppliers change
   - Keep emergency contacts

2. **Supplier Performance:**
   - Track delivery times
   - Note quality issues
   - Review pricing regularly

### Fuel Deliveries

1. **Verification:**
   - Check delivery quantity
   - Verify fuel type
   - Inspect quality

2. **Documentation:**
   - Keep delivery receipts
   - Enter reference numbers
   - Add detailed notes

3. **Timing:**
   - Record immediately upon receipt
   - Don't delay data entry
   - Ensure accurate dates

---

## 🆘 Troubleshooting

### Stock Doesn't Update

**Problem:** Made changes but stock not updating

**Solutions:**
1. Check your internet connection
2. Click the Refresh button
3. Verify you have permission
4. Check for error messages

### Can't Record Delivery

**Problem:** Delivery form not submitting

**Solutions:**
1. Ensure all required fields filled
2. Check date format is correct
3. Verify fuel type is selected
4. Make sure quantities are positive numbers

### Wrong Stock Amount

**Problem:** System shows incorrect stock

**Solutions:**
1. Use Adjust Stock feature
2. Enter the correction amount
3. Add detailed notes
4. Contact administrator if unsure

### Product Not Found

**Problem:** Can't find a product

**Solutions:**
1. Check spelling in search
2. Try searching by barcode
3. Clear search filters
4. Verify product exists (not deleted)

---

## 📞 Support

If you encounter issues:

1. **Check This Guide First**
2. **Ask Your Manager** - They may have experienced similar issues
3. **Contact System Administrator** - For technical problems
4. **Document the Issue** - Screenshots help troubleshooting

---

## 🎓 Training Checklist

New users should be able to:

- [ ] View fuel inventory
- [ ] Update fuel prices
- [ ] Adjust fuel stock
- [ ] View fuel history
- [ ] Search products
- [ ] Add new products
- [ ] Record stock in
- [ ] Edit product details
- [ ] Add suppliers
- [ ] Edit supplier information
- [ ] Record fuel deliveries
- [ ] Understand low stock alerts
- [ ] Read stock movement history

---

## 🚀 Quick Reference

### Common Tasks

| Task | Steps |
|------|-------|
| Update fuel price | Inventory > Fuel > Edit > Change price > Update |
| Add stock | Inventory > Products > + icon > Enter quantity > Submit |
| Record delivery | Deliveries > Record Delivery > Fill form > Submit |
| Check low stock | Look for red/orange badges on inventory items |
| Add supplier | Suppliers > Add Supplier > Fill form > Submit |

### Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Close modal | ESC |
| Search | Click search bar or /
| Submit form | Enter (when in form) |

---

## 📝 Notes

- Always double-check quantities before submitting
- Use notes fields to document changes
- Keep supplier information current
- Verify deliveries immediately
- Monitor low stock alerts regularly
- Maintain accurate reorder levels
- Review stock movements periodically

---

**Need more help?** Refer to PHASE_3_INVENTORY_COMPLETE.md for technical details.
