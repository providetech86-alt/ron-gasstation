<?php
// Start session with proper configuration for development
// In development (HTTP): Use Lax instead of None
// In production (HTTPS): Change to 'None' with secure flag
ini_set('session.cookie_samesite', 'Lax');
ini_set('session.cookie_secure', '0'); // 0 for HTTP (development), 1 for HTTPS (production)
ini_set('session.cookie_httponly', '1');
ini_set('session.cookie_domain', '');
ini_set('session.cache_limiter', 'nocache');
ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');

session_start();

// Include CORS configuration
require_once __DIR__ . '/config/cors.php';

// Get request URI and method
$requestUri = $_SERVER['REQUEST_URI'];
$requestMethod = $_SERVER['REQUEST_METHOD'];

// Remove query string and get path
$path = parse_url($requestUri, PHP_URL_PATH);

// Remove the base path (adjust based on your setup)
$basePath = '/ron-gasstation/backend';
if (strpos($path, $basePath) === 0) {
    $path = substr($path, strlen($basePath));
}

// If path is empty or just /, set to empty
if ($path === '' || $path === '/') {
    $path = '';
}

// Remove trailing slash
$path = rtrim($path, '/');

// Simple routing
try {
    // Authentication routes
    if ($path === '/auth/login' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/AuthController.php';
        $controller = new AuthController();
        $controller->login();
    } 
    elseif ($path === '/auth/logout' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/AuthController.php';
        $controller = new AuthController();
        $controller->logout();
    }
    elseif ($path === '/auth/user' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/AuthController.php';
        $controller = new AuthController();
        $controller->getCurrentUser();
    }
    // Dashboard routes
    elseif ($path === '/dashboard/stats' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/DashboardController.php';
        $controller = new DashboardController();
        $controller->getStats();
    }
    elseif ($path === '/dashboard/charts' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/DashboardController.php';
        $controller = new DashboardController();
        $controller->getChartData();
    }
    elseif ($path === '/dashboard/activities' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/DashboardController.php';
        $controller = new DashboardController();
        $controller->getRecentActivities();
    }
    // POS routes
    elseif ($path === '/pos/fuel-types' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/POSController.php';
        $controller = new POSController();
        $controller->getFuelTypes();
    }
    elseif ($path === '/pos/products' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/POSController.php';
        $controller = new POSController();
        $controller->getProducts();
    }
    elseif ($path === '/pos/categories' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/POSController.php';
        $controller = new POSController();
        $controller->getCategories();
    }
    elseif ($path === '/pos/transaction' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/POSController.php';
        $controller = new POSController();
        $controller->createTransaction();
    }
    elseif (preg_match('#^/pos/receipt/(.+)$#', $path, $matches) && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/POSController.php';
        $controller = new POSController();
        $controller->getReceipt($matches[1]);
    }
    // Inventory routes - Fuel
    elseif ($path === '/inventory/fuel' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/InventoryController.php';
        $controller = new InventoryController();
        $controller->getFuelInventory();
    }
    elseif (preg_match('#^/inventory/fuel/(\d+)$#', $path, $matches) && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/InventoryController.php';
        $controller = new InventoryController();
        $controller->updateFuelInventory($matches[1]);
    }
    elseif ($path === '/inventory/fuel/adjust' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/InventoryController.php';
        $controller = new InventoryController();
        $controller->adjustFuelStock();
    }
    elseif ($path === '/inventory/fuel/movements' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/InventoryController.php';
        $controller = new InventoryController();
        $controller->getFuelMovements();
    }
    // Inventory routes - Products
    elseif ($path === '/inventory/products' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/InventoryController.php';
        $controller = new InventoryController();
        $controller->getProductInventory();
    }
    elseif ($path === '/inventory/products' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/InventoryController.php';
        $controller = new InventoryController();
        $controller->addProduct();
    }
    elseif (preg_match('#^/inventory/products/(\d+)$#', $path, $matches) && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/InventoryController.php';
        $controller = new InventoryController();
        $controller->updateProduct($matches[1]);
    }
    elseif ($path === '/inventory/products/stock-in' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/InventoryController.php';
        $controller = new InventoryController();
        $controller->stockIn();
    }
    elseif ($path === '/inventory/products/movements' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/InventoryController.php';
        $controller = new InventoryController();
        $controller->getProductMovements();
    }
    // Inventory routes - Low stock
    elseif ($path === '/inventory/low-stock' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/InventoryController.php';
        $controller = new InventoryController();
        $controller->getLowStockItems();
    }
    // Supplier routes
    elseif ($path === '/suppliers' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/SupplierController.php';
        $controller = new SupplierController();
        $controller->getSuppliers();
    }
    elseif ($path === '/suppliers' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/SupplierController.php';
        $controller = new SupplierController();
        $controller->createSupplier();
    }
    elseif (preg_match('#^/suppliers/(\d+)$#', $path, $matches) && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/SupplierController.php';
        $controller = new SupplierController();
        $controller->getSupplier($matches[1]);
    }
    elseif (preg_match('#^/suppliers/(\d+)$#', $path, $matches) && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/SupplierController.php';
        $controller = new SupplierController();
        $controller->updateSupplier($matches[1]);
    }
    elseif (preg_match('#^/suppliers/(\d+)$#', $path, $matches) && $requestMethod === 'DELETE') {
        require_once __DIR__ . '/controllers/SupplierController.php';
        $controller = new SupplierController();
        $controller->deleteSupplier($matches[1]);
    }
    // Fuel delivery routes
    elseif ($path === '/fuel-deliveries' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/FuelDeliveryController.php';
        $controller = new FuelDeliveryController();
        $controller->getDeliveries();
    }
    elseif ($path === '/fuel-deliveries' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/FuelDeliveryController.php';
        $controller = new FuelDeliveryController();
        $controller->createDelivery();
    }
    elseif (preg_match('#^/fuel-deliveries/(\d+)$#', $path, $matches) && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/FuelDeliveryController.php';
        $controller = new FuelDeliveryController();
        $controller->getDelivery($matches[1]);
    }
    elseif (preg_match('#^/fuel-deliveries/(\d+)$#', $path, $matches) && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/FuelDeliveryController.php';
        $controller = new FuelDeliveryController();
        $controller->updateDelivery($matches[1]);
    }
    // Customer routes
    elseif ($path === '/customers' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/CustomerController.php';
        $controller = new CustomerController();
        $controller->getCustomers();
    }
    elseif ($path === '/customers' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/CustomerController.php';
        $controller = new CustomerController();
        $controller->createCustomer();
    }
    elseif (preg_match('#^/customers/(\d+)$#', $path, $matches) && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/CustomerController.php';
        $controller = new CustomerController();
        $controller->getCustomer($matches[1]);
    }
    elseif (preg_match('#^/customers/(\d+)$#', $path, $matches) && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/CustomerController.php';
        $controller = new CustomerController();
        $controller->updateCustomer($matches[1]);
    }
    elseif (preg_match('#^/customers/(\d+)/deactivate$#', $path, $matches) && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/CustomerController.php';
        $controller = new CustomerController();
        $controller->deactivateCustomer($matches[1]);
    }
    elseif (preg_match('#^/customers/(\d+)/loyalty-cards$#', $path, $matches) && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/CustomerController.php';
        $controller = new CustomerController();
        $controller->getCustomerLoyaltyCards($matches[1]);
    }
    elseif (preg_match('#^/customers/(\d+)/transactions$#', $path, $matches) && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/CustomerController.php';
        $controller = new CustomerController();
        $controller->getCustomerTransactionHistory($matches[1]);
    }
    elseif ($path === '/customers/stats' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/CustomerController.php';
        $controller = new CustomerController();
        $controller->getCustomerStats();
    }
    // Loyalty routes
    elseif ($path === '/loyalty/tiers' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/LoyaltyController.php';
        $controller = new LoyaltyController();
        $controller->getLoyaltyTiers();
    }
    elseif ($path === '/loyalty/cards' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/LoyaltyController.php';
        $controller = new LoyaltyController();
        $controller->getLoyaltyCards();
    }
    elseif ($path === '/loyalty/cards' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/LoyaltyController.php';
        $controller = new LoyaltyController();
        $controller->issueCard();
    }
    elseif ($path === '/loyalty/points/add' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/LoyaltyController.php';
        $controller = new LoyaltyController();
        $controller->addPoints();
    }
    elseif ($path === '/loyalty/points/redeem' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/LoyaltyController.php';
        $controller = new LoyaltyController();
        $controller->redeemPoints();
    }
    elseif (preg_match('#^/loyalty/cards/(\d+)$#', $path, $matches) && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/LoyaltyController.php';
        $controller = new LoyaltyController();
        $controller->getCardDetails($matches[1]);
    }
    elseif (preg_match('#^/loyalty/cards/(\d+)/history$#', $path, $matches) && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/LoyaltyController.php';
        $controller = new LoyaltyController();
        $controller->getPointsHistory($matches[1]);
    }
    elseif ($path === '/loyalty/stats' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/LoyaltyController.php';
        $controller = new LoyaltyController();
        $controller->getLoyaltyStats();
    }
    
    // Voucher routes
    elseif ($path === '/vouchers' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/VoucherController.php';
        $controller = new VoucherController();
        $controller->getVouchers();
    }
    elseif ($path === '/vouchers' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/VoucherController.php';
        $controller = new VoucherController();
        $controller->createVoucher();
    }
    elseif (preg_match('/^\/vouchers\/(\d+)$/', $path, $matches) && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/VoucherController.php';
        $controller = new VoucherController();
        $controller->getVoucher($matches[1]);
    }
    elseif (preg_match('/^\/vouchers\/(\d+)$/', $path, $matches) && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/VoucherController.php';
        $controller = new VoucherController();
        $controller->updateVoucher($matches[1]);
    }
    elseif (preg_match('/^\/vouchers\/(\d+)$/', $path, $matches) && $requestMethod === 'DELETE') {
        require_once __DIR__ . '/controllers/VoucherController.php';
        $controller = new VoucherController();
        $controller->deleteVoucher($matches[1]);
    }
    elseif ($path === '/vouchers/available' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/VoucherController.php';
        $controller = new VoucherController();
        $controller->getPointsBasedVouchers();
    }
    elseif ($path === '/vouchers/redeem' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/VoucherController.php';
        $controller = new VoucherController();
        $controller->redeemVoucher();
    }
    elseif ($path === '/vouchers/redemptions' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/VoucherController.php';
        $controller = new VoucherController();
        $controller->getRedemptionHistory();
    }
    
    // User Management routes (Phase 5 Option C)
    elseif ($path === '/users' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/UserManagementController.php';
        $controller = new UserManagementController();
        $controller->getUsers();
    }
    elseif (preg_match('#^/users/(\d+)$#', $path, $matches) && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/UserManagementController.php';
        $controller = new UserManagementController();
        $controller->getUser($matches[1]);
    }
    elseif ($path === '/users' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/UserManagementController.php';
        $controller = new UserManagementController();
        $controller->createUser();
    }
    elseif (preg_match('#^/users/(\d+)$#', $path, $matches) && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/UserManagementController.php';
        $controller = new UserManagementController();
        $controller->updateUser($matches[1]);
    }
    elseif (preg_match('#^/users/(\d+)/reset-password$#', $path, $matches) && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/UserManagementController.php';
        $controller = new UserManagementController();
        $controller->resetPassword($matches[1]);
    }
    elseif (preg_match('#^/users/(\d+)/deactivate$#', $path, $matches) && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/UserManagementController.php';
        $controller = new UserManagementController();
        $controller->deactivateUser($matches[1]);
    }
    elseif ($path === '/users/roles' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/UserManagementController.php';
        $controller = new UserManagementController();
        $controller->getRoles();
    }
    elseif ($path === '/users/stats' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/UserManagementController.php';
        $controller = new UserManagementController();
        $controller->getUserStats();
    }
    // System Settings routes (Phase 5 Option C)
    elseif ($path === '/settings/general' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/SystemSettingsController.php';
        $controller = new SystemSettingsController();
        $controller->getGeneralSettings();
    }
    elseif ($path === '/settings/general' && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/SystemSettingsController.php';
        $controller = new SystemSettingsController();
        $controller->updateGeneralSettings();
    }
    elseif ($path === '/settings/business' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/SystemSettingsController.php';
        $controller = new SystemSettingsController();
        $controller->getBusinessSettings();
    }
    elseif ($path === '/settings/business' && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/SystemSettingsController.php';
        $controller = new SystemSettingsController();
        $controller->updateBusinessSettings();
    }
    elseif ($path === '/settings/receipt' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/SystemSettingsController.php';
        $controller = new SystemSettingsController();
        $controller->getReceiptSettings();
    }
    elseif ($path === '/settings/receipt' && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/SystemSettingsController.php';
        $controller = new SystemSettingsController();
        $controller->updateReceiptSettings();
    }
    elseif ($path === '/settings/loyalty' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/SystemSettingsController.php';
        $controller = new SystemSettingsController();
        $controller->getLoyaltySettings();
    }
    elseif ($path === '/settings/loyalty' && $requestMethod === 'PUT') {
        require_once __DIR__ . '/controllers/SystemSettingsController.php';
        $controller = new SystemSettingsController();
        $controller->updateLoyaltySettings();
    }
    elseif ($path === '/settings/audit-logs' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/SystemSettingsController.php';
        $controller = new SystemSettingsController();
        $controller->getAuditLogs();
    }
    elseif ($path === '/settings/database-backup' && $requestMethod === 'POST') {
        require_once __DIR__ . '/controllers/SystemSettingsController.php';
        $controller = new SystemSettingsController();
        $controller->backupDatabase();
    }
    
    // Reports routes
    elseif ($path === '/reports/sales/transactions' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getAllSalesTransactions();
    }
    elseif ($path === '/reports/sales/daily' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getDailySalesReport();
    }
    elseif ($path === '/reports/sales/summary' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getSalesSummary();
    }
    elseif ($path === '/reports/sales/payment-method' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getSalesByPaymentMethod();
    }
    elseif ($path === '/reports/fuel/analysis' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getFuelSalesAnalysis();
    }
    elseif ($path === '/reports/products/top' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getTopProducts();
    }
    elseif ($path === '/reports/products/categories' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getProductCategoryAnalysis();
    }
    elseif ($path === '/reports/cashiers/performance' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getCashierPerformance();
    }
    elseif ($path === '/reports/loyalty/metrics' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getLoyaltyMetrics();
    }
    elseif ($path === '/reports/loyalty/tier-distribution' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getLoyaltyTierDistribution();
    }
    elseif ($path === '/reports/vouchers/analysis' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getVoucherAnalysis();
    }
    elseif ($path === '/reports/inventory/fuel' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getFuelInventoryStatus();
    }
    elseif ($path === '/reports/inventory/products' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getProductInventoryStatus();
    }
    elseif ($path === '/reports/profitability/summary' && $requestMethod === 'GET') {
        require_once __DIR__ . '/controllers/ReportsController.php';
        $controller = new ReportsController();
        $controller->getProfitAndLossSummary();
    }
    else {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'Route not found: ' . $path
        ]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Server error: ' . $e->getMessage()
    ]);
}
?>
