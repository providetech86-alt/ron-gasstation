<?php
/**
 * Test script to verify SystemSettings API endpoints
 * Access: http://localhost/ron-gasstation/backend/test-settings-api.php
 */

// Set headers for CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

// Start session
session_start();

// Set a test user session
$_SESSION['user_id'] = 1;
$_SESSION['user_role'] = 'admin';

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/Response.php';
require_once __DIR__ . '/middleware/Auth.php';
require_once __DIR__ . '/controllers/SystemSettingsController.php';

$controller = new SystemSettingsController();

// Test endpoint
$endpoint = $_GET['endpoint'] ?? 'general';

echo "Testing endpoint: $endpoint\n";
echo "=========================================\n\n";

switch ($endpoint) {
    case 'general':
        echo "GET /settings/general\n";
        $controller->getGeneralSettings();
        break;
    
    case 'business':
        echo "GET /settings/business\n";
        $controller->getBusinessSettings();
        break;
    
    case 'receipt':
        echo "GET /settings/receipt\n";
        $controller->getReceiptSettings();
        break;
    
    case 'loyalty':
        echo "GET /settings/loyalty\n";
        $controller->getLoyaltySettings();
        break;
    
    case 'audit-logs':
        echo "GET /settings/audit-logs\n";
        $controller->getAuditLogs();
        break;
    
    default:
        echo json_encode(['error' => 'Unknown endpoint']);
}
?>
