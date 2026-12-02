<?php
/**
 * Add New Cashier Account
 * This script adds a new cashier user to the system
 */

require_once __DIR__ . '/config/database.php';

$db = new Database();
$conn = $db->getConnection();

try {
    // Get the Cashier role ID (role_id = 3)
    $roleQuery = "SELECT id FROM roles WHERE role_name = 'Cashier'";
    $roleStmt = $conn->prepare($roleQuery);
    $roleStmt->execute();
    $role = $roleStmt->fetch();
    
    if (!$role) {
        echo json_encode([
            'success' => false,
            'message' => 'Cashier role not found'
        ]);
        exit;
    }
    
    $roleId = $role['id'];
    $branchId = 1; // Default branch
    
    // New cashier details
    $username = 'cashier3';
    $password = 'password123';
    $fullName = 'New Cashier';
    $email = 'cashier3@gasstation.com';
    $contactNumber = '0912-333-3333';
    $status = 'active';
    
    // Hash password using bcrypt
    $hashedPassword = password_hash($password, PASSWORD_BCRYPT, ['cost' => 10]);
    
    // Check if user already exists
    $checkQuery = "SELECT id FROM users WHERE username = :username";
    $checkStmt = $conn->prepare($checkQuery);
    $checkStmt->bindParam(':username', $username);
    $checkStmt->execute();
    
    if ($checkStmt->rowCount() > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Username already exists'
        ]);
        exit;
    }
    
    // Insert new cashier
    $insertQuery = "INSERT INTO users (
        role_id, branch_id, username, password, full_name, 
        email, contact_number, status
    ) VALUES (
        :role_id, :branch_id, :username, :password, :full_name,
        :email, :contact_number, :status
    )";
    
    $insertStmt = $conn->prepare($insertQuery);
    $insertStmt->bindParam(':role_id', $roleId);
    $insertStmt->bindParam(':branch_id', $branchId);
    $insertStmt->bindParam(':username', $username);
    $insertStmt->bindParam(':password', $hashedPassword);
    $insertStmt->bindParam(':full_name', $fullName);
    $insertStmt->bindParam(':email', $email);
    $insertStmt->bindParam(':contact_number', $contactNumber);
    $insertStmt->bindParam(':status', $status);
    
    $insertStmt->execute();
    
    $userId = $conn->lastInsertId();
    
    echo json_encode([
        'success' => true,
        'message' => 'New cashier account created successfully!',
        'details' => [
            'user_id' => $userId,
            'username' => $username,
            'password' => $password,
            'full_name' => $fullName,
            'email' => $email,
            'contact_number' => $contactNumber,
            'status' => $status,
            'role' => 'Cashier'
        ]
    ]);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
