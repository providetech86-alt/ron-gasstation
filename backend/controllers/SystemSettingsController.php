<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class SystemSettingsController {
    private $conn;
    private $auth;

    public function __construct() {
        $this->conn = Database::connect();
        $this->auth = new Auth();
    }

    // ==========================================
    // GENERAL SETTINGS
    // ==========================================

    public function getGeneralSettings() {
        // Only admin can view settings
        if (!$this->auth->check() || !$this->auth->isAdmin()) {
            Response::unauthorized('Only administrators can view system settings');
            return;
        }

        try {
            // Get system configuration from system_settings table
            $query = "SELECT * FROM system_settings WHERE setting_key IN ('app_name', 'timezone', 'currency', 'maintenance_mode', 'auto_logout_minutes')";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $result = $stmt->get_result();

            $settings = [];
            while ($row = $result->fetch_assoc()) {
                $settings[$row['setting_key']] = $row['setting_value'];
            }

            // Set defaults for missing settings
            $defaults = [
                'app_name' => 'Ron Gas Station',
                'timezone' => 'Asia/Manila',
                'currency' => 'PHP',
                'maintenance_mode' => 'off',
                'auto_logout_minutes' => 30
            ];

            foreach ($defaults as $key => $value) {
                if (!isset($settings[$key])) {
                    $settings[$key] = $value;
                }
            }

            Response::success($settings, 'Settings retrieved');
        } catch (Exception $e) {
            Response::error('Failed to retrieve settings: ' . $e->getMessage());
        }
    }

    public function updateGeneralSettings() {
        // Only admin can update settings
        if (!$this->auth->check() || !$this->auth->isAdmin()) {
            Response::unauthorized('Only administrators can update system settings');
            return;
        }

        try {
            $data = json_decode(file_get_contents('php://input'), true);

            // Validate inputs
            if (!$data) {
                Response::error('No data provided');
                return;
            }

            // Allowed settings keys
            $allowedKeys = ['app_name', 'timezone', 'currency', 'maintenance_mode', 'auto_logout_minutes'];

            foreach ($data as $key => $value) {
                if (!in_array($key, $allowedKeys)) {
                    continue;
                }

                // Update or insert setting
                $query = "INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?) 
                         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = CURRENT_TIMESTAMP";
                $stmt = $this->conn->prepare($query);
                if (!$stmt) {
                    throw new Exception('Prepare failed: ' . $this->conn->error);
                }
                $stmt->bind_param('ss', $key, $value);
                $stmt->execute();
            }

            // Log the change
            $userId = $_SESSION['user_id'] ?? null;
            $logQuery = "INSERT INTO audit_logs (user_id, action, description, table_name) VALUES (?, ?, ?, ?)";
            $logStmt = $this->conn->prepare($logQuery);
            $action = 'UPDATE';
            $description = 'Updated general system settings';
            $tableName = 'system_settings';
            $logStmt->bind_param('isss', $userId, $action, $description, $tableName);
            $logStmt->execute();

            Response::success('Settings updated successfully');
        } catch (Exception $e) {
            Response::error('Failed to update settings: ' . $e->getMessage());
        }
    }

    // ==========================================
    // BUSINESS SETTINGS
    // ==========================================

    public function getBusinessSettings() {
        if (!$this->auth->check() || !$this->auth->isAdmin()) {
            Response::unauthorized('Only administrators can view business settings');
            return;
        }

        try {
            $query = "SELECT * FROM system_settings WHERE setting_key IN ('business_name', 'business_address', 'business_phone', 'business_email', 'business_registration', 'tax_identification_number')";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $result = $stmt->get_result();

            $settings = [];
            while ($row = $result->fetch_assoc()) {
                $settings[$row['setting_key']] = $row['setting_value'];
            }

            // Set defaults for missing settings
            $defaults = [
                'business_name' => '',
                'business_address' => '',
                'business_phone' => '',
                'business_email' => '',
                'business_registration' => '',
                'tax_identification_number' => ''
            ];

            foreach ($defaults as $key => $value) {
                if (!isset($settings[$key])) {
                    $settings[$key] = $value;
                }
            }

            Response::success($settings, 'Business settings retrieved');
        } catch (Exception $e) {
            Response::error('Failed to retrieve business settings: ' . $e->getMessage());
        }
    }

    public function updateBusinessSettings() {
        if (!$this->auth->check() || !$this->auth->isAdmin()) {
            Response::unauthorized('Only administrators can update business settings');
            return;
        }

        try {
            $data = json_decode(file_get_contents('php://input'), true);

            if (!$data) {
                Response::error('No data provided');
                return;
            }

            $allowedKeys = ['business_name', 'business_address', 'business_phone', 'business_email', 'business_registration', 'tax_identification_number'];

            foreach ($data as $key => $value) {
                if (!in_array($key, $allowedKeys)) {
                    continue;
                }

                $query = "INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?) 
                         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = CURRENT_TIMESTAMP";
                $stmt = $this->conn->prepare($query);
                if (!$stmt) {
                    throw new Exception('Prepare failed: ' . $this->conn->error);
                }
                $stmt->bind_param('ss', $key, $value);
                $stmt->execute();
            }

            // Log the change
            $userId = $_SESSION['user_id'] ?? null;
            $logQuery = "INSERT INTO audit_logs (user_id, action, description, table_name) VALUES (?, ?, ?, ?)";
            $logStmt = $this->conn->prepare($logQuery);
            $action = 'UPDATE';
            $description = 'Updated business settings';
            $tableName = 'system_settings';
            $logStmt->bind_param('isss', $userId, $action, $description, $tableName);
            $logStmt->execute();

            Response::success('Business settings updated successfully');
        } catch (Exception $e) {
            Response::error('Failed to update business settings: ' . $e->getMessage());
        }
    }

    // ==========================================
    // RECEIPT SETTINGS
    // ==========================================

    public function getReceiptSettings() {
        if (!$this->auth->check() || !$this->auth->isAdmin()) {
            Response::unauthorized('Only administrators can view receipt settings');
            return;
        }

        try {
            $query = "SELECT * FROM system_settings WHERE setting_key IN ('receipt_header', 'receipt_footer', 'receipt_print_width', 'show_loyalty_points', 'show_tax_breakdown')";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $result = $stmt->get_result();

            $settings = [];
            while ($row = $result->fetch_assoc()) {
                $settings[$row['setting_key']] = $row['setting_value'];
            }

            // Set defaults for missing settings
            $defaults = [
                'receipt_header' => 'Thank you for your purchase!',
                'receipt_footer' => 'Please come again!',
                'receipt_print_width' => 40,
                'show_loyalty_points' => 'yes',
                'show_tax_breakdown' => 'yes'
            ];

            foreach ($defaults as $key => $value) {
                if (!isset($settings[$key])) {
                    $settings[$key] = $value;
                }
            }

            Response::success($settings, 'Receipt settings retrieved');
        } catch (Exception $e) {
            Response::error('Failed to retrieve receipt settings: ' . $e->getMessage());
        }
    }

    public function updateReceiptSettings() {
        if (!$this->auth->check() || !$this->auth->isAdmin()) {
            Response::unauthorized('Only administrators can update receipt settings');
            return;
        }

        try {
            $data = json_decode(file_get_contents('php://input'), true);

            if (!$data) {
                Response::error('No data provided');
                return;
            }

            $allowedKeys = ['receipt_header', 'receipt_footer', 'receipt_print_width', 'show_loyalty_points', 'show_tax_breakdown'];

            foreach ($data as $key => $value) {
                if (!in_array($key, $allowedKeys)) {
                    continue;
                }

                $query = "INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?) 
                         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = CURRENT_TIMESTAMP";
                $stmt = $this->conn->prepare($query);
                if (!$stmt) {
                    throw new Exception('Prepare failed: ' . $this->conn->error);
                }
                $stmt->bind_param('ss', $key, $value);
                $stmt->execute();
            }

            // Log the change
            $userId = $_SESSION['user_id'] ?? null;
            $logQuery = "INSERT INTO audit_logs (user_id, action, description, table_name) VALUES (?, ?, ?, ?)";
            $logStmt = $this->conn->prepare($logQuery);
            $action = 'UPDATE';
            $description = 'Updated receipt settings';
            $tableName = 'system_settings';
            $logStmt->bind_param('isss', $userId, $action, $description, $tableName);
            $logStmt->execute();

            Response::success('Receipt settings updated successfully');
        } catch (Exception $e) {
            Response::error('Failed to update receipt settings: ' . $e->getMessage());
        }
    }

    // ==========================================
    // LOYALTY SETTINGS
    // ==========================================

    public function getLoyaltySettings() {
        if (!$this->auth->check() || !$this->auth->isAdmin()) {
            Response::unauthorized('Only administrators can view loyalty settings');
            return;
        }

        try {
            $query = "SELECT * FROM system_settings WHERE setting_key IN ('loyalty_points_per_peso', 'loyalty_enabled', 'min_purchase_for_points', 'points_expiry_days')";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $result = $stmt->get_result();

            $settings = [];
            while ($row = $result->fetch_assoc()) {
                $settings[$row['setting_key']] = $row['setting_value'];
            }

            // Set defaults
            $defaults = [
                'loyalty_points_per_peso' => 1,
                'loyalty_enabled' => 'yes',
                'min_purchase_for_points' => 100,
                'points_expiry_days' => 365
            ];

            foreach ($defaults as $key => $value) {
                if (!isset($settings[$key])) {
                    $settings[$key] = $value;
                }
            }

            Response::success($settings, 'Loyalty settings retrieved');
        } catch (Exception $e) {
            Response::error('Failed to retrieve loyalty settings: ' . $e->getMessage());
        }
    }

    public function updateLoyaltySettings() {
        if (!$this->auth->check() || !$this->auth->isAdmin()) {
            Response::unauthorized('Only administrators can update loyalty settings');
            return;
        }

        try {
            $data = json_decode(file_get_contents('php://input'), true);

            if (!$data) {
                Response::error('No data provided');
                return;
            }

            $allowedKeys = ['loyalty_points_per_peso', 'loyalty_enabled', 'min_purchase_for_points', 'points_expiry_days'];

            foreach ($data as $key => $value) {
                if (!in_array($key, $allowedKeys)) {
                    continue;
                }

                $query = "INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?) 
                         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = CURRENT_TIMESTAMP";
                $stmt = $this->conn->prepare($query);
                if (!$stmt) {
                    throw new Exception('Prepare failed: ' . $this->conn->error);
                }
                $stmt->bind_param('ss', $key, $value);
                $stmt->execute();
            }

            // Log the change
            $userId = $_SESSION['user_id'] ?? null;
            $logQuery = "INSERT INTO audit_logs (user_id, action, description, table_name) VALUES (?, ?, ?, ?)";
            $logStmt = $this->conn->prepare($logQuery);
            $action = 'UPDATE';
            $description = 'Updated loyalty settings';
            $tableName = 'system_settings';
            $logStmt->bind_param('isss', $userId, $action, $description, $tableName);
            $logStmt->execute();

            Response::success('Loyalty settings updated successfully');
        } catch (Exception $e) {
            Response::error('Failed to update loyalty settings: ' . $e->getMessage());
        }
    }

    // ==========================================
    // AUDIT LOGS
    // ==========================================

    public function getAuditLogs() {
        if (!$this->auth->check() || !$this->auth->isAdmin()) {
            Response::unauthorized('Only administrators can view audit logs');
            return;
        }

        try {
            // Get pagination parameters
            $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
            $perPage = isset($_GET['per_page']) ? (int)$_GET['per_page'] : 50;
            $offset = ($page - 1) * $perPage;

            // Get total count
            $countQuery = "SELECT COUNT(*) as total FROM audit_logs";
            $countStmt = $this->conn->prepare($countQuery);
            $countStmt->execute();
            $countResult = $countStmt->get_result();
            $total = $countResult->fetch_assoc()['total'];

            // Get logs with user info
            $query = "SELECT 
                        al.id,
                        al.user_id,
                        u.email as user_email,
                        u.first_name,
                        u.last_name,
                        al.action,
                        al.description,
                        al.table_name,
                        al.record_id,
                        al.old_values,
                        al.new_values,
                        al.created_at
                     FROM audit_logs al
                     LEFT JOIN users u ON al.user_id = u.id
                     ORDER BY al.created_at DESC
                     LIMIT ? OFFSET ?";

            $stmt = $this->conn->prepare($query);
            if (!$stmt) {
                throw new Exception('Prepare failed: ' . $this->conn->error);
            }
            $stmt->bind_param('ii', $perPage, $offset);
            $stmt->execute();
            $result = $stmt->get_result();

            $logs = [];
            while ($row = $result->fetch_assoc()) {
                $logs[] = $row;
            }

            Response::success([
                'logs' => $logs,
                'pagination' => [
                    'page' => $page,
                    'per_page' => $perPage,
                    'total' => $total,
                    'pages' => ceil($total / $perPage)
                ]
            ], 'Audit logs retrieved');
        } catch (Exception $e) {
            Response::error('Failed to retrieve audit logs: ' . $e->getMessage());
        }
    }

    // ==========================================
    // DATABASE BACKUP
    // ==========================================

    public function backupDatabase() {
        if (!$this->auth->check() || !$this->auth->isAdmin()) {
            Response::unauthorized('Only administrators can create database backups');
            return;
        }

        try {
            $database = 'gasoline_station_db';
            $backupDir = __DIR__ . '/../database/backups';

            // Create backup directory if it doesn't exist
            if (!is_dir($backupDir)) {
                mkdir($backupDir, 0755, true);
            }

            // Generate backup filename with timestamp
            $backupFile = $backupDir . '/backup_' . date('Y-m-d_H-i-s') . '.sql';

            // Use mysqldump command
            $host = DB_HOST;
            $user = DB_USER;
            $password = DB_PASS;

            // Build mysqldump command
            $command = sprintf(
                'mysqldump --user=%s --password=%s %s > %s',
                escapeshellarg($user),
                escapeshellarg($password),
                escapeshellarg($database),
                escapeshellarg($backupFile)
            );

            // Execute backup
            exec($command, $output, $returnCode);

            if ($returnCode !== 0) {
                throw new Exception('Backup command failed');
            }

            if (!file_exists($backupFile)) {
                throw new Exception('Backup file was not created');
            }

            $fileSize = filesize($backupFile);

            // Log the backup
            $userId = $_SESSION['user_id'] ?? null;
            $logQuery = "INSERT INTO audit_logs (user_id, action, description, table_name) VALUES (?, ?, ?, ?)";
            $logStmt = $this->conn->prepare($logQuery);
            $action = 'BACKUP';
            $description = 'Created database backup: ' . basename($backupFile) . ' (' . $this->formatBytes($fileSize) . ')';
            $tableName = 'database';
            $logStmt->bind_param('isss', $userId, $action, $description, $tableName);
            $logStmt->execute();

            Response::success([
                'filename' => basename($backupFile),
                'size' => $fileSize,
                'formatted_size' => $this->formatBytes($fileSize),
                'created_at' => date('Y-m-d H:i:s')
            ], 'Database backup created successfully');
        } catch (Exception $e) {
            Response::error('Failed to create database backup: ' . $e->getMessage());
        }
    }

    // ==========================================
    // HELPER FUNCTIONS
    // ==========================================

    private function formatBytes($bytes, $precision = 2) {
        $units = ['B', 'KB', 'MB', 'GB'];
        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }
        return round($bytes, $precision) . ' ' . $units[$i];
    }
}
?>
