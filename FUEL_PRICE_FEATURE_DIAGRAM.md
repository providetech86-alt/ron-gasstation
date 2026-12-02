# Fuel Price-Based Purchase Feature - Visual Diagrams

## 1. User Interaction Flow Diagram

```
                        ┌─────────────────────────┐
                        │   User Opens POS Page   │
                        └────────────┬────────────┘
                                     │
                        ┌────────────▼────────────┐
                        │  Selects "Fuel" Tab     │
                        └────────────┬────────────┘
                                     │
                        ┌────────────▼────────────┐
                        │ Sees Fuel Cards:        │
                        │ - Diesel (₱50.00/L)     │
                        │ - Gasoline (₱48.00/L)   │
                        │ - Kerosene (₱35.00/L)   │
                        └────────────┬────────────┘
                                     │
                        ┌────────────▼────────────┐
                        │ Clicks Fuel Card        │
                        │ (e.g., Diesel)          │
                        └────────────┬────────────┘
                                     │
                        ┌────────────▼────────────────────┐
                        │  MODAL OPENS                    │
                        │  "Add Diesel"                   │
                        │  Current Price: ₱50.00/L        │
                        │  [1000               ]          │
                        │  You will get: 20.00 L          │
                        │  [Cancel] [Add to Cart]         │
                        └────────────┬────────────────────┘
                                     │
                    ┌────────────────┴────────────────────┐
                    │                                     │
        ┌───────────▼────────────┐          ┌────────────▼──────┐
        │ User Closes Modal      │          │ User Clicks Add   │
        │ (Presses X/Esc)        │          │ (or presses Enter)│
        └───────────┬────────────┘          └────────────┬──────┘
                    │                                    │
        ┌───────────▼────────────┐          ┌────────────▼──────┐
        │ Nothing Added          │          │ Diesel Added      │
        │ User Continues...      │          │ 20 L @ ₱50/L      │
        └────────────────────────┘          │ Total: ₱1,000     │
                                            │                   │
                                 ┌──────────▼──────────┐
                                 │ Cart Updated:       │
                                 │ Diesel - 20.00 L    │
                                 │ ₱1,000.00           │
                                 │                     │
                                 │ [+Add more items]   │
                                 │ [Proceed to Checkout]
                                 └─────────────────────┘
```

---

## 2. Calculation Logic Diagram

```
                         INPUT: Price Amount (₱)
                                    │
                                    ▼
                    ┌────────────────────────────────┐
                    │  User enters: 1000 PHP         │
                    └────────────┬───────────────────┘
                                 │
                    ┌────────────▼───────────────────┐
                    │  System retrieves:             │
                    │  Current Price = ₱50.00/Liter  │
                    └────────────┬───────────────────┘
                                 │
                    ┌────────────▼───────────────────┐
                    │  CALCULATION:                  │
                    │  Liters = Amount / Price/L     │
                    │  Liters = 1000 / 50            │
                    │  Liters = 20                   │
                    └────────────┬───────────────────┘
                                 │
                    ┌────────────▼───────────────────┐
                    │  OUTPUT: 20.00 Liters          │
                    │  Show in real-time preview     │
                    └────────────────────────────────┘
                                 │
                                 ▼
                    ┌────────────────────────────────┐
                    │  Add to Cart with:             │
                    │  - Quantity: 20.00 L           │
                    │  - Total: ₱1,000.00            │
                    │  - Price/L: ₱50.00             │
                    └────────────────────────────────┘
```

---

## 3. Cart State Before and After

```
BEFORE: User has nothing in cart
┌──────────────────────────────────┐
│          CART (Empty)            │
│                                  │
│    🛒 Cart is empty              │
│       Add items to get started   │
│                                  │
└──────────────────────────────────┘


AFTER: User adds Diesel by price (₱1000)
┌──────────────────────────────────────┐
│         CART (1 item)                │
├──────────────────────────────────────┤
│  Diesel                            [✕]│
│  ₱50.00 / liter                      │
│                                      │
│  [−] [20.00] [+]        ₱1,000.00    │
├──────────────────────────────────────┤
│  Subtotal:         ₱1,000.00         │
│  Tax:              ₱0.00             │
│  Total:            ₱1,000.00         │
├──────────────────────────────────────┤
│  Payment Method: [Cash ▼]            │
│  Amount Paid:    [            ]      │
│                                      │
│  [Complete Transaction]              │
└──────────────────────────────────────┘


AFTER: User adds more Diesel (₱500) - Combined
┌──────────────────────────────────────┐
│         CART (1 item)                │
├──────────────────────────────────────┤
│  Diesel                            [✕]│
│  ₱50.00 / liter                      │
│                                      │
│  [−] [30.00] [+]        ₱1,500.00    │
│      ↑                                │
│      └─ Quantity increased from       │
│         20 L to 30 L                 │
├──────────────────────────────────────┤
│  Subtotal:         ₱1,500.00         │
│  Tax:              ₱0.00             │
│  Total:            ₱1,500.00         │
├──────────────────────────────────────┤
│  Payment Method: [Cash ▼]            │
│  Amount Paid:    [            ]      │
│                                      │
│  [Complete Transaction]              │
└──────────────────────────────────────┘
```

---

## 4. Modal Dialog Structure

```
      FUEL PRICE ENTRY MODAL
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                         ┃
┃  Add Diesel                           [✕]  ← Close Button
┃                                         ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃                                         ┃
┃  Current Price: ₱50.00/L                ┃  ← Info Display
┃                                         ┃
┃  Enter Amount (₱):                      ┃  ← Label
┃  ┌─────────────────────────────────────┐┃
┃  │ 1000                                │┃  ← Input Field
┃  └─────────────────────────────────────┘┃     (Number type)
┃                                         ┃
┃  You will get: 20.00 L                  ┃  ← Real-time Calculation
┃                                         ┃     (Auto-updates as user types)
┃  ┌──────────────┐ ┌──────────────────┐ ┃
┃  │   Cancel     │ │  Add to Cart      │ ┃  ← Action Buttons
┃  └──────────────┘ └──────────────────┘ ┃
┃                                         ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛


MODAL STATE TRANSITIONS:
┌──────────┐    Click Fuel    ┌──────────┐    Enter Price    ┌──────────┐
│ Closed   │───────────────▶  │ Visible  │───────────────▶   │ Visible  │
│ (hidden) │  Modal Opens     │ Empty    │  Show Preview     │ Preview  │
│          │                  │ Input    │                   │ Shown    │
└──────────┘                  └──────────┘                   └──────────┘
     ▲                                                              │
     │                        Click Cancel                         │
     │                        or Press Esc                         │
     │                        ┌─────────────────────────────┐      │
     │                        │ Modal Closes                │      │
     │                        │ Nothing Added               │      │
     │                        └─────────────────────────────┘      │
     │                                                              │
     └──────────────────────────────────────────────────────────────
                        Click Add to Cart
                        or Press Enter
                        ┌──────────────────────┐
                        │ Fuel Added to Cart   │
                        │ Modal Closes         │
                        └──────────────────────┘
```

---

## 5. Data Flow: Frontend to Backend

```
FRONTEND: POS Component
┌────────────────────────────────────┐
│ User clicks Fuel: Diesel           │
│ Modal opens                        │
│ User enters: ₱1000                 │
│                                    │
│ addFuelToCart() called             │
│ ├─ Validates price > 0 ✓           │
│ ├─ Calculates: 1000 / 50 = 20 L   │
│ └─ Creates cart item:              │
│    {                               │
│      id: 1,                        │
│      type: 'fuel',                 │
│      quantity: 20,                 │
│      total: 1000,                  │
│      price: 50,                    │
│      fuel_name: 'Diesel'           │
│    }                               │
│                                    │
│ Cart state updated                 │
│ Modal closed                       │
└────────────────┬────────────────────┘
                 │
        ┌────────▼────────┐
        │ User continues  │
        │ Adding items    │
        └────────┬────────┘
                 │
        ┌────────▼────────────────────┐
        │ User clicks "Complete       │
        │ Transaction"                │
        │                             │
        │ processTransaction() calls   │
        │ axios.post to backend        │
        └────────┬────────────────────┘
                 │
        ┌────────▼─────────────────────────────┐
        │ TRANSACTION DATA SENT TO BACKEND:    │
        │ {                                    │
        │   items: [                           │
        │     {                                │
        │       id: 1,                         │
        │       type: 'fuel',                  │
        │       quantity: 20,  ← LITERS!       │
        │       price: 50,                     │
        │       total: 1000,                   │
        │       name: 'Diesel'                 │
        │     }                                │
        │   ],                                 │
        │   payment_method: 'cash',            │
        │   amount_paid: 1000,                 │
        │   ...                                │
        │ }                                    │
        └────────┬─────────────────────────────┘
                 │
BACKEND: POSController.php
│
├─ createTransaction() receives data
├─ quantity: 20 (liters) ← Backend expects liters
├─ No special handling needed!
├─ Processes as normal transaction
├─ Updates inventory:
│   fuel_inventory.current_stock_liters -= 20
├─ Records sale with quantity: 20
├─ Returns transaction receipt
│
└─ TRANSACTION COMPLETE ✓
  Receipt shows: 20 L of Diesel @ ₱1000
```

---

## 6. Example Scenarios

### Scenario 1: Simple Single Fuel Purchase

```
           SCENARIO: Customer wants ₱500 of Diesel

              ┌─ Click Diesel card
              │
              ├─ Modal: "Current Price ₱50.00/L"
              │
              ├─ Enter: 500
              │
              ├─ See: "You will get: 10.00 L"
              │
              ├─ Click "Add to Cart"
              │
              └─ Cart: Diesel 10 L @ ₱500

                    RESULT: 10 liters purchased
                            Transaction: ₱500
```

### Scenario 2: Multiple Fuel Additions

```
         SCENARIO: Customer adds Diesel multiple times

   Step 1: Add Diesel ₱1000
   ├─ Modal opens
   ├─ Enter: 1000
   ├─ Calculation: 1000 / 50 = 20 L
   └─ Cart shows: Diesel 20 L @ ₱1000

   Step 2: Add more Diesel ₱500
   ├─ Modal opens again (same fuel)
   ├─ Enter: 500
   ├─ Calculation: 500 / 50 = 10 L
   └─ Cart shows: Diesel 30 L @ ₱1500
                  (Quantities COMBINED)

                RESULT: 30 liters total
                        Transaction: ₱1500
```

### Scenario 3: Mixed Fuel Types

```
        SCENARIO: Customer buys different fuel types

   Step 1: Add Diesel ₱1000
   └─ Cart: Diesel 20 L @ ₱1000

   Step 2: Add Gasoline ₱800
   ├─ Modal opens
   ├─ Fuel: Gasoline (Price: ₱48/L)
   ├─ Enter: 800
   ├─ Calculation: 800 / 48 = 16.67 L
   └─ Cart adds Gasoline

   Step 3: Add Kerosene ₱200
   ├─ Modal opens
   ├─ Fuel: Kerosene (Price: ₱35/L)
   ├─ Enter: 200
   ├─ Calculation: 200 / 35 = 5.71 L
   └─ Cart adds Kerosene

   FINAL CART:
   ├─ Diesel: 20.00 L @ ₱1000
   ├─ Gasoline: 16.67 L @ ₱800
   ├─ Kerosene: 5.71 L @ ₱200
   └─ TOTAL: 42.38 L @ ₱2000

                RESULT: Multiple fuels in one transaction
                        All quantities calculated correctly
```

---

## 7. Error Handling Flow

```
          ERROR HANDLING IN FUEL PRICE ENTRY

    User Interaction
            │
            ▼
    ┌─────────────────┐
    │ Enter Amount    │
    └────────┬────────┘
             │
    ┌────────▼─────────────────────┐
    │ Validation Check             │
    └────────┬──────────┬──────────┘
             │          │
        ┌────▼─┐    ┌───▼────┐
    YES │      │    │        │  NO
        └──────┘    │        └──────┐
                    │               │
         Amount > 0?│               │ Show Error
                    │               │ "Enter valid price"
                    │               │
                    ▼               ▼
            ✓ VALID             ✗ INVALID
                    │               │
                    ├─ Calculate    └──▶ Disable Add Button
                    │  liters           └──▶ Keep modal open
                    │                      └──▶ User fixes input
                    ├─ Show preview
                    │
                    ├─ Enable Add Button
                    │
                    └─ User can proceed
```

---

## 8. Component Architecture

```
                    POS.jsx (Main Component)
                            │
            ┌───────────────┼───────────────┐
            │               │               │
            ▼               ▼               ▼
        ┌─────────┐   ┌──────────┐    ┌───────────┐
        │ Fuel    │   │ Products │    │ Shopping  │
        │ Browser │   │ Browser  │    │ Cart      │
        │         │   │          │    │           │
        └────┬────┘   └────┬─────┘    └─────┬─────┘
             │             │                │
             ▼             ▼                ▼
       ┌──────────┐  ┌──────────┐    ┌───────────┐
       │ onClick  │  │ onClick  │    │ Cart      │
       │ Opens    │  │ Direct   │    │ Display   │
       │ Modal    │  │ Add      │    │ &         │
       └──────────┘  └──────────┘    │ Controls  │
             │                       └───────────┘
             │
             ▼
       ┌──────────────────┐
       │ FUEL PRICE MODAL │
       │ (NEW COMPONENT)  │
       ├──────────────────┤
       │ - Input amount   │
       │ - Calculate L    │
       │ - Add to cart    │
       └──────────────────┘
```

---

## 9. State Management

```
                  POS Component State

┌─────────────────────────────────────────────┐
│          EXISTING STATE (Unchanged)         │
├─────────────────────────────────────────────┤
│ • fuelTypes: array                          │
│ • products: array                           │
│ • categories: array                         │
│ • cart: array                               │
│ • customer: object                          │
│ • paymentMethod: string                     │
│ • amountPaid: string                        │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│          NEW STATE (For Fuel Price)         │
├─────────────────────────────────────────────┤
│ • showFuelPriceModal: boolean               │
│   └─ Controls modal visibility              │
│                                             │
│ • selectedFuel: object                      │
│   └─ Stores current fuel being purchased    │
│                                             │
│ • fuelPrice: string                         │
│   └─ Stores user input (price amount)       │
└─────────────────────────────────────────────┘
```

---

This comprehensive visual guide helps understand the fuel price-based purchase feature from multiple angles!
