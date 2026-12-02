-- ============================================
-- SIMPLE FIX - If the full script fails
-- Run this simplified version instead
-- ============================================

-- Step 1: Create loyalty_tiers table
CREATE TABLE IF NOT EXISTS loyalty_tiers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tier_name VARCHAR(50) NOT NULL UNIQUE,
    minimum_points INT NOT NULL DEFAULT 0,
    points_multiplier DECIMAL(3, 2) NOT NULL DEFAULT 1.00,
    benefits TEXT,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Step 2: Insert loyalty tiers (DO THIS FIRST!)
INSERT IGNORE INTO loyalty_tiers (id, tier_name, minimum_points, points_multiplier, benefits) VALUES
(1, 'Bronze', 0, 1.00, 'Basic tier - 1 point per peso spent'),
(2, 'Silver', 500, 1.25, 'Silver tier - 1.25 points per peso spent + 5% discount'),
(3, 'Gold', 1500, 1.5, 'Gold tier - 1.5 points per peso spent + 10% discount'),
(4, 'Platinum', 3000, 2.0, 'Platinum tier - 2 points per peso spent + 15% discount + Priority support');

-- Step 3: Add columns to customers table
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS first_name VARCHAR(50),
ADD COLUMN IF NOT EXISTS last_name VARCHAR(50),
ADD COLUMN IF NOT EXISTS phone_number VARCHAR(20),
ADD COLUMN IF NOT EXISTS date_registered TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Step 4: Migrate customer data
UPDATE customers 
SET 
    first_name = TRIM(SUBSTRING_INDEX(full_name, ' ', 1)),
    last_name = TRIM(SUBSTRING_INDEX(full_name, ' ', -1)),
    phone_number = COALESCE(phone_number, contact_number)
WHERE first_name IS NULL OR first_name = '';

-- Step 5: Add columns to loyalty_cards table
ALTER TABLE loyalty_cards 
ADD COLUMN IF NOT EXISTS loyalty_tier_id INT DEFAULT 1,
ADD COLUMN IF NOT EXISTS current_points INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS card_issued_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Step 6: Migrate loyalty card data
UPDATE loyalty_cards 
SET current_points = COALESCE(current_points, available_points, 0)
WHERE available_points > 0;

-- Step 7: Add notes column to loyalty_points_transactions
ALTER TABLE loyalty_points_transactions 
ADD COLUMN IF NOT EXISTS notes TEXT;

-- Step 8: Add indexes
ALTER TABLE customers ADD INDEX IF NOT EXISTS idx_phone_number (phone_number);
ALTER TABLE loyalty_cards ADD INDEX IF NOT EXISTS idx_loyalty_tier_id (loyalty_tier_id);

-- Step 9: Add foreign key (NOW safe, tiers exist!)
ALTER TABLE loyalty_cards 
ADD CONSTRAINT IF NOT EXISTS fk_loyalty_tier 
FOREIGN KEY (loyalty_tier_id) REFERENCES loyalty_tiers(id) ON DELETE RESTRICT;

-- Done! Verify:
SELECT * FROM loyalty_tiers;
SELECT COUNT(*) as customers_count FROM customers;
SELECT COUNT(*) as loyalty_cards_count FROM loyalty_cards;
