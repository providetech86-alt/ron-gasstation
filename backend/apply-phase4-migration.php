<?php
// Apply Phase 4 Database Migration
// This adds missing columns to customers and loyalty_cards tables
// Visit: http://localhost/ron-gasstation/backend/apply-phase4-migration.php

header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/config/database.php';

$output = [
    'timestamp' => date('Y-m-d H:i:s'),
    'steps' => [],
    'success' => false
];

try {
    $db = new Database();
    $conn = $db->getConnection();
    
    if (!$conn) {
        throw new Exception('Cannot connect to database');
    }
    
    $output['steps'][] = ['name' => 'Database Connection', 'status' => 'success'];
    
    // Start transaction
    $conn->beginTransaction();
    
    // ===== STEP 1: Add columns to customers table =====
    $output['steps'][] = ['name' => 'Adding columns to customers table', 'status' => 'pending'];
    
    try {
        // Add first_name column if not exists
        $conn->exec("ALTER TABLE customers ADD COLUMN IF NOT EXISTS first_name VARCHAR(50)");
        
        // Add last_name column if not exists
        $conn->exec("ALTER TABLE customers ADD COLUMN IF NOT EXISTS last_name VARCHAR(50)");
        
        // Add phone_number column if not exists
        $conn->exec("ALTER TABLE customers ADD COLUMN IF NOT EXISTS phone_number VARCHAR(20)");
        
        // Add date_registered column if not exists
        $conn->exec("ALTER TABLE customers ADD COLUMN IF NOT EXISTS date_registered TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
        
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['message'] = 'Columns added to customers table';
    } catch (Exception $e) {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'error';
        $output['steps'][sizeof($output['steps'])-1]['error'] = $e->getMessage();
    }
    
    // ===== STEP 2: Migrate data - split full_name and copy contact_number =====
    $output['steps'][] = ['name' => 'Migrating customer data', 'status' => 'pending'];
    
    try {
        // Split full_name into first_name and last_name
        $conn->exec("
            UPDATE customers 
            SET 
                first_name = TRIM(SUBSTRING_INDEX(full_name, ' ', 1)),
                last_name = TRIM(SUBSTRING_INDEX(full_name, ' ', -1)),
                phone_number = COALESCE(phone_number, contact_number),
                date_registered = COALESCE(date_registered, registration_date, NOW())
            WHERE (first_name IS NULL OR first_name = '')
        ");
        
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['message'] = 'Customer data migrated';
    } catch (Exception $e) {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'error';
        $output['steps'][sizeof($output['steps'])-1]['error'] = $e->getMessage();
    }
    
    // ===== STEP 3: Create loyalty_tiers table =====
    $output['steps'][] = ['name' => 'Creating loyalty_tiers table', 'status' => 'pending'];
    
    try {
        $conn->exec("
            CREATE TABLE IF NOT EXISTS loyalty_tiers (
                id INT AUTO_INCREMENT PRIMARY KEY,
                tier_name VARCHAR(50) NOT NULL UNIQUE,
                tier_level INT NOT NULL,
                min_points INT NOT NULL DEFAULT 0,
                max_points INT DEFAULT NULL,
                points_multiplier DECIMAL(3, 2) NOT NULL DEFAULT 1.00,
                discount_percentage DECIMAL(5, 2) DEFAULT 0,
                benefits TEXT,
                status ENUM('active', 'inactive') DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY unique_level (tier_level)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        ");
        
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['message'] = 'loyalty_tiers table created';
    } catch (Exception $e) {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'error';
        $output['steps'][sizeof($output['steps'])-1]['error'] = $e->getMessage();
    }
    
    // ===== STEP 4: Populate loyalty_tiers =====
    $output['steps'][] = ['name' => 'Populating loyalty tiers', 'status' => 'pending'];
    
    try {
        $stmt = $conn->prepare("SELECT COUNT(*) as count FROM loyalty_tiers");
        $stmt->execute();
        $tierCount = $stmt->fetch()['count'];
        
        if ($tierCount === 0) {
            $tiers = [
                ['Bronze', 1, 0, 999, 1.00, 0, 'Entry level tier for new customers'],
                ['Silver', 2, 1000, 4999, 1.50, 5, 'Moderate discount and enhanced benefits'],
                ['Gold', 3, 5000, 9999, 2.00, 10, 'Significant discount and VIP treatment'],
                ['Platinum', 4, 10000, NULL, 3.00, 15, 'Highest tier with premium benefits']
            ];
            
            foreach ($tiers as $tier) {
                $stmt = $conn->prepare(
                    "INSERT INTO loyalty_tiers (tier_name, tier_level, min_points, max_points, points_multiplier, discount_percentage, benefits, status) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, 'active')"
                );
                $stmt->execute($tier);
            }
        }
        
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['message'] = 'Loyalty tiers populated';
    } catch (Exception $e) {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'error';
        $output['steps'][sizeof($output['steps'])-1]['error'] = $e->getMessage();
    }
    
    // ===== STEP 5: Add columns to loyalty_cards table =====
    $output['steps'][] = ['name' => 'Adding columns to loyalty_cards table', 'status' => 'pending'];
    
    try {
        // Add loyalty_tier_id column if not exists
        $conn->exec("ALTER TABLE loyalty_cards ADD COLUMN IF NOT EXISTS loyalty_tier_id INT DEFAULT 1");
        
        // Add current_points column if not exists
        $conn->exec("ALTER TABLE loyalty_cards ADD COLUMN IF NOT EXISTS current_points INT DEFAULT 0");
        
        // Add card_issued_date column if not exists
        $conn->exec("ALTER TABLE loyalty_cards ADD COLUMN IF NOT EXISTS card_issued_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
        
        // Add foreign key if not exists
        $conn->exec("
            ALTER TABLE loyalty_cards 
            ADD CONSTRAINT IF NOT EXISTS fk_loyalty_tier 
            FOREIGN KEY (loyalty_tier_id) REFERENCES loyalty_tiers(id) ON DELETE SET DEFAULT
        ");
        
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['message'] = 'Columns added to loyalty_cards table';
    } catch (Exception $e) {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'error';
        $output['steps'][sizeof($output['steps'])-1]['error'] = $e->getMessage();
    }
    
    // ===== STEP 6: Migrate loyalty_cards data =====
    $output['steps'][] = ['name' => 'Migrating loyalty_cards data', 'status' => 'pending'];
    
    try {
        // Update current_points from available_points if not set
        $conn->exec("
            UPDATE loyalty_cards 
            SET current_points = COALESCE(current_points, available_points)
            WHERE current_points = 0 AND available_points > 0
        ");
        
        // Set card_issued_date from registration_date if not set
        $conn->exec("
            UPDATE loyalty_cards 
            SET card_issued_date = COALESCE(card_issued_date, registration_date, NOW())
            WHERE card_issued_date IS NULL
        ");
        
        // Set default loyalty tier based on points
        $conn->exec("
            UPDATE loyalty_cards lc
            SET loyalty_tier_id = (
                SELECT id FROM loyalty_tiers lt
                WHERE lc.current_points >= lt.min_points
                AND (lt.max_points IS NULL OR lc.current_points < lt.max_points)
                ORDER BY lt.tier_level DESC
                LIMIT 1
            )
            WHERE loyalty_tier_id = 1 OR loyalty_tier_id IS NULL
        ");
        
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['message'] = 'Loyalty cards data migrated';
    } catch (Exception $e) {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'error';
        $output['steps'][sizeof($output['steps'])-1]['error'] = $e->getMessage();
    }
    
    // ===== STEP 7: Add indexes =====
    $output['steps'][] = ['name' => 'Adding indexes for performance', 'status' => 'pending'];
    
    try {
        $conn->exec("ALTER TABLE customers ADD INDEX IF NOT EXISTS idx_phone_number (phone_number)");
        $conn->exec("ALTER TABLE customers ADD INDEX IF NOT EXISTS idx_date_registered (date_registered)");
        $conn->exec("ALTER TABLE loyalty_cards ADD INDEX IF NOT EXISTS idx_loyalty_tier_id (loyalty_tier_id)");
        
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['message'] = 'Indexes added for performance';
    } catch (Exception $e) {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'error';
        $output['steps'][sizeof($output['steps'])-1]['error'] = $e->getMessage();
    }
    
    // Commit transaction
    $conn->commit();
    
    $output['success'] = true;
    $output['message'] = 'Phase 4 migration applied successfully!';
    
} catch (Exception $e) {
    if (isset($conn)) {
        try {
            $conn->rollBack();
        } catch (Exception $rb) {
            // Rollback failed, ignore
        }
    }
    $output['success'] = false;
    $output['message'] = 'Error: ' . $e->getMessage();
    $output['error'] = $e->getMessage();
}

echo json_encode($output, JSON_PRETTY_PRINT);
?>
