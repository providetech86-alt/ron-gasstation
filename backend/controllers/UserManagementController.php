<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class UserManagementController {
    private $conn;
    private $db;

    public function __construct() {
        $this->db = new Database();
        $this->conn = $this->db->getConnection();
    }

    // Get all users
    public function getUsers() {
        Auth::checkRole(['Administrator']);
        
        try {
            $search = $_GET['search'] ?? '';
            $status = $_GET['status'] ?? '';
            $roleId = $_GET['role_id'] ?? '';
            
            $query = "SELECT 
                        u.id,
                        u.username,
                        u.full_name,
                        u.email,
                        u.contact_number,
                        u.status,
                        u.last_login,
                        u.created_at,
                        r.role_name,
                        b.branch_name
                     FROM users u
                     INNER JOIN roles r ON u.role_id = r.id
                     LEFT JOIN branches b ON u.branch_id = b.id
                     WHERE u.id != :admin_id";
            
            if (!empty($search)) {
                $query .= " AND (u.username LIKE :search 
                                 OR u.full_name LIKE :search 
                                 OR u.email LIKE :search)";
            }
            
            if (!empty($status)) {
                $query .= " AND u.status = :status";
            }
            
            if (!empty($roleId)) {
                $query .= " AND u.role_id = :role_id";
            }
            
            $query .= " ORDER BY u.created_at DESC";
            
            $stmt = $this->conn->prepare($query);
            $currentUser = Auth::getCurrentUser();
            $stmt->bindParam(':admin_id', $currentUser['id']);
            
            if (!empty($search)) {
                $searchParam = "%{$search}%";
                $stmt->bindParam(':search', $searchParam);
            }
            
            if (!empty($status)) {
                $stmt->bindParam(':status', $status);
            }
            
            if (!empty($roleId)) {
                $stmt->bindParam(':role_id', $roleId);
            }
            
            $stmt->execute();
            
            $users = $stmt->fetchAll();
            
            Response::success($users);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch users: " . $e->getMessage());
        }
    }

    // Get single user
    public function getUser($id) {
        Auth::checkRole(['Administrator']);
        
        try {
            $query = "SELECT 
                        u.*,
                        r.role_name,
                        b.branch_name
                     FROM users u
                     INNER JOIN roles r ON u.role_id = r.id
                     LEFT JOIN branches b ON u.branch_id = b.id
                     WHERE u.id = :id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            $user = $stmt->fetch();
            
            if (!$user) {
                Response::notFound("User not found");
            }
            
            // Don't return password hash
            unset($user['password']);
            
            Response::success($user);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch user: " . $e->getMessage());
        }
    }

    // Create user
    public function createUser() {
        Auth::checkRole(['Administrator']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        // Validation
        $required = ['username', 'full_name', 'password', 'email', 'role_id'];
        foreach ($required as $field) {
            if (!isset($data[$field]) || empty($data[$field])) {
                Response::error("Field {$field} is required");
            }
        }
        
        // Check if username exists
        $query = "SELECT id FROM users WHERE username = :username";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':username', $data['username']);
        $stmt->execute();
        
        if ($stmt->fetch()) {
            Response::error("Username already exists");
        }
        
        try {
            // Hash password
            $hashedPassword = password_hash($data['password'], PASSWORD_BCRYPT);
            
            $query = "INSERT INTO users (
                        role_id, branch_id, username, password, full_name,
                        email, contact_number, status
                      ) VALUES (
                        :role_id, :branch_id, :username, :password, :full_name,
                        :email, :contact_number, 'active'
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':role_id', $data['role_id']);
            $branchId = $data['branch_id'] ?? 1;
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->bindParam(':username', $data['username']);
            $stmt->bindParam(':password', $hashedPassword);
            $stmt->bindParam(':full_name', $data['full_name']);
            $stmt->bindParam(':email', $data['email']);
            $contactNumber = $data['contact_number'] ?? null;
            $stmt->bindParam(':contact_number', $contactNumber);
            $stmt->execute();
            
            $userId = $this->conn->lastInsertId();
            
            Response::success(['id' => $userId], "User created successfully", 201);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to create user: " . $e->getMessage());
        }
    }

    // Update user
    public function updateUser($id) {
        Auth::checkRole(['Administrator']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        try {
            $query = "UPDATE users SET 
                        full_name = :full_name,
                        email = :email,
                        contact_number = :contact_number,
                        role_id = :role_id,
                        branch_id = :branch_id,
                        status = :status
                     WHERE id = :id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':full_name', $data['full_name']);
            $stmt->bindParam(':email', $data['email']);
            $contactNumber = $data['contact_number'] ?? null;
            $stmt->bindParam(':contact_number', $contactNumber);
            $stmt->bindParam(':role_id', $data['role_id']);
            $branchId = $data['branch_id'] ?? 1;
            $stmt->bindParam(':branch_id', $branchId);
            $status = $data['status'] ?? 'active';
            $stmt->bindParam(':status', $status);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            Response::success(null, "User updated successfully");
            
        } catch (PDOException $e) {
            Response::serverError("Failed to update user: " . $e->getMessage());
        }
    }

    // Reset user password
    public function resetPassword($id) {
        Auth::checkRole(['Administrator']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['new_password']) || empty($data['new_password'])) {
            Response::error("New password is required");
        }
        
        try {
            $hashedPassword = password_hash($data['new_password'], PASSWORD_BCRYPT);
            
            $query = "UPDATE users SET password = :password WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':password', $hashedPassword);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            Response::success(null, "Password reset successfully");
            
        } catch (PDOException $e) {
            Response::serverError("Failed to reset password: " . $e->getMessage());
        }
    }

    // Deactivate user
    public function deactivateUser($id) {
        Auth::checkRole(['Administrator']);
        
        try {
            $query = "UPDATE users SET status = 'inactive' WHERE id = :id AND id != :admin_id";
            $stmt = $this->conn->prepare($query);
            $currentUser = Auth::getCurrentUser();
            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':admin_id', $currentUser['id']);
            $stmt->execute();
            
            Response::success(null, "User deactivated successfully");
            
        } catch (PDOException $e) {
            Response::serverError("Failed to deactivate user: " . $e->getMessage());
        }
    }

    // Get all roles
    // Get all roles (no authentication required for dropdown display)
    public function getRoles() {
        try {
            $query = "SELECT id, role_name, description FROM roles ORDER BY role_name";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            
            $roles = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            Response::success($roles);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch roles: " . $e->getMessage());
        }
    }

    // Get user statistics
    public function getUserStats() {
        Auth::checkRole(['Administrator']);
        
        try {
            // Total users
            $query = "SELECT COUNT(*) as total FROM users WHERE status = 'active' AND id != 1";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $totalUsers = $stmt->fetch()['total'];
            
            // Users by role
            $query = "SELECT r.role_name, COUNT(u.id) as count FROM users u
                     INNER JOIN roles r ON u.role_id = r.id
                     WHERE u.status = 'active'
                     GROUP BY r.id, r.role_name";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $usersByRole = $stmt->fetchAll();
            
            // Users by branch
            $query = "SELECT b.branch_name, COUNT(u.id) as count FROM users u
                     LEFT JOIN branches b ON u.branch_id = b.id
                     WHERE u.status = 'active'
                     GROUP BY b.id, b.branch_name";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $usersByBranch = $stmt->fetchAll();
            
            Response::success([
                'total_users' => $totalUsers,
                'users_by_role' => $usersByRole,
                'users_by_branch' => $usersByBranch
            ]);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch user stats: " . $e->getMessage());
        }
    }
}
?>
