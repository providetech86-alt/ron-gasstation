<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class POSController {
    private $conn;
    private $db;

    public function __construct() {
        $this->db = new Database();
        $this->conn = $this->db->getConnection();
    }

    // Get all available fuel types
    public function getFuelTypes() {
        Auth::checkRole(['Administrator', 'Cashier']);
        
        try {
            $user = Auth::getCurrentUser();
            $branchId = $user['branch_id'];
            
            $query = "SELECT 
                        ft.id,
                        ft.fuel_code,
                        ft.fuel_name,
                        ft.description,
                        fi.selling_price_per_liter as price,
                        fi.current_stock_liters as stock,
                        fi.minimum_stock_level
                     FROM fuel_types ft
                     INNER JOIN fuel_inventory fi ON ft.id = fi.fuel_type_id
                     WHERE ft.status = 'active' AND fi.branch_id = :branch_id
                     ORDER BY ft.fuel_name";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->execute();
            
            $fuelTypes = $stmt->fetchAll();
            
            Response::success($fuelTypes);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch fuel types: " . $e->getMessage());
        }
    }

    // Get all available products
    public function getProducts() {
        Auth::checkRole(['Administrator', 'Cashier']);
        
        try {
            $user = Auth::getCurrentUser();
            $branchId = $user['branch_id'];
            
            $search = $_GET['search'] ?? '';
            $categoryId = $_GET['category_id'] ?? null;
            
            $query = "SELECT 
                        p.id,
                        p.product_code,
                        p.barcode,
                        p.product_name,
                        p.selling_price as price,
                        p.unit_of_measurement,
                        p.product_image,
                        pc.category_name,
                        pi.available_quantity as stock
                     FROM products p
                     LEFT JOIN product_categories pc ON p.category_id = pc.id
                     INNER JOIN product_inventory pi ON p.id = pi.product_id
                     WHERE p.status = 'active' AND pi.branch_id = :branch_id";
            
            if (!empty($search)) {
                $query .= " AND (p.product_name LIKE :search OR p.barcode LIKE :search OR p.product_code LIKE :search)";
            }
            
            if ($categoryId) {
                $query .= " AND p.category_id = :category_id";
            }
            
            $query .= " ORDER BY p.product_name";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $branchId);
            
            if (!empty($search)) {
                $searchParam = "%{$search}%";
                $stmt->bindParam(':search', $searchParam);
            }
            
            if ($categoryId) {
                $stmt->bindParam(':category_id', $categoryId);
            }
            
            $stmt->execute();
            
            $products = $stmt->fetchAll();
            
            Response::success($products);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch products: " . $e->getMessage());
        }
    }

    // Get product categories
    public function getCategories() {
        Auth::checkRole(['Administrator', 'Cashier']);
        
        try {
            $query = "SELECT id, category_name FROM product_categories WHERE status = 'active' ORDER BY category_name";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            
            $categories = $stmt->fetchAll();
            
            Response::success($categories);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch categories: " . $e->getMessage());
        }
    }

    // Create a new sale transaction
    public function createTransaction() {
        Auth::checkRole(['Administrator', 'Cashier']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        // Validate required fields
        if (!isset($data['items']) || empty($data['items'])) {
            Response::error("Cart is empty");
        }
        
        if (!isset($data['payment_method'])) {
            Response::error("Payment method is required");
        }
        
        try {
            $this->conn->beginTransaction();
            
            $user = Auth::getCurrentUser();
            $branchId = $user['branch_id'];
            $cashierId = $user['id'];
            
            // Calculate totals
            $subtotal = 0;
            $hasFuel = false;
            $hasProduct = false;
            
            foreach ($data['items'] as $item) {
                $subtotal += $item['total'];
                if ($item['type'] === 'fuel') $hasFuel = true;
                if ($item['type'] === 'product') $hasProduct = true;
            }
            
            // Determine transaction type
            if ($hasFuel && $hasProduct) {
                $transactionType = 'mixed';
            } elseif ($hasFuel) {
                $transactionType = 'fuel_only';
            } else {
                $transactionType = 'product_only';
            }
            
            // Calculate discounts and tax
            $discountAmount = $data['discount'] ?? 0;
            $loyaltyDiscount = $data['loyalty_discount'] ?? 0;
            $voucherDiscount = $data['voucher_discount'] ?? 0;
            $taxAmount = $data['tax'] ?? 0;
            
            $totalAmount = $subtotal - $discountAmount - $loyaltyDiscount - $voucherDiscount + $taxAmount;
            $amountPaid = $data['amount_paid'];
            $changeAmount = $amountPaid - $totalAmount;
            
            // Generate transaction number
            $transactionNumber = $this->generateTransactionNumber();
            
            // Insert sale record
            $query = "INSERT INTO sales (
                        transaction_number, branch_id, customer_id, cashier_id,
                        transaction_type, subtotal, discount_amount, loyalty_discount,
                        voucher_discount, tax_amount, total_amount, amount_paid,
                        change_amount, payment_method, loyalty_points_earned,
                        loyalty_points_redeemed, voucher_id, transaction_status
                      ) VALUES (
                        :transaction_number, :branch_id, :customer_id, :cashier_id,
                        :transaction_type, :subtotal, :discount_amount, :loyalty_discount,
                        :voucher_discount, :tax_amount, :total_amount, :amount_paid,
                        :change_amount, :payment_method, :loyalty_points_earned,
                        :loyalty_points_redeemed, :voucher_id, 'completed'
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':transaction_number', $transactionNumber);
            $stmt->bindParam(':branch_id', $branchId);
            $customerId = $data['customer_id'] ?? null;
            $stmt->bindParam(':customer_id', $customerId);
            $stmt->bindParam(':cashier_id', $cashierId);
            $stmt->bindParam(':transaction_type', $transactionType);
            $stmt->bindParam(':subtotal', $subtotal);
            $stmt->bindParam(':discount_amount', $discountAmount);
            $stmt->bindParam(':loyalty_discount', $loyaltyDiscount);
            $stmt->bindParam(':voucher_discount', $voucherDiscount);
            $stmt->bindParam(':tax_amount', $taxAmount);
            $stmt->bindParam(':total_amount', $totalAmount);
            $stmt->bindParam(':amount_paid', $amountPaid);
            $stmt->bindParam(':change_amount', $changeAmount);
            $stmt->bindParam(':payment_method', $data['payment_method']);
            $loyaltyPointsEarned = $data['loyalty_points_earned'] ?? 0;
            $stmt->bindParam(':loyalty_points_earned', $loyaltyPointsEarned);
            $loyaltyPointsRedeemed = $data['loyalty_points_redeemed'] ?? 0;
            $stmt->bindParam(':loyalty_points_redeemed', $loyaltyPointsRedeemed);
            $voucherId = $data['voucher_id'] ?? null;
            $stmt->bindParam(':voucher_id', $voucherId);
            
            $stmt->execute();
            $saleId = $this->conn->lastInsertId();
            
            // Insert sale items and update inventory
            foreach ($data['items'] as $item) {
                $this->insertSaleItem($saleId, $item);
                $this->updateInventory($branchId, $item);
            }
            
            // Update loyalty points if customer provided
            if ($customerId && $loyaltyPointsEarned > 0) {
                $this->addLoyaltyPoints($customerId, $loyaltyPointsEarned, $transactionNumber);
            }
            
            if ($customerId && $loyaltyPointsRedeemed > 0) {
                $this->redeemLoyaltyPoints($customerId, $loyaltyPointsRedeemed, $transactionNumber);
            }
            
            // Record voucher redemption if applicable
            if ($voucherId) {
                $this->recordVoucherRedemption($voucherId, $customerId, $transactionNumber, $voucherDiscount, $cashierId);
            }
            
            $this->conn->commit();
            
            // Get complete sale data for receipt
            $saleData = $this->getSaleData($saleId);
            
            Response::success($saleData, "Transaction completed successfully", 201);
            
        } catch (PDOException $e) {
            $this->conn->rollBack();
            Response::serverError("Failed to process transaction: " . $e->getMessage());
        }
    }

    // Helper: Generate transaction number
    private function generateTransactionNumber() {
        $date = date('Ymd');
        $random = str_pad(rand(0, 9999), 4, '0', STR_PAD_LEFT);
        return "TXN-{$date}-{$random}";
    }

    // Helper: Insert sale item
    private function insertSaleItem($saleId, $item) {
        $query = "INSERT INTO sale_items (
                    sale_id, item_type, fuel_type_id, product_id,
                    quantity, unit_price, subtotal, discount, total
                  ) VALUES (
                    :sale_id, :item_type, :fuel_type_id, :product_id,
                    :quantity, :unit_price, :subtotal, :discount, :total
                  )";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':sale_id', $saleId);
        $stmt->bindParam(':item_type', $item['type']);
        
        $fuelTypeId = $item['type'] === 'fuel' ? $item['id'] : null;
        $productId = $item['type'] === 'product' ? $item['id'] : null;
        
        $stmt->bindParam(':fuel_type_id', $fuelTypeId);
        $stmt->bindParam(':product_id', $productId);
        $stmt->bindParam(':quantity', $item['quantity']);
        $stmt->bindParam(':unit_price', $item['price']);
        $stmt->bindParam(':subtotal', $item['total']);
        $discount = $item['discount'] ?? 0;
        $stmt->bindParam(':discount', $discount);
        $stmt->bindParam(':total', $item['total']);
        
        $stmt->execute();
    }

    // Helper: Update inventory
    private function updateInventory($branchId, $item) {
        if ($item['type'] === 'fuel') {
            // Update fuel inventory
            $query = "UPDATE fuel_inventory 
                     SET current_stock_liters = current_stock_liters - :quantity,
                         total_liters_sold = total_liters_sold + :quantity
                     WHERE branch_id = :branch_id AND fuel_type_id = :fuel_id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':quantity', $item['quantity']);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->bindParam(':fuel_id', $item['id']);
            $stmt->execute();
            
            // Record fuel stock movement
            $this->recordFuelMovement($branchId, $item['id'], $item['quantity'], 'sale');
            
        } else {
            // Update product inventory
            $query = "UPDATE product_inventory 
                     SET available_quantity = available_quantity - :quantity
                     WHERE branch_id = :branch_id AND product_id = :product_id";
            
            $stmt = $this->conn->prepare($query);
            $quantity = (int)$item['quantity'];
            $stmt->bindParam(':quantity', $quantity);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->bindParam(':product_id', $item['id']);
            $stmt->execute();
            
            // Record product stock movement
            $this->recordProductMovement($branchId, $item['id'], $quantity, 'stock_out');
        }
    }

    // Helper: Record fuel movement
    private function recordFuelMovement($branchId, $fuelTypeId, $liters, $type) {
        // Get current stock
        $query = "SELECT current_stock_liters FROM fuel_inventory 
                 WHERE branch_id = :branch_id AND fuel_type_id = :fuel_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':branch_id', $branchId);
        $stmt->bindParam(':fuel_id', $fuelTypeId);
        $stmt->execute();
        $newStock = $stmt->fetch()['current_stock_liters'];
        
        $previousStock = $newStock + $liters;
        
        $query = "INSERT INTO fuel_stock_movements (
                    branch_id, fuel_type_id, movement_type, liters,
                    previous_stock, new_stock, created_by
                  ) VALUES (
                    :branch_id, :fuel_id, :type, :liters,
                    :previous_stock, :new_stock, :user_id
                  )";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':branch_id', $branchId);
        $stmt->bindParam(':fuel_id', $fuelTypeId);
        $stmt->bindParam(':type', $type);
        $stmt->bindParam(':liters', $liters);
        $stmt->bindParam(':previous_stock', $previousStock);
        $stmt->bindParam(':new_stock', $newStock);
        $userId = Auth::getCurrentUser()['id'];
        $stmt->bindParam(':user_id', $userId);
        $stmt->execute();
    }

    // Helper: Record product movement
    private function recordProductMovement($branchId, $productId, $quantity, $type) {
        // Get current stock
        $query = "SELECT available_quantity FROM product_inventory 
                 WHERE branch_id = :branch_id AND product_id = :product_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':branch_id', $branchId);
        $stmt->bindParam(':product_id', $productId);
        $stmt->execute();
        $newStock = $stmt->fetch()['available_quantity'];
        
        $previousStock = $newStock + $quantity;
        
        $query = "INSERT INTO product_stock_movements (
                    branch_id, product_id, movement_type, quantity,
                    previous_stock, new_stock, created_by
                  ) VALUES (
                    :branch_id, :product_id, :type, :quantity,
                    :previous_stock, :new_stock, :user_id
                  )";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':branch_id', $branchId);
        $stmt->bindParam(':product_id', $productId);
        $stmt->bindParam(':type', $type);
        $stmt->bindParam(':quantity', $quantity);
        $stmt->bindParam(':previous_stock', $previousStock);
        $stmt->bindParam(':new_stock', $newStock);
        $userId = Auth::getCurrentUser()['id'];
        $stmt->bindParam(':user_id', $userId);
        $stmt->execute();
    }

    // Helper: Add loyalty points
    private function addLoyaltyPoints($customerId, $points, $transactionNumber) {
        // Get loyalty card
        $query = "SELECT id, available_points FROM loyalty_cards WHERE customer_id = :customer_id AND membership_status = 'active'";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':customer_id', $customerId);
        $stmt->execute();
        $card = $stmt->fetch();
        
        if ($card) {
            $previousBalance = $card['available_points'];
            $newBalance = $previousBalance + $points;
            
            // Update card
            $query = "UPDATE loyalty_cards 
                     SET available_points = :new_balance,
                         total_points_earned = total_points_earned + :points
                     WHERE id = :card_id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':new_balance', $newBalance);
            $stmt->bindParam(':points', $points);
            $stmt->bindParam(':card_id', $card['id']);
            $stmt->execute();
            
            // Record transaction
            $query = "INSERT INTO loyalty_points_transactions (
                        loyalty_card_id, transaction_type, points,
                        previous_balance, new_balance, reference_number, cashier_id
                      ) VALUES (
                        :card_id, 'earned', :points,
                        :previous_balance, :new_balance, :ref, :cashier_id
                      )";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':card_id', $card['id']);
            $stmt->bindParam(':points', $points);
            $stmt->bindParam(':previous_balance', $previousBalance);
            $stmt->bindParam(':new_balance', $newBalance);
            $stmt->bindParam(':ref', $transactionNumber);
            $cashierId = Auth::getCurrentUser()['id'];
            $stmt->bindParam(':cashier_id', $cashierId);
            $stmt->execute();
        }
    }

    // Helper: Redeem loyalty points
    private function redeemLoyaltyPoints($customerId, $points, $transactionNumber) {
        // Get loyalty card
        $query = "SELECT id, available_points FROM loyalty_cards WHERE customer_id = :customer_id AND membership_status = 'active'";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':customer_id', $customerId);
        $stmt->execute();
        $card = $stmt->fetch();
        
        if ($card) {
            $previousBalance = $card['available_points'];
            $newBalance = $previousBalance - $points;
            
            // Update card
            $query = "UPDATE loyalty_cards 
                     SET available_points = :new_balance,
                         total_points_redeemed = total_points_redeemed + :points
                     WHERE id = :card_id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':new_balance', $newBalance);
            $stmt->bindParam(':points', $points);
            $stmt->bindParam(':card_id', $card['id']);
            $stmt->execute();
            
            // Record transaction
            $query = "INSERT INTO loyalty_points_transactions (
                        loyalty_card_id, transaction_type, points,
                        previous_balance, new_balance, reference_number, cashier_id
                      ) VALUES (
                        :card_id, 'redeemed', :points,
                        :previous_balance, :new_balance, :ref, :cashier_id
                      )";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':card_id', $card['id']);
            $stmt->bindParam(':points', $points);
            $stmt->bindParam(':previous_balance', $previousBalance);
            $stmt->bindParam(':new_balance', $newBalance);
            $stmt->bindParam(':ref', $transactionNumber);
            $cashierId = Auth::getCurrentUser()['id'];
            $stmt->bindParam(':cashier_id', $cashierId);
            $stmt->execute();
        }
    }

    // Helper: Record voucher redemption
    private function recordVoucherRedemption($voucherId, $customerId, $transactionNumber, $discountAmount, $cashierId) {
        $query = "INSERT INTO voucher_redemptions (
                    voucher_id, customer_id, transaction_number,
                    discount_amount, cashier_id
                  ) VALUES (
                    :voucher_id, :customer_id, :transaction_number,
                    :discount_amount, :cashier_id
                  )";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':voucher_id', $voucherId);
        $stmt->bindParam(':customer_id', $customerId);
        $stmt->bindParam(':transaction_number', $transactionNumber);
        $stmt->bindParam(':discount_amount', $discountAmount);
        $stmt->bindParam(':cashier_id', $cashierId);
        $stmt->execute();
        
        // Update voucher counts
        $query = "UPDATE voucher_cards SET total_redeemed = total_redeemed + 1 WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $voucherId);
        $stmt->execute();
    }

    // Helper: Get complete sale data
    private function getSaleData($saleId) {
        $query = "SELECT 
                    s.*,
                    u.full_name as cashier_name,
                    c.full_name as customer_name,
                    b.branch_name
                 FROM sales s
                 INNER JOIN users u ON s.cashier_id = u.id
                 LEFT JOIN customers c ON s.customer_id = c.id
                 INNER JOIN branches b ON s.branch_id = b.id
                 WHERE s.id = :sale_id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':sale_id', $saleId);
        $stmt->execute();
        $sale = $stmt->fetch();
        
        // Get sale items
        $query = "SELECT 
                    si.*,
                    CASE 
                        WHEN si.item_type = 'fuel' THEN ft.fuel_name
                        ELSE p.product_name
                    END as item_name
                 FROM sale_items si
                 LEFT JOIN fuel_types ft ON si.fuel_type_id = ft.id
                 LEFT JOIN products p ON si.product_id = p.id
                 WHERE si.sale_id = :sale_id";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':sale_id', $saleId);
        $stmt->execute();
        $sale['items'] = $stmt->fetchAll();
        
        return $sale;
    }

    // Get sale receipt
    public function getReceipt($transactionNumber) {
        Auth::checkRole(['Administrator', 'Cashier', 'Manager']);
        
        try {
            $query = "SELECT id FROM sales WHERE transaction_number = :transaction_number";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':transaction_number', $transactionNumber);
            $stmt->execute();
            $sale = $stmt->fetch();
            
            if (!$sale) {
                Response::notFound("Transaction not found");
            }
            
            $saleData = $this->getSaleData($sale['id']);
            
            Response::success($saleData);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch receipt: " . $e->getMessage());
        }
    }
}
?>
