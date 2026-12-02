<?php
/**
 * Verify Cashier Account Creation
 */

require_once __DIR__ . '/config/database.php';

$db = new Database();
$conn = $db->getConnection();

try {
    // Get all cashier users
    $query = "SELECT 
        u.id, u.username, u.full_name, u.email, u.contact_number, u.status, r.role_name
    FROM users u
    INNER JOIN roles r ON u.role_id = r.id
    WHERE r.role_name = 'Cashier'
    ORDER BY u.id DESC";
    
    $stmt = $conn->prepare($query);
    $stmt->execute();
    $cashiers = $stmt->fetchAll();
    
    echo json_encode([
        'success' => true,
        'total_cashiers' => count($cashiers),
        'cashiers' => $cashiers,
        'timestamp' => date('Y-m-d H:i:s')
    ], JSON_PRETTY_PRINT);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>
