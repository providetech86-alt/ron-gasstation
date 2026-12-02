<?php
// Script to update user passwords

require_once __DIR__ . '/config/database.php';

$db = new Database();
$conn = $db->getConnection();

$password = 'password123';
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

try {
    $query = "UPDATE users SET password = :password WHERE username IN ('admin', 'manager', 'cashier1', 'cashier2')";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':password', $hashedPassword);
    $stmt->execute();
    
    echo "Passwords updated successfully!\n";
    echo "All users now have password: password123\n";
    echo "Hash: " . $hashedPassword . "\n";
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
