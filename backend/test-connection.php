<?php
// Test database connection

echo "===== DATABASE CONNECTION TEST =====\n\n";

// Test 1: Check if we can connect
echo "1. Testing database connection...\n";
try {
    $conn = new PDO(
        "mysql:host=localhost;dbname=gasoline_station_db",
        "root",
        ""
    );
    echo "✓ Connected to database successfully!\n\n";
} catch (PDOException $e) {
    echo "✗ Connection failed: " . $e->getMessage() . "\n\n";
    die;
}

// Test 2: Check if users table has data
echo "2. Checking users table...\n";
$stmt = $conn->prepare("SELECT * FROM users LIMIT 1");
$stmt->execute();
$user = $stmt->fetch();
if ($user) {
    echo "✓ Users table has data\n";
    echo "  - User ID: " . $user['id'] . "\n";
    echo "  - Username: " . $user['username'] . "\n";
} else {
    echo "✗ Users table is empty\n";
}

// Test 3: Check products
echo "\n3. Checking products table...\n";
$stmt = $conn->prepare("SELECT COUNT(*) as count FROM products");
$stmt->execute();
$result = $stmt->fetch();
echo "✓ Products count: " . $result['count'] . "\n";

// Test 4: Check product_inventory
echo "\n4. Checking product_inventory table...\n";
$stmt = $conn->prepare("SELECT COUNT(*) as count FROM product_inventory");
$stmt->execute();
$result = $stmt->fetch();
echo "✓ Product inventory records: " . $result['count'] . "\n";

// Test 5: Check fuel_inventory
echo "\n5. Checking fuel_inventory table...\n";
$stmt = $conn->prepare("SELECT COUNT(*) as count FROM fuel_inventory");
$stmt->execute();
$result = $stmt->fetch();
echo "✓ Fuel inventory records: " . $result['count'] . "\n";

// Test 6: Get all products with inventory
echo "\n6. Getting products with inventory...\n";
$stmt = $conn->prepare("
    SELECT 
        p.id,
        p.product_name,
        pi.available_quantity,
        p.purchase_price,
        p.selling_price
    FROM products p
    LEFT JOIN product_inventory pi ON p.id = pi.product_id
    LIMIT 5
");
$stmt->execute();
$products = $stmt->fetchAll();
if (count($products) > 0) {
    echo "✓ Found " . count($products) . " products:\n";
    foreach ($products as $p) {
        echo "  - " . $p['product_name'] . " (Stock: " . ($p['available_quantity'] ?? 'N/A') . ")\n";
    }
} else {
    echo "✗ No products found\n";
}

echo "\n===== TEST COMPLETE =====\n";
?>
