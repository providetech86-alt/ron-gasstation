<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';

class AuthController {
    private $conn;
    private $db;

    public function __construct() {
        $this->db = new Database();
        $this->conn = $this->db->getConnection();
    }

    public function login() {
        $data = json_decode(file_get_contents("php://input"), true);

        if (empty($data['username']) || empty($data['password'])) {
            Response::error("Username and password are required");
        }

        try {
            $query = "SELECT u.*, r.role_name, r.permissions, b.branch_name 
                     FROM users u 
                     INNER JOIN roles r ON u.role_id = r.id 
                     LEFT JOIN branches b ON u.branch_id = b.id 
                     WHERE u.username = :username AND u.status = 'active'";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':username', $data['username']);
            $stmt->execute();

            $user = $stmt->fetch();

            if (!$user || !password_verify($data['password'], $user['password'])) {
                Response::error("Invalid username or password", 401);
            }

            // Session already started in index.php, just store data
            // Store user data in session
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['full_name'] = $user['full_name'];
            $_SESSION['role_id'] = $user['role_id'];
            $_SESSION['role_name'] = $user['role_name'];
            $_SESSION['branch_id'] = $user['branch_id'];
            $_SESSION['permissions'] = json_decode($user['permissions'], true);

            // Update last login
            $updateQuery = "UPDATE users SET last_login = NOW() WHERE id = :id";
            $updateStmt = $this->conn->prepare($updateQuery);
            $updateStmt->bindParam(':id', $user['id']);
            $updateStmt->execute();

            // Log audit
            $this->logAudit($user['id'], 'login', 'users', $user['id']);

            Response::success([
                'user' => [
                    'id' => $user['id'],
                    'username' => $user['username'],
                    'full_name' => $user['full_name'],
                    'email' => $user['email'],
                    'role_id' => $user['role_id'],
                    'role_name' => $user['role_name'],
                    'branch_id' => $user['branch_id'],
                    'branch_name' => $user['branch_name'],
                    'permissions' => json_decode($user['permissions'], true)
                ]
            ], "Login successful");

        } catch (PDOException $e) {
            Response::serverError("Login failed: " . $e->getMessage());
        }
    }

    public function logout() {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        $userId = $_SESSION['user_id'] ?? null;

        // Log audit before destroying session
        if ($userId) {
            $this->logAudit($userId, 'logout', 'users', $userId);
        }

        session_destroy();
        Response::success(null, "Logged out successfully");
    }

    public function getCurrentUser() {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        if (!isset($_SESSION['user_id'])) {
            Response::unauthorized("Not logged in");
        }

        try {
            $query = "SELECT u.*, r.role_name, r.permissions, b.branch_name 
                     FROM users u 
                     INNER JOIN roles r ON u.role_id = r.id 
                     LEFT JOIN branches b ON u.branch_id = b.id 
                     WHERE u.id = :id AND u.status = 'active'";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $_SESSION['user_id']);
            $stmt->execute();

            $user = $stmt->fetch();

            if (!$user) {
                Response::notFound("User not found");
            }

            Response::success([
                'user' => [
                    'id' => $user['id'],
                    'username' => $user['username'],
                    'full_name' => $user['full_name'],
                    'email' => $user['email'],
                    'role_id' => $user['role_id'],
                    'role_name' => $user['role_name'],
                    'branch_id' => $user['branch_id'],
                    'branch_name' => $user['branch_name'],
                    'permissions' => json_decode($user['permissions'], true)
                ]
            ]);

        } catch (PDOException $e) {
            Response::serverError("Failed to get user data: " . $e->getMessage());
        }
    }

    private function logAudit($userId, $action, $table, $recordId) {
        try {
            $query = "INSERT INTO audit_logs (user_id, action_type, table_name, record_id, ip_address, user_agent) 
                     VALUES (:user_id, :action_type, :table_name, :record_id, :ip_address, :user_agent)";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':user_id', $userId);
            $stmt->bindParam(':action_type', $action);
            $stmt->bindParam(':table_name', $table);
            $stmt->bindParam(':record_id', $recordId);
            
            $ipAddress = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
            $userAgent = $_SERVER['HTTP_USER_AGENT'] ?? 'unknown';
            
            $stmt->bindParam(':ip_address', $ipAddress);
            $stmt->bindParam(':user_agent', $userAgent);
            $stmt->execute();
        } catch (PDOException $e) {
            // Silent fail for audit logs
            error_log("Audit log failed: " . $e->getMessage());
        }
    }
}
?>
