<?php
// Ensure Database is Properly Seeded
// Access at: http://localhost/ron-gasstation/backend/ensure-database.php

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
    
    // STEP 1: Check if roles exist
    $output['steps'][] = ['step' => 'Check roles', 'status' => 'pending'];
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM roles");
    $stmt->execute();
    $roleCount = $stmt->fetch()['count'];
    
    if ($roleCount === 0) {
        $output['steps'][0]['status'] = 'fixing';
        $output['steps'][0]['message'] = 'No roles found, inserting...';
        
        $roles = [
            ['Administrator', 'Full system access'],
            ['Manager', 'Monitor and manage operations'],
            ['Cashier', 'Process transactions']
        ];
        
        foreach ($roles as $role) {
            $stmt = $conn->prepare(
                "INSERT INTO roles (role_name, description, permissions) VALUES (?, ?, ?)"
            );
            $stmt->execute([$role[0], $role[1], '["all"]']);
        }
        
        $output['steps'][0]['status'] = 'success';
        $output['steps'][0]['message'] = 'Roles inserted: 3 roles';
    } else {
        $output['steps'][0]['status'] = 'success';
        $output['steps'][0]['message'] = "Roles exist: {$roleCount} roles";
    }
    
    // STEP 2: Check if branches exist
    $output['steps'][] = ['step' => 'Check branches', 'status' => 'pending'];
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM branches");
    $stmt->execute();
    $branchCount = $stmt->fetch()['count'];
    
    if ($branchCount === 0) {
        $output['steps'][1]['status'] = 'fixing';
        $output['steps'][1]['message'] = 'No branches found, inserting...';
        
        $stmt = $conn->prepare(
            "INSERT INTO branches (branch_code, branch_name, address, contact_number, email, manager_name, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?)"
        );
        $stmt->execute([
            'BR001',
            'Main Station',
            '123 Main Street, City',
            '0912-345-6789',
            'main@gasstation.com',
            'John Manager',
            'active'
        ]);
        
        $output['steps'][1]['status'] = 'success';
        $output['steps'][1]['message'] = 'Main branch inserted';
    } else {
        $output['steps'][1]['status'] = 'success';
        $output['steps'][1]['message'] = "Branches exist: {$branchCount} branches";
    }
    
    // STEP 3: Check if users exist
    $output['steps'][] = ['step' => 'Check users', 'status' => 'pending'];
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM users");
    $stmt->execute();
    $userCount = $stmt->fetch()['count'];
    
    if ($userCount === 0) {
        $output['steps'][2]['status'] = 'fixing';
        $output['steps'][2]['message'] = 'No users found, inserting...';
        
        // Get role IDs
        $stmt = $conn->prepare("SELECT id, role_name FROM roles");
        $stmt->execute();
        $roles = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
        $branchId = 1; // Main branch
        
        $users = [
            ['admin', 'password123', 'System Administrator', 'admin@gasstation.com', '0912-111-1111', 'Administrator'],
            ['manager', 'password123', 'Station Manager', 'manager@gasstation.com', '0912-222-2222', 'Manager'],
            ['cashier1', 'password123', 'Cashier One', 'cashier1@gasstation.com', '0912-333-3333', 'Cashier'],
            ['cashier2', 'password123', 'Cashier Two', 'cashier2@gasstation.com', '0912-444-4444', 'Cashier']
        ];
        
        foreach ($users as $user) {
            $hashedPassword = password_hash($user[1], PASSWORD_BCRYPT);
            $roleId = array_search($user[5], $roles);
            
            if ($roleId) {
                $stmt = $conn->prepare(
                    "INSERT INTO users (role_id, branch_id, username, password, full_name, email, contact_number, status) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
                );
                $stmt->execute([$roleId, $branchId, $user[0], $hashedPassword, $user[2], $user[3], $user[4], 'active']);
            }
        }
        
        $output['steps'][2]['status'] = 'success';
        $output['steps'][2]['message'] = 'Users inserted: 4 users';
    } else {
        $output['steps'][2]['status'] = 'success';
        $output['steps'][2]['message'] = "Users exist: {$userCount} users";
    }
    
    // STEP 4: Check fuel types
    $output['steps'][] = ['step' => 'Check fuel types', 'status' => 'pending'];
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM fuel_types");
    $stmt->execute();
    $fuelTypeCount = $stmt->fetch()['count'];
    
    if ($fuelTypeCount === 0) {
        $output['steps'][3]['status'] = 'fixing';
        $output['steps'][3]['message'] = 'No fuel types found, inserting...';
        
        $fuelTypes = [
            ['REG91', 'Regular Gasoline 91', 'Standard unleaded gasoline'],
            ['PRE95', 'Premium Gasoline 95', 'High octane premium gasoline'],
            ['DSL', 'Diesel', 'Standard diesel fuel'],
            ['PDSL', 'Premium Diesel', 'High performance diesel']
        ];
        
        foreach ($fuelTypes as $fuel) {
            $stmt = $conn->prepare(
                "INSERT INTO fuel_types (fuel_code, fuel_name, description, status) VALUES (?, ?, ?, ?)"
            );
            $stmt->execute([$fuel[0], $fuel[1], $fuel[2], 'active']);
        }
        
        $output['steps'][3]['status'] = 'success';
        $output['steps'][3]['message'] = 'Fuel types inserted: 4 types';
    } else {
        $output['steps'][3]['status'] = 'success';
        $output['steps'][3]['message'] = "Fuel types exist: {$fuelTypeCount} types";
    }
    
    // STEP 5: Check fuel inventory
    $output['steps'][] = ['step' => 'Check fuel inventory', 'status' => 'pending'];
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM fuel_inventory");
    $stmt->execute();
    $fuelInvCount = $stmt->fetch()['count'];
    
    if ($fuelInvCount === 0) {
        $output['steps'][4]['status'] = 'fixing';
        $output['steps'][4]['message'] = 'No fuel inventory found, inserting...';
        
        $stmt = $conn->prepare("SELECT id FROM fuel_types ORDER BY id");
        $stmt->execute();
        $fuelTypes = $stmt->fetchAll(PDO::FETCH_COLUMN);
        $branchId = 1;
        
        $inventory = [
            [5000.00, 1000.00, 10000.00, 55.00, 65.50],
            [4500.00, 1000.00, 10000.00, 60.00, 71.00],
            [6000.00, 1500.00, 12000.00, 54.00, 63.00],
            [3500.00, 1000.00, 10000.00, 58.00, 68.50]
        ];
        
        foreach ($fuelTypes as $index => $fuelTypeId) {
            if (isset($inventory[$index])) {
                $inv = $inventory[$index];
                $stmt = $conn->prepare(
                    "INSERT INTO fuel_inventory (branch_id, fuel_type_id, current_stock_liters, minimum_stock_level, maximum_stock_level, purchase_price_per_liter, selling_price_per_liter) 
                     VALUES (?, ?, ?, ?, ?, ?, ?)"
                );
                $stmt->execute([$branchId, $fuelTypeId, $inv[0], $inv[1], $inv[2], $inv[3], $inv[4]]);
            }
        }
        
        $output['steps'][4]['status'] = 'success';
        $output['steps'][4]['message'] = 'Fuel inventory inserted: ' . count($fuelTypes) . ' records';
    } else {
        $output['steps'][4]['status'] = 'success';
        $output['steps'][4]['message'] = "Fuel inventory exists: {$fuelInvCount} records";
    }
    
    // STEP 6: Check suppliers
    $output['steps'][] = ['step' => 'Check suppliers', 'status' => 'pending'];
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM suppliers");
    $stmt->execute();
    $supplierCount = $stmt->fetch()['count'];
    
    if ($supplierCount === 0) {
        $output['steps'][5]['status'] = 'fixing';
        $output['steps'][5]['message'] = 'No suppliers found, inserting...';
        
        $suppliers = [
            ['SUP001', 'Petron Corporation', 'Juan Dela Cruz', '0917-111-2222', 'sales@petron.com', 'fuel'],
            ['SUP002', 'Shell Philippines', 'Maria Santos', '0918-222-3333', 'sales@shell.com', 'fuel'],
            ['SUP003', 'Auto Parts Supplier Inc.', 'Pedro Garcia', '0919-333-4444', 'info@autoparts.com', 'product']
        ];
        
        foreach ($suppliers as $supplier) {
            $stmt = $conn->prepare(
                "INSERT INTO suppliers (supplier_code, supplier_name, contact_person, contact_number, email, supplier_type, status) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)"
            );
            $stmt->execute([$supplier[0], $supplier[1], $supplier[2], $supplier[3], $supplier[4], $supplier[5], 'active']);
        }
        
        $output['steps'][5]['status'] = 'success';
        $output['steps'][5]['message'] = 'Suppliers inserted: ' . count($suppliers) . ' suppliers';
    } else {
        $output['steps'][5]['status'] = 'success';
        $output['steps'][5]['message'] = "Suppliers exist: {$supplierCount} suppliers";
    }
    
    // STEP 7: Check product categories
    $output['steps'][] = ['step' => 'Check product categories', 'status' => 'pending'];
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM product_categories");
    $stmt->execute();
    $categoryCount = $stmt->fetch()['count'];
    
    if ($categoryCount === 0) {
        $output['steps'][6]['status'] = 'fixing';
        $output['steps'][6]['message'] = 'No product categories found, inserting...';
        
        $categories = [
            'Engine Oil',
            'Car Accessories',
            'Convenience Store',
            'Maintenance Products'
        ];
        
        foreach ($categories as $category) {
            $stmt = $conn->prepare(
                "INSERT INTO product_categories (category_name, status) VALUES (?, ?)"
            );
            $stmt->execute([$category, 'active']);
        }
        
        $output['steps'][6]['status'] = 'success';
        $output['steps'][6]['message'] = 'Product categories inserted: ' . count($categories) . ' categories';
    } else {
        $output['steps'][6]['status'] = 'success';
        $output['steps'][6]['message'] = "Product categories exist: {$categoryCount} categories";
    }
    
    // STEP 8: Check products
    $output['steps'][] = ['step' => 'Check products', 'status' => 'pending'];
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM products");
    $stmt->execute();
    $productCount = $stmt->fetch()['count'];
    
    if ($productCount === 0) {
        $output['steps'][7]['status'] = 'fixing';
        $output['steps'][7]['message'] = 'No products found, inserting...';
        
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
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
            );
            $stmt->execute([$product[0], $product[1], $product[2], $product[3], $product[4], $product[5], $product[6], 'piece', 'active']);
        }
        
        $output['steps'][7]['status'] = 'success';
        $output['steps'][7]['message'] = 'Products inserted: ' . count($products) . ' products';
    } else {
        $output['steps'][7]['status'] = 'success';
        $output['steps'][7]['message'] = "Products exist: {$productCount} products";
    }
    
    // STEP 9: Check product inventory
    $output['steps'][] = ['step' => 'Check product inventory', 'status' => 'pending'];
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM product_inventory");
    $stmt->execute();
    $prodInvCount = $stmt->fetch()['count'];
    
    if ($prodInvCount === 0) {
        $output['steps'][8]['status'] = 'fixing';
        $output['steps'][8]['message'] = 'No product inventory found, inserting...';
        
        $stmt = $conn->prepare("SELECT id FROM products ORDER BY id");
        $stmt->execute();
        $products = $stmt->fetchAll(PDO::FETCH_COLUMN);
        $branchId = 1;
        
        $quantities = [50, 45, 100, 60, 200, 150, 30, 75];
        
        foreach ($products as $index => $productId) {
            if (isset($quantities[$index])) {
                $stmt = $conn->prepare(
                    "INSERT INTO product_inventory (branch_id, product_id, available_quantity) VALUES (?, ?, ?)"
                );
                $stmt->execute([$branchId, $productId, $quantities[$index]]);
            }
        }
        
        $output['steps'][8]['status'] = 'success';
        $output['steps'][8]['message'] = 'Product inventory inserted: ' . count($products) . ' records';
    } else {
        $output['steps'][8]['status'] = 'success';
        $output['steps'][8]['message'] = "Product inventory exists: {$prodInvCount} records";
    }
    
    // STEP 10: Check customers
    $output['steps'][] = ['step' => 'Check customers', 'status' => 'pending'];
    $stmt = $conn->prepare("SELECT COUNT(*) as count FROM customers");
    $stmt->execute();
    $customerCount = $stmt->fetch()['count'];
    
    if ($customerCount === 0) {
        $output['steps'][9]['status'] = 'fixing';
        $output['steps'][9]['message'] = 'No customers found, inserting...';
        
        $customers = [
            ['CUST001', 'Juan Dela Cruz', '0917-555-1111', 'juan@email.com', '123 Sample St., Manila'],
            ['CUST002', 'Maria Santos', '0918-555-2222', 'maria@email.com', '456 Test Ave., Quezon City'],
            ['CUST003', 'Pedro Reyes', '0919-555-3333', 'pedro@email.com', '789 Demo Rd., Makati']
        ];
        
        foreach ($customers as $customer) {
            $stmt = $conn->prepare(
                "INSERT INTO customers (customer_code, full_name, contact_number, email, address, registration_date, status) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)"
            );
            $stmt->execute([$customer[0], $customer[1], $customer[2], $customer[3], $customer[4], date('Y-m-d'), 'active']);
        }
        
        $output['steps'][9]['status'] = 'success';
        $output['steps'][9]['message'] = 'Customers inserted: ' . count($customers) . ' customers';
    } else {
        $output['steps'][9]['status'] = 'success';
        $output['steps'][9]['message'] = "Customers exist: {$customerCount} customers";
    }
    
    $output['success'] = true;
    $output['message'] = 'Database has been verified and populated with necessary data';
    
} catch (Exception $e) {
    $output['success'] = false;
    $output['error'] = $e->getMessage();
    $output['trace'] = $e->getTraceAsString();
}

echo json_encode($output, JSON_PRETTY_PRINT);
?>
