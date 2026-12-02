<?php
/**
 * Script to add new users to the system
 * Access via: http://localhost/ron-gasstation/backend/add_new_users.php
 */

require_once __DIR__ . '/config/database.php';

$db = new Database();
$conn = $db->getConnection();

$password = 'password123';
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

try {
    // First, verify roles exist
    $roleQuery = "SELECT id FROM roles WHERE role_name IN ('Administrator', 'Cashier')";
    $roleStmt = $conn->prepare($roleQuery);
    $roleStmt->execute();
    $roles = $roleStmt->fetchAll();
    
    if (count($roles) < 2) {
        echo "Error: Required roles not found. Please ensure 'Administrator' and 'Cashier' roles exist in the database.\n";
        exit;
    }
    
    // Get role IDs
    $roles_assoc = [];
    foreach ($roles as $role) {
        // Need to fetch role_name too
    }
    
    // Get role IDs
    $adminRoleQuery = "SELECT id FROM roles WHERE role_name = 'Administrator' LIMIT 1";
    $cashierRoleQuery = "SELECT id FROM roles WHERE role_name = 'Cashier' LIMIT 1";
    
    $adminRoleStmt = $conn->prepare($adminRoleQuery);
    $adminRoleStmt->execute();
    $adminRole = $adminRoleStmt->fetch();
    
    $cashierRoleStmt = $conn->prepare($cashierRoleQuery);
    $cashierRoleStmt->execute();
    $cashierRole = $cashierRoleStmt->fetch();
    
    if (!$adminRole || !$cashierRole) {
        echo "Error: Could not find Administrator or Cashier roles.\n";
        exit;
    }
    
    $adminRoleId = $adminRole['id'];
    $cashierRoleId = $cashierRole['id'];
    
    // Add admin user
    $addAdminQuery = "INSERT INTO users (role_id, branch_id, username, password, full_name, email, contact_number, status) 
                     VALUES (:role_id, NULL, 'admin2', :password, 'Admin User Two', 'admin2@gasstation.com', '0912-555-5555', 'active')";
    $addAdminStmt = $conn->prepare($addAdminQuery);
    $addAdminStmt->bindParam(':role_id', $adminRoleId);
    $addAdminStmt->bindParam(':password', $hashedPassword);
    $addAdminStmt->execute();
    
    echo "✓ Added admin2 user<br>";
    
    // Add cashier users
    $newCashiers = [
        ['username' => 'cashier3', 'full_name' => 'Cashier Three', 'email' => 'cashier3@gasstation.com', 'phone' => '0912-555-6666'],
        ['username' => 'cashier4', 'full_name' => 'Cashier Four', 'email' => 'cashier4@gasstation.com', 'phone' => '0912-555-7777'],
        ['username' => 'cashier5', 'full_name' => 'Cashier Five', 'email' => 'cashier5@gasstation.com', 'phone' => '0912-555-8888'],
    ];
    
    $addCashierQuery = "INSERT INTO users (role_id, branch_id, username, password, full_name, email, contact_number, status) 
                       VALUES (:role_id, NULL, :username, :password, :full_name, :email, :phone, 'active')";
    
    foreach ($newCashiers as $cashier) {
        $addCashierStmt = $conn->prepare($addCashierQuery);
        $addCashierStmt->bindParam(':role_id', $cashierRoleId);
        $addCashierStmt->bindParam(':username', $cashier['username']);
        $addCashierStmt->bindParam(':password', $hashedPassword);
        $addCashierStmt->bindParam(':full_name', $cashier['full_name']);
        $addCashierStmt->bindParam(':email', $cashier['email']);
        $addCashierStmt->bindParam(':phone', $cashier['phone']);
        $addCashierStmt->execute();
        
        echo "✓ Added " . $cashier['username'] . " user<br>";
    }
    
    echo "<br><strong>All users added successfully!</strong><br><br>";
    echo "New Users:<br>";
    echo "- admin2 / password123 (Administrator)<br>";
    echo "- cashier3 / password123 (Cashier)<br>";
    echo "- cashier4 / password123 (Cashier)<br>";
    echo "- cashier5 / password123 (Cashier)<br>";
    
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
