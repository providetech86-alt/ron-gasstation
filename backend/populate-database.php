<?php
// Master Database Population Script
// This script populates ALL database tables with seed data
// Visit: http://localhost/ron-gasstation/backend/populate-database.php

header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/config/database.php';

$output = [
    'timestamp' => date('Y-m-d H:i:s'),
    'steps' => [],
    'success' => false,
    'total_items_added' => 0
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
    
    // ===== ROLES =====
    $output['steps'][] = ['name' => 'Populating Roles', 'status' => 'pending'];
    
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM roles");
    $stmt->execute();
    $roleCount = $stmt->fetch()['count'];
    
    if ($roleCount === 0) {
        $roles = [
            ['Administrator', 'Full system access', '["all"]'],
            ['Manager', 'Monitor and manage operations', '["view_dashboard", "view_reports", "manage_inventory", "approve_discounts"]'],
            ['Cashier', 'Process transactions', '["access_pos", "view_transactions", "process_sales"]']
        ];
        
        foreach ($roles as $role) {
            $stmt = $conn->prepare(
                "INSERT INTO roles (role_name, description, permissions) VALUES (?, ?, ?)"
            );
            $stmt->execute($role);
        }
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['added'] = count($roles);
        $output['total_items_added'] += count($roles);
    } else {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'skipped';
        $output['steps'][sizeof($output['steps'])-1]['reason'] = 'Already exists';
    }
    
    // ===== BRANCHES =====
    $output['steps'][] = ['name' => 'Populating Branches', 'status' => 'pending'];
    
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM branches");
    $stmt->execute();
    $branchCount = $stmt->fetch()['count'];
    
    if ($branchCount === 0) {
        $stmt = $conn->prepare(
            "INSERT INTO branches (branch_code, branch_name, address, contact_number, email, manager_name, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?)"
        );
        $stmt->execute(['BR001', 'Main Station', '123 Main Street, City', '0912-345-6789', 'main@gasstation.com', 'John Manager', 'active']);
        
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['added'] = 1;
        $output['total_items_added'] += 1;
    } else {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'skipped';
        $output['steps'][sizeof($output['steps'])-1]['reason'] = 'Already exists';
    }
    
    // ===== USERS =====
    $output['steps'][] = ['name' => 'Populating Users', 'status' => 'pending'];
    
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM users");
    $stmt->execute();
    $userCount = $stmt->fetch()['count'];
    
    if ($userCount === 0) {
        $users = [
            [1, 1, 'admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'System Administrator', 'admin@gasstation.com', '0912-111-1111'],
            [2, 1, 'manager', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Station Manager', 'manager@gasstation.com', '0912-222-2222'],
            [3, 1, 'cashier1', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Cashier One', 'cashier1@gasstation.com', '0912-333-3333'],
            [3, 1, 'cashier2', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Cashier Two', 'cashier2@gasstation.com', '0912-444-4444']
        ];
        
        foreach ($users as $user) {
            $stmt = $conn->prepare(
                "INSERT INTO users (role_id, branch_id, username, password, full_name, email, contact_number, status) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, 'active')"
            );
            $stmt->execute($user);
        }
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['added'] = count($users);
        $output['total_items_added'] += count($users);
    } else {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'skipped';
        $output['steps'][sizeof($output['steps'])-1]['reason'] = 'Already exists';
    }
    
    // ===== FUEL TYPES =====
    $output['steps'][] = ['name' => 'Populating Fuel Types', 'status' => 'pending'];
    
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM fuel_types");
    $stmt->execute();
    $fuelTypeCount = $stmt->fetch()['count'];
    
    if ($fuelTypeCount === 0) {
        $fuelTypes = [
            ['REG91', 'Regular Gasoline 91', 'Standard unleaded gasoline'],
            ['PRE95', 'Premium Gasoline 95', 'High octane premium gasoline'],
            ['DSL', 'Diesel', 'Standard diesel fuel'],
            ['PDSL', 'Premium Diesel', 'High performance diesel']
        ];
        
        foreach ($fuelTypes as $fuel) {
            $stmt = $conn->prepare(
                "INSERT INTO fuel_types (fuel_code, fuel_name, description, status) VALUES (?, ?, ?, 'active')"
            );
            $stmt->execute($fuel);
        }
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['added'] = count($fuelTypes);
        $output['total_items_added'] += count($fuelTypes);
    } else {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'skipped';
        $output['steps'][sizeof($output['steps'])-1]['reason'] = 'Already exists';
    }
    
    // ===== FUEL INVENTORY =====
    $output['steps'][] = ['name' => 'Populating Fuel Inventory', 'status' => 'pending'];
    
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM fuel_inventory");
    $stmt->execute();
    $fuelInvCount = $stmt->fetch()['count'];
    
    if ($fuelInvCount === 0) {
        $stmt = $conn->prepare("SELECT id FROM fuel_types ORDER BY id");
        $stmt->execute();
        $fuelTypes = $stmt->fetchAll(PDO::FETCH_COLUMN);
        
        $inventory = [
            [1, 5000.00, 1000.00, 10000.00, 55.00, 65.50],
            [1, 4500.00, 1000.00, 10000.00, 60.00, 71.00],
            [1, 6000.00, 1500.00, 12000.00, 54.00, 63.00],
            [1, 3500.00, 1000.00, 10000.00, 58.00, 68.50]
        ];
        
        foreach ($fuelTypes as $index => $fuelTypeId) {
            if (isset($inventory[$index])) {
                $inv = $inventory[$index];
                $stmt = $conn->prepare(
                    "INSERT INTO fuel_inventory (branch_id, fuel_type_id, current_stock_liters, minimum_stock_level, maximum_stock_level, purchase_price_per_liter, selling_price_per_liter) 
                     VALUES (?, ?, ?, ?, ?, ?, ?)"
                );
                $stmt->execute([$inv[0], $fuelTypeId, $inv[1], $inv[2], $inv[3], $inv[4], $inv[5]]);
            }
        }
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['added'] = count($fuelTypes);
        $output['total_items_added'] += count($fuelTypes);
    } else {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'skipped';
        $output['steps'][sizeof($output['steps'])-1]['reason'] = 'Already exists';
    }
    
    // ===== SUPPLIERS =====
    $output['steps'][] = ['name' => 'Populating Suppliers', 'status' => 'pending'];
    
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM suppliers");
    $stmt->execute();
    $supplierCount = $stmt->fetch()['count'];
    
    if ($supplierCount === 0) {
        $suppliers = [
            ['SUP001', 'Petron Corporation', 'Juan Dela Cruz', '0917-111-2222', 'sales@petron.com', 'fuel'],
            ['SUP002', 'Shell Philippines', 'Maria Santos', '0918-222-3333', 'sales@shell.com', 'fuel'],
            ['SUP003', 'Auto Parts Supplier Inc.', 'Pedro Garcia', '0919-333-4444', 'info@autoparts.com', 'product']
        ];
        
        foreach ($suppliers as $supplier) {
            $stmt = $conn->prepare(
                "INSERT INTO suppliers (supplier_code, supplier_name, contact_person, contact_number, email, supplier_type, status) 
                 VALUES (?, ?, ?, ?, ?, ?, 'active')"
            );
            $stmt->execute($supplier);
        }
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['added'] = count($suppliers);
        $output['total_items_added'] += count($suppliers);
    } else {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'skipped';
        $output['steps'][sizeof($output['steps'])-1]['reason'] = 'Already exists';
    }
    
    // ===== PRODUCT CATEGORIES =====
    $output['steps'][] = ['name' => 'Populating Product Categories', 'status' => 'pending'];
    
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM product_categories");
    $stmt->execute();
    $categoryCount = $stmt->fetch()['count'];
    
    if ($categoryCount === 0) {
        $categories = [
            ['Engine Oil', 'Motor oils and lubricants'],
            ['Car Accessories', 'Vehicle accessories and parts'],
            ['Convenience Store', 'Snacks, drinks, and other items'],
            ['Maintenance Products', 'Car care and maintenance']
        ];
        
        foreach ($categories as $category) {
            $stmt = $conn->prepare(
                "INSERT INTO product_categories (category_name, description, status) VALUES (?, ?, 'active')"
            );
            $stmt->execute($category);
        }
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['added'] = count($categories);
        $output['total_items_added'] += count($categories);
    } else {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'skipped';
        $output['steps'][sizeof($output['steps'])-1]['reason'] = 'Already exists';
    }
    
    // ===== PRODUCTS =====
    $output['steps'][] = ['name' => 'Populating Products', 'status' => 'pending'];
    
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM products");
    $stmt->execute();
    $productCount = $stmt->fetch()['count'];
    
    if ($productCount === 0) {
        $products = [
            ['PRD001', '1234567890001', 'Fully Synthetic Oil 10W-40', 1, 3, 450.00, 599.00],
            ['PRD002', '1234567890002', 'Semi-Synthetic Oil 5W-30', 1, 3, 350.00, 499.00],
            ['PRD003', '1234567890003', 'Air Freshener', 2, 3, 50.00, 89.00],
            ['PRD004', '1234567890004', 'Windshield Washer Fluid', 4, 3, 80.00, 125.00],
            ['PRD005', '1234567890005', 'Bottled Water 500ml', 3, 3, 10.00, 20.00],
            ['PRD006', '1234567890006', 'Energy Drink', 3, 3, 30.00, 55.00],
            ['PRD007', '1234567890007', 'Car Wash Soap', 4, 3, 150.00, 225.00],
            ['PRD008', '1234567890008', 'Microfiber Towel', 2, 3, 100.00, 180.00]
        ];
        
        foreach ($products as $product) {
            $stmt = $conn->prepare(
                "INSERT INTO products (product_code, barcode, product_name, category_id, supplier_id, purchase_price, selling_price, unit_of_measurement, status) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, 'piece', 'active')"
            );
            $stmt->execute($product);
        }
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['added'] = count($products);
        $output['total_items_added'] += count($products);
    } else {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'skipped';
        $output['steps'][sizeof($output['steps'])-1]['reason'] = 'Already exists';
    }
    
    // ===== PRODUCT INVENTORY =====
    $output['steps'][] = ['name' => 'Populating Product Inventory', 'status' => 'pending'];
    
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM product_inventory");
    $stmt->execute();
    $prodInvCount = $stmt->fetch()['count'];
    
    if ($prodInvCount === 0) {
        $stmt = $conn->prepare("SELECT id FROM products ORDER BY id");
        $stmt->execute();
        $products = $stmt->fetchAll(PDO::FETCH_COLUMN);
        
        $quantities = [50, 45, 100, 60, 200, 150, 30, 75];
        
        foreach ($products as $index => $productId) {
            if (isset($quantities[$index])) {
                $stmt = $conn->prepare(
                    "INSERT INTO product_inventory (branch_id, product_id, available_quantity) VALUES (?, ?, ?)"
                );
                $stmt->execute([1, $productId, $quantities[$index]]);
            }
        }
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['added'] = count($products);
        $output['total_items_added'] += count($products);
    } else {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'skipped';
        $output['steps'][sizeof($output['steps'])-1]['reason'] = 'Already exists';
    }
    
    // ===== CUSTOMERS =====
    $output['steps'][] = ['name' => 'Populating Customers', 'status' => 'pending'];
    
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM customers");
    $stmt->execute();
    $customerCount = $stmt->fetch()['count'];
    
    if ($customerCount === 0) {
        $customers = [
            ['CUST001', 'Juan Dela Cruz', '0917-555-1111', 'juan@email.com', '123 Sample St., Manila'],
            ['CUST002', 'Maria Santos', '0918-555-2222', 'maria@email.com', '456 Test Ave., Quezon City'],
            ['CUST003', 'Pedro Reyes', '0919-555-3333', 'pedro@email.com', '789 Demo Rd., Makati']
        ];
        
        foreach ($customers as $customer) {
            $stmt = $conn->prepare(
                "INSERT INTO customers (customer_code, full_name, contact_number, email, address, registration_date, status) 
                 VALUES (?, ?, ?, ?, ?, ?, 'active')"
            );
            $stmt->execute([$customer[0], $customer[1], $customer[2], $customer[3], $customer[4], date('Y-m-d')]);
        }
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'success';
        $output['steps'][sizeof($output['steps'])-1]['added'] = count($customers);
        $output['total_items_added'] += count($customers);
    } else {
        $output['steps'][sizeof($output['steps'])-1]['status'] = 'skipped';
        $output['steps'][sizeof($output['steps'])-1]['reason'] = 'Already exists';
    }
    
    // Commit transaction
    $conn->commit();
    
    $output['success'] = true;
    $output['message'] = "Database populated successfully! {$output['total_items_added']} items added.";
    
} catch (Exception $e) {
    if (isset($conn)) {
        $conn->rollBack();
    }
    $output['success'] = false;
    $output['message'] = 'Error: ' . $e->getMessage();
    $output['error'] = $e->getMessage();
}

echo json_encode($output, JSON_PRETTY_PRINT);
?>
