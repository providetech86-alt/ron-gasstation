<?php
require_once __DIR__ . '/config/database.php';

$db = new Database();
$conn = $db->getConnection();

// Check if roles exist
$query = "SELECT COUNT(*) as count FROM roles";
$stmt = $conn->prepare($query);
$stmt->execute();
$result = $stmt->fetch();

echo "Total roles in database: " . $result['count'] . "\n";

// Get all roles
$query = "SELECT id, role_name FROM roles ORDER BY id";
$stmt = $conn->prepare($query);
$stmt->execute();
$roles = $stmt->fetchAll();

echo "\nRoles:\n";
foreach ($roles as $role) {
    echo "ID: " . $role['id'] . ", Name: " . $role['role_name'] . "\n";
}

if (count($roles) == 0) {
    echo "\nNo roles found. Inserting default roles...\n";
    
    $insertQuery = "INSERT INTO roles (role_name, description, permissions) VALUES 
        ('Administrator', 'Full system access', '[\"all\"]'),
        ('Manager', 'Monitor and manage operations', '[\"view_dashboard\", \"view_reports\", \"manage_inventory\", \"approve_discounts\"]'),
        ('Cashier', 'Process transactions', '[\"access_pos\", \"view_transactions\", \"process_sales\"]')";
    
    $insertStmt = $conn->prepare($insertQuery);
    $insertStmt->execute();
    
    echo "Roles inserted successfully!\n";
    
    // Show inserted roles
    $checkQuery = "SELECT id, role_name FROM roles";
    $checkStmt = $conn->prepare($checkQuery);
    $checkStmt->execute();
    $insertedRoles = $checkStmt->fetchAll();
    
    echo "\nInserted Roles:\n";
    foreach ($insertedRoles as $role) {
        echo "ID: " . $role['id'] . ", Name: " . $role['role_name'] . "\n";
    }
} else {
    echo "\nRoles exist:\n";
    foreach ($roles as $role) {
        echo "ID: " . $role['id'] . ", Name: " . $role['role_name'] . "\n";
    }
}

echo "\nTest: Fetching roles via API response format:\n";
$apiQuery = "SELECT id, role_name, description FROM roles ORDER BY role_name";
$apiStmt = $conn->prepare($apiQuery);
$apiStmt->execute();
$apiRoles = $apiStmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode([
    'success' => true,
    'message' => 'Success',
    'data' => $apiRoles
], JSON_PRETTY_PRINT);

?>

