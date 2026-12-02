<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class CustomerController {
    private $conn;
    private $db;

    public function __construct() {
        $this->db = new Database();
        $this->conn = $this->db->getConnection();
    }

    // Get all customers
    public function getCustomers() {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            $search = $_GET['search'] ?? '';
            $status = $_GET['status'] ?? '';
            
            // Use only columns that exist in original schema
            $query = "SELECT 
                        c.id,
                        c.customer_code,
                        c.full_name,
                        c.contact_number,
                        c.email,
                        c.registration_date,
                        c.total_purchases,
                        c.status,
                        COUNT(DISTINCT lc.id) as loyalty_cards_count
                     FROM customers c
                     LEFT JOIN loyalty_cards lc ON c.id = lc.customer_id
                     WHERE 1=1";
            
            if (!empty($search)) {
                $query .= " AND (c.full_name LIKE :search 
                                 OR c.contact_number LIKE :search 
                                 OR c.email LIKE :search)";
            }
            
            if (!empty($status)) {
                $query .= " AND c.status = :status";
            }
            
            $query .= " GROUP BY c.id ORDER BY c.registration_date DESC";
            
            $stmt = $this->conn->prepare($query);
            
            if (!empty($search)) {
                $searchParam = "%{$search}%";
                $stmt->bindParam(':search', $searchParam);
            }
            
            if (!empty($status)) {
                $stmt->bindParam(':status', $status);
            }
            
            $stmt->execute();
            
            $customers = $stmt->fetchAll();
            
            // Transform data for frontend compatibility
            $customers = array_map(function($customer) {
                // Split full_name into first and last name
                $names = explode(' ', trim($customer['full_name']), 2);
                $firstName = $names[0] ?? '';
                $lastName = $names[1] ?? '';
                
                return [
                    'id' => $customer['id'],
                    'customer_code' => $customer['customer_code'],
                    'full_name' => $customer['full_name'],
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'phone_number' => $customer['contact_number'],
                    'contact_number' => $customer['contact_number'],
                    'email' => $customer['email'],
                    'date_registered' => $customer['registration_date'],
                    'registration_date' => $customer['registration_date'],
                    'total_purchases' => $customer['total_purchases'],
                    'status' => $customer['status'],
                    'loyalty_cards_count' => $customer['loyalty_cards_count']
                ];
            }, $customers);
            
            Response::success($customers);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch customers: " . $e->getMessage());
        }
    }

    // Get single customer with details
    public function getCustomer($id) {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            $query = "SELECT * FROM customers WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            $customer = $stmt->fetch();
            
            if (!$customer) {
                Response::notFound("Customer not found");
            }
            
            Response::success($customer);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch customer: " . $e->getMessage());
        }
    }

    // Create new customer
    public function createCustomer() {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        // Validation
        if (!isset($data['first_name']) || empty($data['first_name'])) {
            Response::error("First name is required");
            return;
        }
        
        if (!isset($data['contact_number']) && !isset($data['phone_number'])) {
            Response::error("Phone number is required");
            return;
        }
        
        try {
            // Generate customer code
            if (empty($data['customer_code'])) {
                $data['customer_code'] = 'CUST-' . date('Ymd') . '-' . rand(1000, 9999);
            }
            
            // Combine first_name and last_name into full_name
            $lastName = $data['last_name'] ?? '';
            $fullName = trim($data['first_name'] . ' ' . $lastName);
            
            // Use contact_number (primary) or phone_number as fallback
            $contactNumber = $data['contact_number'] ?? $data['phone_number'];
            
            $query = "INSERT INTO customers (
                        customer_code, full_name, contact_number, email,
                        registration_date, total_purchases, status
                      ) VALUES (
                        :customer_code, :full_name, :contact_number, :email,
                        CURDATE(), 0, 'active'
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':customer_code', $data['customer_code']);
            $stmt->bindParam(':full_name', $fullName);
            $stmt->bindParam(':contact_number', $contactNumber);
            $email = $data['email'] ?? null;
            $stmt->bindParam(':email', $email);
            $stmt->execute();
            
            $customerId = $this->conn->lastInsertId();
            
            Response::success(['id' => $customerId], "Customer created successfully", 201);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to create customer: " . $e->getMessage());
        }
    }

    // Update customer
    public function updateCustomer($id) {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        try {
            // Combine first_name and last_name into full_name if provided
            $fullName = $data['full_name'] ?? null;
            if (!$fullName && isset($data['first_name'])) {
                $lastName = $data['last_name'] ?? '';
                $fullName = trim($data['first_name'] . ' ' . $lastName);
            }
            
            // Use contact_number (primary) or phone_number as fallback
            $contactNumber = $data['contact_number'] ?? $data['phone_number'] ?? null;
            
            $query = "UPDATE customers SET ";
            $params = [];
            
            if ($fullName) {
                $query .= "full_name = :full_name, ";
                $params['full_name'] = $fullName;
            }
            
            if ($contactNumber) {
                $query .= "contact_number = :contact_number, ";
                $params['contact_number'] = $contactNumber;
            }
            
            if (isset($data['email'])) {
                $query .= "email = :email, ";
                $params['email'] = $data['email'];
            }
            
            if (isset($data['status'])) {
                $query .= "status = :status, ";
                $params['status'] = $data['status'];
            }
            
            // Remove trailing comma and space
            $query = rtrim($query, ', ');
            $query .= " WHERE id = :id";
            $params['id'] = $id;
            
            $stmt = $this->conn->prepare($query);
            
            foreach ($params as $key => $value) {
                $stmt->bindParam(':' . $key, $value);
            }
            
            $stmt->execute();
            
            Response::success(null, "Customer updated successfully");
            
        } catch (PDOException $e) {
            Response::serverError("Failed to update customer: " . $e->getMessage());
        }
    }

    // Get customer's loyalty cards
    public function getCustomerLoyaltyCards($customerId) {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            $query = "SELECT 
                        lc.id,
                        lc.customer_id,
                        lc.card_number,
                        lc.qr_code,
                        lc.available_points,
                        lc.total_points_earned,
                        lc.total_points_redeemed,
                        lc.membership_status,
                        lc.registration_date,
                        lc.expiration_date
                     FROM loyalty_cards lc
                     WHERE lc.customer_id = :customer_id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':customer_id', $customerId);
            $stmt->execute();
            
            $cards = $stmt->fetchAll();
            
            Response::success($cards);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch loyalty cards: " . $e->getMessage());
        }
    }

    // Get customer's transaction history
    public function getCustomerTransactionHistory($customerId) {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            $limit = $_GET['limit'] ?? 50;
            
            $query = "SELECT 
                        t.*
                     FROM transactions t
                     WHERE t.customer_id = :customer_id
                     ORDER BY t.transaction_date DESC
                     LIMIT :limit";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':customer_id', $customerId);
            $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
            $stmt->execute();
            
            $transactions = $stmt->fetchAll();
            
            Response::success($transactions);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch transaction history: " . $e->getMessage());
        }
    }

    // Deactivate customer
    public function deactivateCustomer($id) {
        Auth::checkRole(['Administrator']);
        
        try {
            $query = "UPDATE customers SET status = 'inactive' WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            Response::success(null, "Customer deactivated successfully");
            
        } catch (PDOException $e) {
            Response::serverError("Failed to deactivate customer: " . $e->getMessage());
        }
    }

    // Get customer statistics
    public function getCustomerStats() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            // Total customers
            $query = "SELECT COUNT(*) as total FROM customers WHERE status = 'active'";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $totalCustomers = $stmt->fetch()['total'];
            
            // New customers this month
            $query = "SELECT COUNT(*) as total FROM customers 
                     WHERE status = 'active' 
                     AND MONTH(registration_date) = MONTH(NOW())
                     AND YEAR(registration_date) = YEAR(NOW())";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $newThisMonth = $stmt->fetch()['total'];
            
            // Customers with loyalty cards
            $query = "SELECT COUNT(DISTINCT customer_id) as total FROM loyalty_cards 
                     WHERE membership_status = 'active'";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $withLoyaltyCards = $stmt->fetch()['total'];
            
            // Average customer lifetime value
            $query = "SELECT AVG(total_purchases) as average FROM customers 
                     WHERE status = 'active'";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $avgLifetimeValue = $stmt->fetch()['average'] ?? 0;
            
            Response::success([
                'total_customers' => $totalCustomers,
                'new_this_month' => $newThisMonth,
                'with_loyalty_cards' => $withLoyaltyCards,
                'avg_lifetime_value' => number_format($avgLifetimeValue, 2)
            ]);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to get customer stats: " . $e->getMessage());
        }
    }
}
?>
