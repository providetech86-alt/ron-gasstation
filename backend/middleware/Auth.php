<?php
require_once __DIR__ . '/../helpers/Response.php';

class Auth {
    public static function validate() {
        // Start session if not already started
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        // Check if user is logged in
        if (!isset($_SESSION['user_id'])) {
            Response::unauthorized("Please login to access this resource");
        }

        return $_SESSION;
    }

    public static function checkRole($allowedRoles = []) {
        $user = self::validate();

        if (!empty($allowedRoles) && !in_array($user['role_name'], $allowedRoles)) {
            Response::forbidden("You don't have permission to access this resource");
        }

        return $user;
    }

    public static function getCurrentUser() {
        // Ensure session is started
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        if (!isset($_SESSION['user_id'])) {
            return null;
        }

        // Ensure branch_id is set (default to 1 if not)
        $branchId = $_SESSION['branch_id'] ?? 1;

        return [
            'id' => $_SESSION['user_id'],
            'username' => $_SESSION['username'] ?? null,
            'full_name' => $_SESSION['full_name'] ?? null,
            'role_id' => $_SESSION['role_id'] ?? null,
            'role_name' => $_SESSION['role_name'] ?? null,
            'branch_id' => $branchId
        ];
    }
}
?>
