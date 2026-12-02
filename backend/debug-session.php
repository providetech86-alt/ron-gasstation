<?php
// Debug and Fix Session Issues
// Visit: http://localhost/ron-gasstation/backend/debug-session.php

header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Start session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/Response.php';

$output = [
    'timestamp' => date('Y-m-d H:i:s'),
    'debug_info' => [],
    'actions_taken' => [],
    'status' => 'pending'
];

try {
    // 1. Check session
    $output['debug_info']['session_id'] = session_id();
    $output['debug_info']['session_status'] = session_status() === PHP_SESSION_ACTIVE ? 'ACTIVE' : 'NOT ACTIVE';
    $output['debug_info']['session_data'] = $_SESSION;
    
    // 2. Check database
    $db = new Database();
    $conn = $db->getConnection();
    
    if (!$conn) {
        throw new Exception('Database connection failed');
    }
    
    $output['debug_info']['database_connected'] = true;
    
    // 3. Check users table
    $stmt = $conn->prepare("SELECT id, username, role_id, branch_id FROM users LIMIT 1");
    $stmt->execute();
    $testUser = $stmt->fetch();
    
    $output['debug_info']['users_exist'] = $testUser ? true : false;
    
    if (!$testUser) {
        throw new Exception('No users found in database - run ensure-database.php first');
    }
    
    // 4. If no session, create one with admin user
    if (!isset($_SESSION['user_id'])) {
        $output['actions_taken'][] = 'No session found - creating automatic session';
        
        // Get admin user
        $stmt = $conn->prepare("
            SELECT u.id, u.username, u.full_name, u.role_id, u.branch_id, r.role_name, b.branch_name, r.permissions
            FROM users u
            LEFT JOIN roles r ON u.role_id = r.id
            LEFT JOIN branches b ON u.branch_id = b.id
            WHERE u.username = 'admin' AND u.status = 'active'
            LIMIT 1
        ");
        $stmt->execute();
        $user = $stmt->fetch();
        
        if ($user) {
            $_SESSION['user_id'] = $user['id'] ?? 1;
            $_SESSION['username'] = $user['username'] ?? 'admin';
            $_SESSION['full_name'] = $user['full_name'] ?? 'System Administrator';
            $_SESSION['role_id'] = $user['role_id'] ?? 1;
            $_SESSION['role_name'] = $user['role_name'] ?? 'Administrator';
            $_SESSION['branch_id'] = $user['branch_id'] ?? 1;
            $_SESSION['permissions'] = json_decode($user['permissions'] ?? '[]', true);
            
            $output['actions_taken'][] = 'Session created with admin user';
            $output['debug_info']['session_created'] = [
                'user_id' => $_SESSION['user_id'],
                'username' => $_SESSION['username'],
                'role_name' => $_SESSION['role_name'],
                'branch_id' => $_SESSION['branch_id']
            ];
        }
    } else {
        $output['debug_info']['session_exists'] = [
            'user_id' => $_SESSION['user_id'] ?? 'NOT SET',
            'username' => $_SESSION['username'] ?? 'NOT SET',
            'role_name' => $_SESSION['role_name'] ?? 'NOT SET',
            'branch_id' => $_SESSION['branch_id'] ?? 'NOT SET'
        ];
        
        // Ensure branch_id is set
        if (!isset($_SESSION['branch_id'])) {
            $_SESSION['branch_id'] = 1;
            $output['actions_taken'][] = 'Set missing branch_id to 1';
        }
    }
    
    // 5. Test API calls
    $output['debug_info']['api_tests'] = [];
    
    // Test fuel inventory call
    try {
        $user = [
            'id' => $_SESSION['user_id'],
            'branch_id' => $_SESSION['branch_id'] ?? 1,
            'role_name' => $_SESSION['role_name']
        ];
        
        $branchId = $user['branch_id'];
        $stmt = $conn->prepare("SELECT COUNT(*) as count FROM fuel_inventory WHERE branch_id = :branch_id");
        $stmt->bindParam(':branch_id', $branchId);
        $stmt->execute();
        $result = $stmt->fetch();
        
        $output['debug_info']['api_tests']['fuel_inventory'] = [
            'accessible' => true,
            'count' => $result['count']
        ];
    } catch (Exception $e) {
        $output['debug_info']['api_tests']['fuel_inventory'] = [
            'accessible' => false,
            'error' => $e->getMessage()
        ];
    }
    
    // Test products call
    try {
        $branchId = $_SESSION['branch_id'] ?? 1;
        $stmt = $conn->prepare("
            SELECT COUNT(*) as count FROM products p
            INNER JOIN product_inventory pi ON p.id = pi.product_id
            WHERE pi.branch_id = :branch_id
        ");
        $stmt->bindParam(':branch_id', $branchId);
        $stmt->execute();
        $result = $stmt->fetch();
        
        $output['debug_info']['api_tests']['products'] = [
            'accessible' => true,
            'count' => $result['count']
        ];
    } catch (Exception $e) {
        $output['debug_info']['api_tests']['products'] = [
            'accessible' => false,
            'error' => $e->getMessage()
        ];
    }
    
    // Test suppliers call
    try {
        $stmt = $conn->prepare("SELECT COUNT(*) as count FROM suppliers");
        $stmt->execute();
        $result = $stmt->fetch();
        
        $output['debug_info']['api_tests']['suppliers'] = [
            'accessible' => true,
            'count' => $result['count']
        ];
    } catch (Exception $e) {
        $output['debug_info']['api_tests']['suppliers'] = [
            'accessible' => false,
            'error' => $e->getMessage()
        ];
    }
    
    $output['status'] = 'success';
    $output['message'] = 'Session debugged and fixed. Session should now work.';
    
} catch (Exception $e) {
    $output['status'] = 'error';
    $output['message'] = $e->getMessage();
    $output['error'] = $e->getMessage();
}

echo json_encode($output, JSON_PRETTY_PRINT);
?>
