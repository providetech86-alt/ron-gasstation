-- Phase 4: Customer & Loyalty Management Migration
-- This file adds missing tables and alters existing ones for Phase 4

-- Drop tables that need to be recreated
DROP TABLE IF EXISTS loyalty_points_transactions;
DROP TABLE IF EXISTS loyalty_cards;
DROP TABLE IF EXISTS loyalty_tiers;
DROP TABLE IF EXISTS customers;

-- Create loyalty_tiers table (new)
CREATE TABLE loyalty_tiers (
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

-- Create updated customers table
CREATE TABLE customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_code VARCHAR(20) NOT NULL UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50),
    phone_number VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    address TEXT,
    total_purchases DECIMAL(15, 2) DEFAULT 0.00,
    date_registered TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_phone_number (phone_number),
    INDEX idx_email (email),
    INDEX idx_status (status),
    INDEX idx_date_registered (date_registered)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create updated loyalty_cards table
CREATE TABLE loyalty_cards (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    loyalty_tier_id INT NOT NULL DEFAULT 1,
    card_number VARCHAR(50) NOT NULL UNIQUE,
    current_points INT DEFAULT 0,
    card_issued_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (loyalty_tier_id) REFERENCES loyalty_tiers(id) ON DELETE RESTRICT,
    INDEX idx_card_number (card_number),
    INDEX idx_customer_id (customer_id),
    INDEX idx_loyalty_tier_id (loyalty_tier_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create loyalty_points_transactions table
CREATE TABLE loyalty_points_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    loyalty_card_id INT NOT NULL,
    transaction_type ENUM('earn', 'redeem', 'expired', 'adjusted') NOT NULL,
    points_earned INT NOT NULL,
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (loyalty_card_id) REFERENCES loyalty_cards(id) ON DELETE CASCADE,
    INDEX idx_loyalty_card_id (loyalty_card_id),
    INDEX idx_transaction_date (transaction_date),
    INDEX idx_transaction_type (transaction_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default loyalty tiers
INSERT INTO loyalty_tiers (tier_name, minimum_points, points_multiplier, benefits) VALUES
('Bronze', 0, 1.00, 'Basic tier - 1 point per peso spent'),
('Silver', 500, 1.25, 'Silver tier - 1.25 points per peso spent + 5% discount'),
('Gold', 1500, 1.5, 'Gold tier - 1.5 points per peso spent + 10% discount'),
('Platinum', 3000, 2.0, 'Platinum tier - 2 points per peso spent + 15% discount + Priority support');

-- Set auto_increment to start after inserted values
ALTER TABLE loyalty_tiers AUTO_INCREMENT=5;
