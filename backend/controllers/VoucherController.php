<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class VoucherController {
    private $conn;
    private $db;

    public function __construct() {
        $this->db = new Database();
        $this->conn = $this->db->getConnection();
    }

    // Get all vouchers
    public function getVouchers() {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            $search = $_GET['search'] ?? '';
            $status = $_GET['status'] ?? '';
            
            $query = "SELECT 
                        id,
                        voucher_code,
                        voucher_name,
                        voucher_type,
                        voucher_value,
                        required_points,
                        minimum_purchase,
                        maximum_discount,
                        applicable_fuel_types,
                        applicable_products,
                        valid_from,
                        valid_until,
                        max_usage,
                        usage_per_customer,
                        total_issued,
                        total_redeemed,
                        status,
                        created_at,
                        updated_at
                     FROM voucher_cards
                     WHERE 1=1";
            
            if (!empty($search)) {
                $query .= " AND (voucher_code LIKE :search 
                                 OR voucher_name LIKE :search)";
            }
            
            if (!empty($status)) {
                $query .= " AND status = :status";
            }
            
            $query .= " ORDER BY created_at DESC";
            
            $stmt = $this->conn->prepare($query);
            
            if (!empty($search)) {
                $searchParam = "%{$search}%";
                $stmt->bindParam(':search', $searchParam);
            }
            
            if (!empty($status)) {
                $stmt->bindParam(':status', $status);
            }
            
            $stmt->execute();
            
            $vouchers = $stmt->fetchAll();
            
            Response::success($vouchers);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch vouchers: " . $e->getMessage());
        }
    }

    // Get single voucher
    public function getVoucher($id) {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            $query = "SELECT * FROM voucher_cards WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            $voucher = $stmt->fetch();
            
            if (!$voucher) {
                Response::notFound("Voucher not found");
                return;
            }
            
            Response::success($voucher);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch voucher: " . $e->getMessage());
        }
    }

    // Create voucher
    public function createVoucher() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['voucher_code']) || !isset($data['voucher_name'])) {
            Response::error("Voucher code and name are required");
            return;
        }
        
        try {
            $query = "INSERT INTO voucher_cards (
                        voucher_code, voucher_name, voucher_type, 
                        voucher_value, required_points, minimum_purchase,
                        maximum_discount, valid_from, valid_until,
                        max_usage, usage_per_customer, status
                      ) VALUES (
                        :voucher_code, :voucher_name, :voucher_type,
                        :voucher_value, :required_points, :minimum_purchase,
                        :maximum_discount, :valid_from, :valid_until,
                        :max_usage, :usage_per_customer, :status
                      )";
            
            $stmt = $this->conn->prepare($query);
            
            $stmt->bindParam(':voucher_code', $data['voucher_code']);
            $stmt->bindParam(':voucher_name', $data['voucher_name']);
            $stmt->bindParam(':voucher_type', $data['voucher_type']);
            $stmt->bindParam(':voucher_value', $data['voucher_value']);
            $stmt->bindParam(':required_points', $data['required_points'] ?? null);
            $stmt->bindParam(':minimum_purchase', $data['minimum_purchase'] ?? 0);
            $stmt->bindParam(':maximum_discount', $data['maximum_discount'] ?? null);
            $stmt->bindParam(':valid_from', $data['valid_from']);
            $stmt->bindParam(':valid_until', $data['valid_until']);
            $stmt->bindParam(':max_usage', $data['max_usage'] ?? null);
            $stmt->bindParam(':usage_per_customer', $data['usage_per_customer'] ?? 1);
            $stmt->bindParam(':status', $data['status'] ?? 'active');
            
            $stmt->execute();
            
            Response::success(['id' => $this->conn->lastInsertId()], "Voucher created successfully", 201);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to create voucher: " . $e->getMessage());
        }
    }

    // Update voucher
    public function updateVoucher($id) {
        Auth::checkRole(['Administrator', 'Manager']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        try {
            $query = "UPDATE voucher_cards SET
                        voucher_code = :voucher_code,
                        voucher_name = :voucher_name,
                        voucher_type = :voucher_type,
                        voucher_value = :voucher_value,
                        required_points = :required_points,
                        minimum_purchase = :minimum_purchase,
                        maximum_discount = :maximum_discount,
                        valid_from = :valid_from,
                        valid_until = :valid_until,
                        max_usage = :max_usage,
                        usage_per_customer = :usage_per_customer,
                        status = :status,
                        updated_at = NOW()
                      WHERE id = :id";
            
            $stmt = $this->conn->prepare($query);
            
            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':voucher_code', $data['voucher_code']);
            $stmt->bindParam(':voucher_name', $data['voucher_name']);
            $stmt->bindParam(':voucher_type', $data['voucher_type']);
            $stmt->bindParam(':voucher_value', $data['voucher_value']);
            $stmt->bindParam(':required_points', $data['required_points'] ?? null);
            $stmt->bindParam(':minimum_purchase', $data['minimum_purchase'] ?? 0);
            $stmt->bindParam(':maximum_discount', $data['maximum_discount'] ?? null);
            $stmt->bindParam(':valid_from', $data['valid_from']);
            $stmt->bindParam(':valid_until', $data['valid_until']);
            $stmt->bindParam(':max_usage', $data['max_usage'] ?? null);
            $stmt->bindParam(':usage_per_customer', $data['usage_per_customer'] ?? 1);
            $stmt->bindParam(':status', $data['status'] ?? 'active');
            
            $stmt->execute();
            
            Response::success(null, "Voucher updated successfully");
            
        } catch (PDOException $e) {
            Response::serverError("Failed to update voucher: " . $e->getMessage());
        }
    }

    // Delete voucher
    public function deleteVoucher($id) {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $query = "DELETE FROM voucher_cards WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            if ($stmt->rowCount() === 0) {
                Response::notFound("Voucher not found");
                return;
            }
            
            Response::success(null, "Voucher deleted successfully");
            
        } catch (PDOException $e) {
            Response::serverError("Failed to delete voucher: " . $e->getMessage());
        }
    }

    // Get available points-based vouchers for customer
    public function getPointsBasedVouchers() {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            $customerId = $_GET['customer_id'] ?? null;
            
            if (!$customerId) {
                Response::error("Customer ID is required");
                return;
            }
            
            // Get customer's current points
            $query = "SELECT COALESCE(SUM(lc.current_points), 0) as total_points
                     FROM loyalty_cards lc
                     WHERE lc.customer_id = :customer_id 
                     AND lc.membership_status = 'active'";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':customer_id', $customerId);
            $stmt->execute();
            $customerPoints = $stmt->fetch()['total_points'];
            
            // Get available points-based vouchers that customer can redeem
            $query = "SELECT 
                        id, voucher_code, voucher_name, voucher_type,
                        voucher_value, required_points, minimum_purchase,
                        maximum_discount, max_usage, usage_per_customer,
                        total_issued, total_redeemed, valid_from, valid_until
                     FROM voucher_cards
                     WHERE voucher_type = 'points_based'
                     AND status = 'active'
                     AND NOW() BETWEEN valid_from AND valid_until
                     AND required_points <= :customer_points
                     ORDER BY required_points ASC";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':customer_points', $customerPoints, PDO::PARAM_INT);
            $stmt->execute();
            
            $vouchers = $stmt->fetchAll();
            
            Response::success([
                'customer_points' => $customerPoints,
                'available_vouchers' => $vouchers
            ]);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch available vouchers: " . $e->getMessage());
        }
    }

    // Record voucher redemption
    public function redeemVoucher() {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['voucher_id']) || !isset($data['customer_id']) || !isset($data['transaction_number'])) {
            Response::error("Voucher ID, Customer ID, and Transaction number are required");
            return;
        }
        
        try {
            $this->conn->beginTransaction();
            
            // Get voucher details
            $query = "SELECT * FROM voucher_cards WHERE id = :voucher_id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':voucher_id', $data['voucher_id']);
            $stmt->execute();
            $voucher = $stmt->fetch();
            
            if (!$voucher) {
                Response::notFound("Voucher not found");
                return;
            }
            
            // Calculate discount
            $discountAmount = $voucher['voucher_value'];
            if ($voucher['maximum_discount'] && $discountAmount > $voucher['maximum_discount']) {
                $discountAmount = $voucher['maximum_discount'];
            }
            
            // Record redemption
            $query = "INSERT INTO voucher_redemptions (
                        voucher_id, customer_id, transaction_number, 
                        discount_amount, cashier_id
                      ) VALUES (
                        :voucher_id, :customer_id, :transaction_number,
                        :discount_amount, :cashier_id
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':voucher_id', $data['voucher_id']);
            $stmt->bindParam(':customer_id', $data['customer_id']);
            $stmt->bindParam(':transaction_number', $data['transaction_number']);
            $stmt->bindParam(':discount_amount', $discountAmount);
            $stmt->bindParam(':cashier_id', $_SESSION['user_id'] ?? null);
            
            $stmt->execute();
            
            // Update voucher total_redeemed count
            $query = "UPDATE voucher_cards SET total_redeemed = total_redeemed + 1 WHERE id = :voucher_id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':voucher_id', $data['voucher_id']);
            $stmt->execute();
            
            // If points-based, deduct points from loyalty card
            if ($voucher['voucher_type'] === 'points_based' && $voucher['required_points']) {
                $query = "SELECT id, current_points FROM loyalty_cards 
                         WHERE customer_id = :customer_id AND membership_status = 'active'
                         ORDER BY card_issued_date DESC LIMIT 1";
                $stmt = $this->conn->prepare($query);
                $stmt->bindParam(':customer_id', $data['customer_id']);
                $stmt->execute();
                $card = $stmt->fetch();
                
                if ($card) {
                    $newPoints = $card['current_points'] - $voucher['required_points'];
                    
                    // Update loyalty card points
                    $query = "UPDATE loyalty_cards SET current_points = :new_points WHERE id = :card_id";
                    $stmt = $this->conn->prepare($query);
                    $stmt->bindParam(':new_points', $newPoints);
                    $stmt->bindParam(':card_id', $card['id']);
                    $stmt->execute();
                    
                    // Record points transaction
                    $query = "INSERT INTO loyalty_points_transactions (
                                loyalty_card_id, transaction_type, points_earned,
                                previous_balance, new_balance, reference_number, notes
                              ) VALUES (
                                :card_id, 'redeem', :points,
                                :previous_balance, :new_balance, :reference, :notes
                              )";
                    $stmt = $this->conn->prepare($query);
                    $stmt->bindParam(':card_id', $card['id']);
                    $points = $voucher['required_points'];
                    $stmt->bindParam(':points', $points);
                    $stmt->bindParam(':previous_balance', $card['current_points']);
                    $stmt->bindParam(':new_balance', $newPoints);
                    $stmt->bindParam(':reference', $data['transaction_number']);
                    $stmt->bindParam(':notes', "Redeemed voucher: {$voucher['voucher_name']}");
                    $stmt->execute();
                }
            }
            
            $this->conn->commit();
            
            Response::success([
                'discount_amount' => $discountAmount,
                'voucher_name' => $voucher['voucher_name']
            ], "Voucher redeemed successfully");
            
        } catch (PDOException $e) {
            $this->conn->rollBack();
            Response::serverError("Failed to redeem voucher: " . $e->getMessage());
        }
    }

    // Get redemption history
    public function getRedemptionHistory() {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            $voucherId = $_GET['voucher_id'] ?? '';
            
            $query = "SELECT 
                        vr.id,
                        vr.voucher_id,
                        vc.voucher_name,
                        vc.voucher_code,
                        vr.customer_id,
                        c.first_name,
                        c.last_name,
                        vr.transaction_number,
                        vr.discount_amount,
                        vr.redemption_date,
                        u.full_name as cashier_name
                     FROM voucher_redemptions vr
                     LEFT JOIN voucher_cards vc ON vr.voucher_id = vc.id
                     LEFT JOIN customers c ON vr.customer_id = c.id
                     LEFT JOIN users u ON vr.cashier_id = u.id
                     WHERE 1=1";
            
            if (!empty($voucherId)) {
                $query .= " AND vr.voucher_id = :voucher_id";
            }
            
            $query .= " ORDER BY vr.redemption_date DESC";
            
            $stmt = $this->conn->prepare($query);
            
            if (!empty($voucherId)) {
                $stmt->bindParam(':voucher_id', $voucherId);
            }
            
            $stmt->execute();
            
            $history = $stmt->fetchAll();
            
            Response::success($history);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch redemption history: " . $e->getMessage());
        }
    }
}
?>
