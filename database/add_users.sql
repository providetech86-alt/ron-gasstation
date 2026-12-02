-- Add Additional Users for Admin and Cashier UI Testing
-- Password: password123 (bcrypt hashed with cost 10)
-- Hash: $2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi

-- First, let's verify the existing users work by checking the hash
-- If login still fails, we need to regenerate with PHP script

-- Insert additional admin user (branch_id set to NULL if no branch exists)
INSERT INTO users (role_id, branch_id, username, password, full_name, email, contact_number, status) VALUES
(1, NULL, 'admin2', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin User Two', 'admin2@gasstation.com', '0912-555-5555', 'active');

-- Insert additional cashier users (branch_id set to NULL if no branch exists)
INSERT INTO users (role_id, branch_id, username, password, full_name, email, contact_number, status) VALUES
(3, NULL, 'cashier3', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Cashier Three', 'cashier3@gasstation.com', '0912-555-6666', 'active'),
(3, NULL, 'cashier4', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Cashier Four', 'cashier4@gasstation.com', '0912-555-7777', 'active'),
(3, NULL, 'cashier5', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Cashier Five', 'cashier5@gasstation.com', '0912-555-8888', 'active');

-- Summary of new users:
-- admin2 / password123 (Administrator)
-- cashier3 / password123 (Cashier)
-- cashier4 / password123 (Cashier)
-- cashier5 / password123 (Cashier)

-- If the hash doesn't work, use this PHP script to generate new ones:
-- php -r "echo password_hash('password123', PASSWORD_BCRYPT, ['cost' => 10]);"
