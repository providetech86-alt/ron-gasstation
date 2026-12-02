-- Seed Data for Gasoline Station Management System

-- Insert roles
INSERT INTO roles (role_name, description, permissions) VALUES
('Administrator', 'Full system access', '["all"]'),
('Manager', 'Monitor and manage operations', '["view_dashboard", "view_reports", "manage_inventory", "approve_discounts"]'),
('Cashier', 'Process transactions', '["access_pos", "view_transactions", "process_sales"]');

-- Insert branch
INSERT INTO branches (branch_code, branch_name, address, contact_number, email, manager_name, status) VALUES
('BR001', 'Main Station', '123 Main Street, City', '0912-345-6789', 'main@gasstation.com', 'John Manager', 'active');

-- Insert users (password: password123 - hashed)
INSERT INTO users (role_id, branch_id, username, password, full_name, email, contact_number, status) VALUES
(1, 1, 'admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'System Administrator', 'admin@gasstation.com', '0912-111-1111', 'active'),
(2, 1, 'manager', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Station Manager', 'manager@gasstation.com', '0912-222-2222', 'active'),
(3, 1, 'cashier1', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Cashier One', 'cashier1@gasstation.com', '0912-333-3333', 'active'),
(3, 1, 'cashier2', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Cashier Two', 'cashier2@gasstation.com', '0912-444-4444', 'active');

-- Insert fuel types
INSERT INTO fuel_types (fuel_code, fuel_name, description, status) VALUES
('REG91', 'Regular Gasoline 91', 'Standard unleaded gasoline', 'active'),
('PRE95', 'Premium Gasoline 95', 'High octane premium gasoline', 'active'),
('DSL', 'Diesel', 'Standard diesel fuel', 'active'),
('PDSL', 'Premium Diesel', 'High performance diesel', 'active');

-- Insert fuel inventory
INSERT INTO fuel_inventory (branch_id, fuel_type_id, current_stock_liters, minimum_stock_level, maximum_stock_level, purchase_price_per_liter, selling_price_per_liter) VALUES
(1, 1, 5000.00, 1000.00, 10000.00, 55.00, 65.50),
(1, 2, 4500.00, 1000.00, 10000.00, 60.00, 71.00),
(1, 3, 6000.00, 1500.00, 12000.00, 54.00, 63.00),
(1, 4, 3500.00, 1000.00, 10000.00, 58.00, 68.50);

-- Insert suppliers
INSERT INTO suppliers (supplier_code, supplier_name, contact_person, contact_number, email, supplier_type, status) VALUES
('SUP001', 'Petron Corporation', 'Juan Dela Cruz', '0917-111-2222', 'sales@petron.com', 'fuel', 'active'),
('SUP002', 'Shell Philippines', 'Maria Santos', '0918-222-3333', 'sales@shell.com', 'fuel', 'active'),
('SUP003', 'Auto Parts Supplier Inc.', 'Pedro Garcia', '0919-333-4444', 'info@autoparts.com', 'product', 'active');

-- Insert product categories
INSERT INTO product_categories (category_name, description, status) VALUES
('Engine Oil', 'Motor oils and lubricants', 'active'),
('Car Accessories', 'Vehicle accessories and parts', 'active'),
('Convenience Store', 'Snacks, drinks, and other items', 'active'),
('Maintenance Products', 'Car care and maintenance', 'active');

-- Insert products
INSERT INTO products (product_code, barcode, product_name, category_id, supplier_id, purchase_price, selling_price, reorder_level, unit_of_measurement, status) VALUES
('PRD001', '1234567890001', 'Fully Synthetic Oil 10W-40', 1, 3, 450.00, 599.00, 20, 'bottle', 'active'),
('PRD002', '1234567890002', 'Semi-Synthetic Oil 5W-30', 1, 3, 350.00, 499.00, 20, 'bottle', 'active'),
('PRD003', '1234567890003', 'Air Freshener', 2, 3, 50.00, 89.00, 50, 'piece', 'active'),
('PRD004', '1234567890004', 'Windshield Washer Fluid', 4, 3, 80.00, 125.00, 30, 'bottle', 'active'),
('PRD005', '1234567890005', 'Bottled Water 500ml', 3, 3, 10.00, 20.00, 100, 'bottle', 'active'),
('PRD006', '1234567890006', 'Energy Drink', 3, 3, 30.00, 55.00, 50, 'can', 'active'),
('PRD007', '1234567890007', 'Car Wash Soap', 4, 3, 150.00, 225.00, 15, 'bottle', 'active'),
('PRD008', '1234567890008', 'Microfiber Towel', 2, 3, 100.00, 180.00, 25, 'piece', 'active');

-- Insert product inventory
INSERT INTO product_inventory (branch_id, product_id, available_quantity) VALUES
(1, 1, 50),
(1, 2, 45),
(1, 3, 100),
(1, 4, 60),
(1, 5, 200),
(1, 6, 150),
(1, 7, 30),
(1, 8, 75);

-- Insert sample customers
INSERT INTO customers (customer_code, full_name, contact_number, email, address, registration_date, status) VALUES
('CUST001', 'Juan Dela Cruz', '0917-555-1111', 'juan@email.com', '123 Sample St., Manila', CURDATE(), 'active'),
('CUST002', 'Maria Santos', '0918-555-2222', 'maria@email.com', '456 Test Ave., Quezon City', CURDATE(), 'active'),
('CUST003', 'Pedro Reyes', '0919-555-3333', 'pedro@email.com', '789 Demo Rd., Makati', CURDATE(), 'active');

-- Insert loyalty cards
INSERT INTO loyalty_cards (customer_id, card_number, qr_code, available_points, total_points_earned, membership_status, registration_date) VALUES
(1, 'LC-2026-0001', 'QR-LC-2026-0001', 150, 500, 'active', CURDATE()),
(2, 'LC-2026-0002', 'QR-LC-2026-0002', 200, 450, 'active', CURDATE()),
(3, 'LC-2026-0003', 'QR-LC-2026-0003', 100, 300, 'active', CURDATE());

-- Insert voucher cards
INSERT INTO voucher_cards (voucher_code, voucher_name, voucher_type, voucher_value, minimum_purchase, valid_from, valid_until, max_usage, status) VALUES
('VCH-100OFF', '100 Pesos Off', 'fixed_amount', 100.00, 500.00, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 100, 'active'),
('VCH-10PCT', '10% Discount', 'percentage', 10.00, 300.00, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 60 DAY), 50, 'active'),
('VCH-FUEL5', '5 Pesos Per Liter Discount', 'fuel_per_liter', 5.00, 0.00, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 15 DAY), 200, 'active');

-- Insert system settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, description, category) VALUES
('loyalty_points_per_100', '1', 'number', 'Points earned per 100 pesos purchase', 'loyalty'),
('loyalty_points_to_peso', '100', 'number', 'Points needed to redeem 50 pesos', 'loyalty'),
('loyalty_peso_value', '50', 'number', 'Peso value when redeeming points', 'loyalty'),
('tax_rate', '0', 'number', 'Tax rate percentage (0 for no tax)', 'general'),
('receipt_header', 'MAIN STATION GASOLINE', 'string', 'Receipt header text', 'receipt'),
('receipt_footer', 'Thank you for your business!', 'string', 'Receipt footer text', 'receipt'),
('low_stock_alert_enabled', 'true', 'boolean', 'Enable low stock alerts', 'inventory'),
('minimum_fuel_alert', '1000', 'number', 'Minimum fuel liters before alert', 'inventory');
