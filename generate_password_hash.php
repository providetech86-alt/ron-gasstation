<?php
/**
 * Generate a bcrypt password hash for "password123"
 * Run this in your browser: http://localhost/ron-gasstation/generate_password_hash.php
 */

$password = 'password123';
$hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 10]);

echo "Password: " . htmlspecialchars($password) . "<br>";
echo "Hash: " . htmlspecialchars($hash) . "<br><br>";

// Verify it works
$test = password_verify($password, $hash);
echo "Hash Verification: " . ($test ? "SUCCESS ✓" : "FAILED ✗") . "<br>";

// Also test with the existing hash from seed
$existingHash = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';
$testExisting = password_verify($password, $existingHash);
echo "Existing Hash Verification: " . ($testExisting ? "SUCCESS ✓" : "FAILED ✗") . "<br>";

// Display SQL insert with new hash
echo "<br><strong>Use this hash in your SQL:</strong><br>";
echo "<pre>" . htmlspecialchars($hash) . "</pre>";

// Ready-to-use INSERT statements
?>

<div style="margin-top: 30px; padding: 20px; background: #f5f5f5; border-radius: 5px;">
    <h3>Copy these INSERT statements:</h3>
    <pre>-- Insert additional admin user
INSERT INTO users (role_id, branch_id, username, password, full_name, email, contact_number, status) VALUES
(1, NULL, 'admin2', '<?php echo $hash; ?>', 'Admin User Two', 'admin2@gasstation.com', '0912-555-5555', 'active');

-- Insert additional cashier users
INSERT INTO users (role_id, branch_id, username, password, full_name, email, contact_number, status) VALUES
(3, NULL, 'cashier3', '<?php echo $hash; ?>', 'Cashier Three', 'cashier3@gasstation.com', '0912-555-6666', 'active'),
(3, NULL, 'cashier4', '<?php echo $hash; ?>', 'Cashier Four', 'cashier4@gasstation.com', '0912-555-7777', 'active'),
(3, NULL, 'cashier5', '<?php echo $hash; ?>', 'Cashier Five', 'cashier5@gasstation.com', '0912-555-8888', 'active');</pre>
</div>
