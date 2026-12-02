-- ========================================================
-- Phase 4: Customer & Loyalty Management ALTER Queries
-- Database Schema Updates - DOES NOT DROP DATA
-- ========================================================
-- This script safely modifies existing tables to support
-- Phase 4 Customer & Loyalty Management features.
-- All existing data is preserved and migrated.
-- ========================================================

-- ============================================
-- STEP 1: Create loyalty_tiers table (new)
-- ============================================
CREATE TABLE IF NOT EXISTS loyalty_tiers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tier_name VARCHAR(50) NOT NULL UNIQUE,
    minimum_points INT NOT NULL DEFAULT 0,
    points_multiplier DECIMAL(3, 2) NOT NULL DEFAULT 1.00,
    benefits TEXT,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_minimum_points (minimum_points)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- STEP 2: Alter customers table
-- ============================================
-- Add new columns if they don't exist
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS first_name VARCHAR(50),
ADD COLUMN IF NOT EXISTS last_name VARCHAR(50),
ADD COLUMN IF NOT EXISTS phone_number VARCHAR(20),
ADD COLUMN IF NOT EXISTS date_registered TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Add indexes for new columns
ALTER TABLE customers 
ADD INDEX IF NOT EXISTS idx_phone_number (phone_number),
ADD INDEX IF NOT EXISTS idx_status (status),
ADD INDEX IF NOT EXISTS idx_customer_code (customer_code),
ADD INDEX IF NOT EXISTS idx_email (email),
ADD INDEX IF NOT EXISTS idx_date_registered (date_registered);

-- Migrate data from full_name to first_name and last_name (only if not already done)
UPDATE customers 
SET 
    first_name = TRIM(SUBSTRING_INDEX(full_name, ' ', 1)),
    last_name = TRIM(SUBSTRING_INDEX(full_name, ' ', -1))
WHERE (first_name IS NULL OR first_name = '') 
  AND full_name IS NOT NULL
  AND full_name != '';

-- Migrate phone data - copy contact_number to phone_number if needed
UPDATE customers 
SET phone_number = contact_number 
WHERE phone_number IS NULL 
  AND contact_number IS NOT NULL;

-- Migrate registration date - copy registration_date to date_registered if needed
UPDATE customers 
SET date_registered = registration_date 
WHERE date_registered = CURRENT_TIMESTAMP 
  AND registration_date IS NOT NULL;

-- ============================================
-- STEP 3: Alter loyalty_cards table
-- ============================================
-- Step 3a: Modify the membership_status enum first
ALTER TABLE loyalty_cards 
MODIFY COLUMN membership_status ENUM('active', 'suspended', 'expired', 'inactive') DEFAULT 'active';

-- Step 3b: Add new columns
ALTER TABLE loyalty_cards 
ADD COLUMN IF NOT EXISTS loyalty_tier_id INT DEFAULT 1,
ADD COLUMN IF NOT EXISTS current_points INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS card_issued_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Step 3c: Add indexes for new columns
ALTER TABLE loyalty_cards 
ADD INDEX IF NOT EXISTS idx_loyalty_tier_id (loyalty_tier_id),
ADD INDEX IF NOT EXISTS idx_card_number (card_number),
ADD INDEX IF NOT EXISTS idx_customer_id (customer_id);

-- Step 3d: Migrate data from available_points to current_points
UPDATE loyalty_cards 
SET current_points = available_points
WHERE current_points = 0 
  AND available_points IS NOT NULL 
  AND available_points > 0;

-- Step 3e: Migrate registration_date to card_issued_date
UPDATE loyalty_cards 
SET card_issued_date = registration_date
WHERE card_issued_date = CURRENT_TIMESTAMP 
  AND registration_date IS NOT NULL;

-- NOTE: Foreign key constraint will be added in STEP 5 after loyalty_tiers is populated

-- ============================================
-- STEP 4: Alter loyalty_points_transactions table
-- ============================================
-- Step 4a: Check if the points column exists, and add notes if needed
ALTER TABLE loyalty_points_transactions 
ADD COLUMN IF NOT EXISTS notes TEXT;

-- Step 4b: Update transaction_type enum to include 'earn' instead of 'earned'
-- Note: We're keeping the old values for compatibility
ALTER TABLE loyalty_points_transactions 
MODIFY COLUMN transaction_type ENUM('earned', 'redeemed', 'expired', 'adjusted', 'earn', 'redeem') NOT NULL;

-- Step 4c: Add indexes for performance
ALTER TABLE loyalty_points_transactions 
ADD INDEX IF NOT EXISTS idx_transaction_type (transaction_type),
ADD INDEX IF NOT EXISTS idx_loyalty_card_id (loyalty_card_id),
ADD INDEX IF NOT EXISTS idx_transaction_date (transaction_date);

-- ============================================
-- STEP 5: Insert default loyalty tiers FIRST
-- ============================================
-- IMPORTANT: Must insert tiers BEFORE adding foreign key constraint!
INSERT IGNORE INTO loyalty_tiers (id, tier_name, minimum_points, points_multiplier, benefits) VALUES
(1, 'Bronze', 0, 1.00, 'Basic tier - 1 point per peso spent'),
(2, 'Silver', 500, 1.25, 'Silver tier - 1.25 points per peso spent + 5% discount'),
(3, 'Gold', 1500, 1.5, 'Gold tier - 1.5 points per peso spent + 10% discount'),
(4, 'Platinum', 3000, 2.0, 'Platinum tier - 2 points per peso spent + 15% discount + Priority support');

-- Set auto increment for loyalty_tiers
ALTER TABLE loyalty_tiers AUTO_INCREMENT=5;

-- Now safe to add foreign key constraint (tiers exist)
ALTER TABLE loyalty_cards 
ADD CONSTRAINT fk_loyalty_tier 
FOREIGN KEY (loyalty_tier_id) REFERENCES loyalty_tiers(id) ON DELETE RESTRICT;

-- ============================================
-- STEP 6: Verification - Check Tables
-- ============================================
-- After running this script, verify that all columns exist:
-- 
-- 1. Check loyalty_tiers table:
--    DESCRIBE loyalty_tiers;
--
-- 2. Check customers has new columns:
--    DESCRIBE customers;
--    SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
--    WHERE TABLE_NAME='customers' AND TABLE_SCHEMA='gasoline_station_db';
--
-- 3. Check loyalty_cards has new columns:
--    DESCRIBE loyalty_cards;
--    SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
--    WHERE TABLE_NAME='loyalty_cards' AND TABLE_SCHEMA='gasoline_station_db';
--
-- 4. Check data was migrated:
--    SELECT id, full_name, first_name, last_name, phone_number, contact_number FROM customers LIMIT 1;
--    SELECT id, card_number, available_points, current_points FROM loyalty_cards LIMIT 1;
--
-- 5. Verify loyalty tiers inserted:
--    SELECT * FROM loyalty_tiers ORDER BY minimum_points;

-- ========================================================
-- SUCCESS! Database is now ready for Phase 4
-- ========================================================
-- All existing data has been preserved and migrated.
-- New tables and columns have been created.
-- Next Step: 
--   1. Refresh the browser
--   2. Go to Customers page
--   3. Go to Loyalty Cards page
--   4. Test creating a new customer and issuing a loyalty card
