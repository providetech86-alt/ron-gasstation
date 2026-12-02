<?php
// API Diagnostic Test
// Access at: http://localhost/ron-gasstation/backend/test-api.php

header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 1);

session_start();

$results = [
    'timestamp' => date('Y-m-d H:i:s'),
    'tests' => []
];

// TEST 1: Database Connection
$results['tests']['database'] = [
    'name' => 'Database Connection',
    'status' => 'pending'
];

try {
    require_once __DIR__ . '/config/database.php';
    $db = new Database();
    $conn = $db->getConnection();
    
    if ($conn) {
        $results['tests']['database']['status'] = 'success';
        $results['tests']['database']['message'] = 'Connected to MySQL';
    } else {
        $results['tests']['database']['status'] = 'failed';
        $results['tests']['database']['message'] = 'Connection failed';
    }
} catch (Exception $e) {
    $results['tests']['database']['status'] = 'error';
    $results['tests']['database']['message'] = $e->getMessage();
}

// TEST 2: Table Existence
$results['tests']['tables'] = [
    'name' => 'Database Tables',
    'status' => 'pending',
    'tables' => []
];

if (isset($conn) && $conn) {
    $tables = [
        'users', 'roles', 'branches', 'fuel_types', 'fuel_inventory', 
        'products', 'product_inventory', 'suppliers', 'customers', 
        'loyalty_cards', 'voucher_cards'
    ];
    
    foreach ($tables as $table) {
        try {
            $stmt = $conn->prepare("SELECT COUNT(*) as count FROM $table");
            $stmt->execute();
            $count = $stmt->fetch()['count'];
            $results['tests']['tables']['tables'][$table] = [
                'exists' => true,
                'count' => $count
            ];
        } catch (PDOException $e) {
            $results['tests']['tables']['tables'][$table] = [
                'exists' => false,
                'error' => $e->getMessage()
            ];
        }
    }
    
    $results['tests']['tables']['status'] = 'success';
}

// TEST 3: Session Status
$results['tests']['session'] = [
    'name' => 'Session Status',
    'status' => 'success',
    'session_id' => session_id(),
    'user_logged_in' => isset($_SESSION['user_id']) ? true : false,
    'user_data' => isset($_SESSION['user_id']) ? [
        'user_id' => $_SESSION['user_id'] ?? null,
        'username' => $_SESSION['username'] ?? null,
        'role_name' => $_SESSION['role_name'] ?? null,
        'branch_id' => $_SESSION['branch_id'] ?? null
    ] : 'No user logged in'
];

// TEST 4: CORS Configuration
$results['tests']['cors'] = [
    'name' => 'CORS Headers',
    'status' => 'success',
    'cors_origin' => $_SERVER['HTTP_ORIGIN'] ?? 'Not set',
    'request_method' => $_SERVER['REQUEST_METHOD'],
    'remote_addr' => $_SERVER['REMOTE_ADDR']
];

// TEST 5: File Permissions
$results['tests']['files'] = [
    'name' => 'File Permissions',
    'status' => 'pending',
    'files' => []
];

$files_to_check = [
    'config/database.php',
    'config/cors.php',
    'middleware/Auth.php',
    'helpers/Response.php',
    'controllers/AuthController.php',
    'controllers/InventoryController.php',
    'controllers/SupplierController.php'
];

foreach ($files_to_check as $file) {
    $filepath = __DIR__ . '/' . $file;
    $results['tests']['files']['files'][$file] = [
        'exists' => file_exists($filepath),
        'readable' => is_readable($filepath)
    ];
}
$results['tests']['files']['status'] = 'success';

// TEST 6: Sample Data Query
if (isset($conn) && $conn) {
    $results['tests']['sample_data'] = [
        'name' => 'Sample Data Verification',
        'status' => 'pending',
        'data' => []
    ];
    
    try {
        // Check users
        $stmt = $conn->prepare("SELECT id, username, full_name, role_name FROM users LIMIT 1");
        $stmt->execute();
        $user = $stmt->fetch();
        $results['tests']['sample_data']['data']['sample_user'] = $user ?: 'No users found';
        
        // Check fuel types
        $stmt = $conn->prepare("SELECT id, fuel_name, fuel_code FROM fuel_types LIMIT 1");
        $stmt->execute();
        $fuel = $stmt->fetch();
        $results['tests']['sample_data']['data']['sample_fuel'] = $fuel ?: 'No fuel types found';
        
        // Check suppliers
        $stmt = $conn->prepare("SELECT id, supplier_name FROM suppliers LIMIT 1");
        $stmt->execute();
        $supplier = $stmt->fetch();
        $results['tests']['sample_data']['data']['sample_supplier'] = $supplier ?: 'No suppliers found';
        
        // Check products
        $stmt = $conn->prepare("SELECT id, product_name FROM products LIMIT 1");
        $stmt->execute();
        $product = $stmt->fetch();
        $results['tests']['sample_data']['data']['sample_product'] = $product ?: 'No products found';
        
        $results['tests']['sample_data']['status'] = 'success';
    } catch (PDOException $e) {
        $results['tests']['sample_data']['status'] = 'error';
        $results['tests']['sample_data']['error'] = $e->getMessage();
    }
}

// Generate Summary
$results['summary'] = [
    'total_tests' => count($results['tests']),
    'passed' => 0,
    'failed' => 0,
    'pending' => 0
];

foreach ($results['tests'] as $test) {
    if ($test['status'] === 'success') {
        $results['summary']['passed']++;
    } elseif ($test['status'] === 'failed' || $test['status'] === 'error') {
        $results['summary']['failed']++;
    } else {
        $results['summary']['pending']++;
    }
}

// Output Results
echo json_encode($results, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
?>
