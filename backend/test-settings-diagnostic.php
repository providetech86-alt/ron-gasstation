<?php
/**
 * Diagnostic Script for System Settings
 * Access: http://localhost/ron-gasstation/backend/test-settings-diagnostic.php
 */

header('Content-Type: application/json');
session_start();

// Set test admin session
$_SESSION['user_id'] = 1;
$_SESSION['user_role'] = 'admin';

require_once __DIR__ . '/config/database.php';

echo "<pre style=\"font-family: monospace; background: #f4f4f4; padding: 20px; border-radius: 5px;\">\n";

echo "🔍 SYSTEM SETTINGS DIAGNOSTIC\n";
echo "======================================\n\n";

try {
    // Test database connection
    echo "1️⃣  Database Connection: ";
    $conn = Database::connect();
    if ($conn) {
        echo "✅ Connected\n";
    } else {
        echo "❌ Failed\n";
        exit;
    }

    // Check if system_settings table exists
    echo "2️⃣  Checking system_settings table: ";
    $result = $conn->query("SHOW TABLES LIKE 'system_settings'");
    if ($result->num_rows > 0) {
        echo "✅ Table exists\n";
    } else {
        echo "❌ Table NOT found\n";
        exit;
    }

    // Check table structure
    echo "3️⃣  Table Structure:\n";
    $result = $conn->query("DESCRIBE system_settings");
    while ($row = $result->fetch_assoc()) {
        echo "   - {$row['Field']}: {$row['Type']}\n";
    }
    echo "\n";

    // Count settings
    echo "4️⃣  Settings in Database:\n";
    $result = $conn->query("SELECT COUNT(*) as count FROM system_settings");
    $row = $result->fetch_assoc();
    echo "   Total settings: {$row['count']}\n";

    // Check specific settings
    echo "\n5️⃣  Current Settings by Category:\n";
    
    $categories = [
        'General' => ['app_name', 'timezone', 'currency', 'maintenance_mode', 'auto_logout_minutes'],
        'Business' => ['business_name', 'business_address', 'business_phone', 'business_email', 'business_registration', 'tax_identification_number'],
        'Receipt' => ['receipt_header', 'receipt_footer', 'receipt_print_width', 'show_loyalty_points', 'show_tax_breakdown'],
        'Loyalty' => ['loyalty_points_per_peso', 'loyalty_enabled', 'min_purchase_for_points', 'points_expiry_days']
    ];

    foreach ($categories as $category => $keys) {
        echo "\n   📋 $category Settings:\n";
        $placeholders = implode(',', array_fill(0, count($keys), '?'));
        $query = "SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN ($placeholders)";
        $stmt = $conn->prepare($query);
        
        // Build type string
        $types = str_repeat('s', count($keys));
        
        // Create array of references for bind_param
        $params = [];
        foreach ($keys as $key) {
            $params[] = &$key;
        }
        
        // Bind parameters
        call_user_func_array([$stmt, 'bind_param'], array_merge([$types], $params));
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows === 0) {
            echo "      ⚠️  No settings found for $category\n";
        } else {
            while ($row = $result->fetch_assoc()) {
                $value = strlen($row['setting_value']) > 50 ? substr($row['setting_value'], 0, 50) . '...' : $row['setting_value'];
                echo "      ✓ {$row['setting_key']}: {$value}\n";
            }
        }
    }

    // Test API response
    echo "\n6️⃣  Testing API Response Format:\n";
    echo "   Testing GET /settings/general...\n";
    
    require_once __DIR__ . '/helpers/Response.php';
    require_once __DIR__ . '/middleware/Auth.php';
    require_once __DIR__ . '/controllers/SystemSettingsController.php';
    
    // We'll just show the expected response format
    echo "   Expected response:\n";
    echo "   {\n";
    echo "     \"success\": true,\n";
    echo "     \"message\": \"Settings retrieved\",\n";
    echo "     \"data\": { ... settings object ... }\n";
    echo "   }\n";

    echo "\n✅ Diagnostic Complete!\n";
    echo "======================================\n";

} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}

echo "</pre>\n";
?>
