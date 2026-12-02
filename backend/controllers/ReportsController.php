<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class ReportsController {
    private $conn;
    private $db;

    public function __construct() {
        $this->db = new Database();
        $this->conn = $this->db->getConnection();
    }

    // ==========================================
    // SALES REPORTS
    // ==========================================

    // Daily sales report
    public function getDailySalesReport() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $startDate = $_GET['start_date'] ?? date('Y-m-d', strtotime('-30 days'));
            $endDate = $_GET['end_date'] ?? date('Y-m-d');
            
            $query = "SELECT 
                        DATE(s.transaction_date) as date,
                        COUNT(*) as transactions,
                        SUM(s.total_amount) as total_sales,
                        SUM(CASE WHEN s.transaction_type IN ('fuel_only', 'mixed') THEN s.total_amount ELSE 0 END) as fuel_sales,
                        SUM(CASE WHEN s.transaction_type IN ('product_only', 'mixed') THEN s.total_amount ELSE 0 END) as product_sales,
                        COUNT(DISTINCT s.customer_id) as customers
                     FROM sales s
                     WHERE DATE(s.transaction_date) BETWEEN :start_date AND :end_date
                     AND s.transaction_status = 'completed'
                     GROUP BY DATE(s.transaction_date)
                     ORDER BY date DESC";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':start_date', $startDate);
            $stmt->bindParam(':end_date', $endDate);
            $stmt->execute();
            
            $data = $stmt->fetchAll();
            
            Response::success($data);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch daily sales: " . $e->getMessage());
        }
    }

    // Sales summary
    public function getSalesSummary() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $startDate = $_GET['start_date'] ?? date('Y-m-d', strtotime('-30 days'));
            $endDate = $_GET['end_date'] ?? date('Y-m-d');
            
            $query = "SELECT 
                        COUNT(*) as total_transactions,
                        SUM(s.total_amount) as total_sales,
                        AVG(s.total_amount) as avg_transaction,
                        MIN(s.total_amount) as min_transaction,
                        MAX(s.total_amount) as max_transaction,
                        SUM(s.discount_amount) as total_discounts,
                        COUNT(DISTINCT s.customer_id) as unique_customers,
                        COUNT(DISTINCT s.cashier_id) as cashiers_used
                     FROM sales s
                     WHERE DATE(s.transaction_date) BETWEEN :start_date AND :end_date
                     AND s.transaction_status = 'completed'";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':start_date', $startDate);
            $stmt->bindParam(':end_date', $endDate);
            $stmt->execute();
            
            $summary = $stmt->fetch();
            
            Response::success($summary);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch sales summary: " . $e->getMessage());
        }
    }

    // Sales by payment method
    public function getSalesByPaymentMethod() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $startDate = $_GET['start_date'] ?? date('Y-m-d', strtotime('-30 days'));
            $endDate = $_GET['end_date'] ?? date('Y-m-d');
            
            $query = "SELECT 
                        s.payment_method,
                        COUNT(*) as transactions,
                        SUM(s.total_amount) as total_amount,
                        AVG(s.total_amount) as avg_amount,
                        ROUND(SUM(s.total_amount) / (SELECT SUM(total_amount) FROM sales WHERE DATE(transaction_date) BETWEEN :start_date AND :end_date AND transaction_status = 'completed') * 100, 2) as percentage
                     FROM sales s
                     WHERE DATE(s.transaction_date) BETWEEN :start_date AND :end_date
                     AND s.transaction_status = 'completed'
                     GROUP BY s.payment_method
                     ORDER BY total_amount DESC";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':start_date', $startDate);
            $stmt->bindParam(':end_date', $endDate);
            $stmt->execute();
            
            $data = $stmt->fetchAll();
            
            Response::success($data);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch payment method breakdown: " . $e->getMessage());
        }
    }

    // Get all sales transactions
    public function getAllSalesTransactions() {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            $startDate = $_GET['start_date'] ?? date('Y-m-d', strtotime('-30 days'));
            $endDate = $_GET['end_date'] ?? date('Y-m-d');
            $transactionType = $_GET['type'] ?? 'all'; // all, fuel_only, product_only, mixed
            $paymentMethod = $_GET['payment'] ?? 'all';
            $limit = $_GET['limit'] ?? 1000;
            $offset = $_GET['offset'] ?? 0;
            
            // Build dynamic WHERE clause
            $whereConditions = [
                "DATE(s.transaction_date) BETWEEN :start_date AND :end_date",
                "s.transaction_status = 'completed'"
            ];
            
            if ($transactionType !== 'all') {
                $whereConditions[] = "s.transaction_type = :transaction_type";
            }
            
            if ($paymentMethod !== 'all') {
                $whereConditions[] = "s.payment_method = :payment_method";
            }
            
            $whereClause = implode(" AND ", $whereConditions);
            
            $query = "SELECT 
                        s.id,
                        s.transaction_number,
                        s.transaction_date,
                        s.transaction_type,
                        s.total_amount,
                        s.amount_paid,
                        s.payment_method,
                        s.transaction_status,
                        u.full_name as cashier_name,
                        c.full_name as customer_name,
                        b.branch_name,
                        (SELECT COUNT(*) FROM sale_items WHERE sale_id = s.id) as items_count,
                        s.loyalty_points_earned,
                        s.loyalty_points_redeemed
                     FROM sales s
                     JOIN users u ON s.cashier_id = u.id
                     LEFT JOIN customers c ON s.customer_id = c.id
                     LEFT JOIN branches b ON s.branch_id = b.id
                     WHERE {$whereClause}
                     ORDER BY s.transaction_date DESC
                     LIMIT :limit OFFSET :offset";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':start_date', $startDate);
            $stmt->bindParam(':end_date', $endDate);
            
            if ($transactionType !== 'all') {
                $stmt->bindParam(':transaction_type', $transactionType);
            }
            
            if ($paymentMethod !== 'all') {
                $stmt->bindParam(':payment_method', $paymentMethod);
            }
            
            $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
            $stmt->bindParam(':offset', $offset, PDO::PARAM_INT);
            $stmt->execute();
            
            $transactions = $stmt->fetchAll();
            
            // Get total count
            $countQuery = "SELECT COUNT(*) as total FROM sales s WHERE {$whereClause}";
            $countStmt = $this->conn->prepare($countQuery);
            $countStmt->bindParam(':start_date', $startDate);
            $countStmt->bindParam(':end_date', $endDate);
            
            if ($transactionType !== 'all') {
                $countStmt->bindParam(':transaction_type', $transactionType);
            }
            
            if ($paymentMethod !== 'all') {
                $countStmt->bindParam(':payment_method', $paymentMethod);
            }
            
            $countStmt->execute();
            $countResult = $countStmt->fetch();
            $totalCount = $countResult['total'] ?? 0;
            
            Response::success([
                'transactions' => $transactions,
                'total' => $totalCount,
                'limit' => $limit,
                'offset' => $offset,
                'pages' => ceil($totalCount / $limit)
            ]);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch sales transactions: " . $e->getMessage());
        }
    }

    // ==========================================
    // FUEL SALES REPORTS
    // ==========================================

    // Fuel sales analysis
    public function getFuelSalesAnalysis() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $startDate = $_GET['start_date'] ?? date('Y-m-d', strtotime('-30 days'));
            $endDate = $_GET['end_date'] ?? date('Y-m-d');
            
            $query = "SELECT 
                        ft.fuel_name,
                        COUNT(*) as transactions,
                        SUM(si.quantity) as liters_sold,
                        SUM(si.total) as revenue,
                        AVG(si.unit_price) as avg_price_per_liter,
                        MIN(si.unit_price) as min_price,
                        MAX(si.unit_price) as max_price
                     FROM sale_items si
                     JOIN fuel_types ft ON si.fuel_type_id = ft.id
                     JOIN sales s ON si.sale_id = s.id
                     WHERE si.item_type = 'fuel'
                     AND DATE(s.transaction_date) BETWEEN :start_date AND :end_date
                     AND s.transaction_status = 'completed'
                     GROUP BY si.fuel_type_id
                     ORDER BY revenue DESC";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':start_date', $startDate);
            $stmt->bindParam(':end_date', $endDate);
            $stmt->execute();
            
            $data = $stmt->fetchAll();
            
            Response::success($data);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch fuel sales analysis: " . $e->getMessage());
        }
    }

    // ==========================================
    // PRODUCT SALES REPORTS
    // ==========================================

    // Top products
    public function getTopProducts() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $startDate = $_GET['start_date'] ?? date('Y-m-d', strtotime('-30 days'));
            $endDate = $_GET['end_date'] ?? date('Y-m-d');
            $limit = $_GET['limit'] ?? 20;
            
            $query = "SELECT 
                        p.product_name,
                        pc.category_name,
                        SUM(si.quantity) as units_sold,
                        SUM(si.total) as revenue,
                        AVG(si.unit_price) as avg_price,
                        COUNT(DISTINCT s.id) as transaction_count
                     FROM sale_items si
                     JOIN products p ON si.product_id = p.id
                     LEFT JOIN product_categories pc ON p.category_id = pc.id
                     JOIN sales s ON si.sale_id = s.id
                     WHERE si.item_type = 'product'
                     AND DATE(s.transaction_date) BETWEEN :start_date AND :end_date
                     AND s.transaction_status = 'completed'
                     GROUP BY p.id
                     ORDER BY revenue DESC
                     LIMIT :limit";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':start_date', $startDate);
            $stmt->bindParam(':end_date', $endDate);
            $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
            $stmt->execute();
            
            $data = $stmt->fetchAll();
            
            Response::success($data);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch top products: " . $e->getMessage());
        }
    }

    // Product category analysis
    public function getProductCategoryAnalysis() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $startDate = $_GET['start_date'] ?? date('Y-m-d', strtotime('-30 days'));
            $endDate = $_GET['end_date'] ?? date('Y-m-d');
            
            $query = "SELECT 
                        COALESCE(pc.category_name, 'Uncategorized') as category,
                        COUNT(DISTINCT p.id) as product_count,
                        SUM(si.quantity) as units_sold,
                        SUM(si.total) as revenue,
                        ROUND(SUM(si.total) / (SELECT SUM(total) FROM sale_items si2 JOIN sales s2 ON si2.sale_id = s2.id WHERE si2.item_type = 'product' AND DATE(s2.transaction_date) BETWEEN :start_date AND :end_date AND s2.transaction_status = 'completed') * 100, 2) as percentage
                     FROM sale_items si
                     JOIN products p ON si.product_id = p.id
                     LEFT JOIN product_categories pc ON p.category_id = pc.id
                     JOIN sales s ON si.sale_id = s.id
                     WHERE si.item_type = 'product'
                     AND DATE(s.transaction_date) BETWEEN :start_date AND :end_date
                     AND s.transaction_status = 'completed'
                     GROUP BY p.category_id
                     ORDER BY revenue DESC";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':start_date', $startDate);
            $stmt->bindParam(':end_date', $endDate);
            $stmt->execute();
            
            $data = $stmt->fetchAll();
            
            Response::success($data);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch category analysis: " . $e->getMessage());
        }
    }

    // ==========================================
    // CASHIER PERFORMANCE REPORTS
    // ==========================================

    // Cashier performance
    public function getCashierPerformance() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $startDate = $_GET['start_date'] ?? date('Y-m-d', strtotime('-30 days'));
            $endDate = $_GET['end_date'] ?? date('Y-m-d');
            
            $query = "SELECT 
                        u.id,
                        u.full_name as cashier_name,
                        COUNT(*) as transactions,
                        SUM(s.total_amount) as total_sales,
                        AVG(s.total_amount) as avg_transaction,
                        COUNT(DISTINCT s.customer_id) as unique_customers,
                        COUNT(DISTINCT DATE(s.transaction_date)) as days_worked
                     FROM sales s
                     JOIN users u ON s.cashier_id = u.id
                     WHERE DATE(s.transaction_date) BETWEEN :start_date AND :end_date
                     AND s.transaction_status = 'completed'
                     GROUP BY s.cashier_id
                     ORDER BY total_sales DESC";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':start_date', $startDate);
            $stmt->bindParam(':end_date', $endDate);
            $stmt->execute();
            
            $data = $stmt->fetchAll();
            
            Response::success($data);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch cashier performance: " . $e->getMessage());
        }
    }

    // ==========================================
    // LOYALTY REPORTS
    // ==========================================

    // Loyalty metrics
    public function getLoyaltyMetrics() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $query = "SELECT 
                        COUNT(*) as total_customers,
                        COUNT(DISTINCT lc.id) as active_cards,
                        SUM(lc.current_points) as total_points_issued,
                        AVG(lc.current_points) as avg_points_per_customer,
                        (SELECT COUNT(DISTINCT customer_id) FROM loyalty_points_transactions 
                         WHERE transaction_type = 'redeem' AND DATE(transaction_date) >= DATE_SUB(NOW(), INTERVAL 30 DAY)) as customers_redeemed_30d
                     FROM customers c
                     LEFT JOIN loyalty_cards lc ON c.id = lc.customer_id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            
            $metrics = $stmt->fetch();
            
            Response::success($metrics);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch loyalty metrics: " . $e->getMessage());
        }
    }

    // Loyalty tier distribution
    public function getLoyaltyTierDistribution() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $query = "SELECT 
                        lt.tier_name,
                        COUNT(lc.id) as card_count,
                        ROUND(COUNT(lc.id) / (SELECT COUNT(*) FROM loyalty_cards) * 100, 2) as percentage,
                        AVG(lc.current_points) as avg_points,
                        SUM(lc.current_points) as total_points
                     FROM loyalty_tiers lt
                     LEFT JOIN loyalty_cards lc ON lc.loyalty_tier_id = lt.id
                     GROUP BY lt.id
                     ORDER BY lt.minimum_points ASC";
            
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            
            $data = $stmt->fetchAll();
            
            Response::success($data);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch tier distribution: " . $e->getMessage());
        }
    }

    // ==========================================
    // VOUCHER REPORTS
    // ==========================================

    // Voucher redemption analysis
    public function getVoucherAnalysis() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $startDate = $_GET['start_date'] ?? date('Y-m-d', strtotime('-30 days'));
            $endDate = $_GET['end_date'] ?? date('Y-m-d');
            
            $query = "SELECT 
                        vc.voucher_code,
                        vc.voucher_name,
                        vc.voucher_type,
                        vc.total_issued,
                        vc.total_redeemed,
                        ROUND(vc.total_redeemed / NULLIF(vc.total_issued, 0) * 100, 2) as redemption_rate,
                        SUM(vr.discount_amount) as total_discount_given,
                        COUNT(DISTINCT vr.customer_id) as unique_customers
                     FROM voucher_cards vc
                     LEFT JOIN voucher_redemptions vr ON vc.id = vr.voucher_id 
                     AND DATE(vr.redemption_date) BETWEEN :start_date AND :end_date
                     GROUP BY vc.id
                     ORDER BY vc.total_redeemed DESC";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':start_date', $startDate);
            $stmt->bindParam(':end_date', $endDate);
            $stmt->execute();
            
            $data = $stmt->fetchAll();
            
            Response::success($data);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch voucher analysis: " . $e->getMessage());
        }
    }

    // ==========================================
    // INVENTORY REPORTS
    // ==========================================

    // Fuel inventory status
    public function getFuelInventoryStatus() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $query = "SELECT 
                        ft.fuel_name,
                        fi.current_stock_liters,
                        fi.minimum_stock_level,
                        fi.maximum_stock_level,
                        fi.purchase_price_per_liter,
                        fi.selling_price_per_liter,
                        ROUND(fi.current_stock_liters * fi.purchase_price_per_liter, 2) as inventory_value,
                        CASE 
                            WHEN fi.current_stock_liters < fi.minimum_stock_level THEN 'Critical'
                            WHEN fi.current_stock_liters < fi.minimum_stock_level * 1.5 THEN 'Low'
                            WHEN fi.current_stock_liters > fi.maximum_stock_level THEN 'Overstocked'
                            ELSE 'Optimal'
                        END as status
                     FROM fuel_inventory fi
                     JOIN fuel_types ft ON fi.fuel_type_id = ft.id
                     WHERE fi.branch_id = 1
                     ORDER BY status DESC";
            
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            
            $data = $stmt->fetchAll();
            
            Response::success($data);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch fuel inventory: " . $e->getMessage());
        }
    }

    // Product inventory status
    public function getProductInventoryStatus() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $query = "SELECT 
                        p.product_name,
                        pc.category_name,
                        pi.available_quantity,
                        p.reorder_level,
                        p.purchase_price,
                        p.selling_price,
                        ROUND(pi.available_quantity * p.purchase_price, 2) as inventory_value,
                        CASE 
                            WHEN pi.available_quantity = 0 THEN 'Out of Stock'
                            WHEN pi.available_quantity < p.reorder_level THEN 'Reorder'
                            ELSE 'In Stock'
                        END as status
                     FROM product_inventory pi
                     JOIN products p ON pi.product_id = p.id
                     LEFT JOIN product_categories pc ON p.category_id = pc.id
                     WHERE pi.branch_id = 1
                     ORDER BY pi.available_quantity ASC";
            
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            
            $data = $stmt->fetchAll();
            
            Response::success($data);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch product inventory: " . $e->getMessage());
        }
    }

    // ==========================================
    // PROFITABILITY REPORTS
    // ==========================================

    // Profit and loss summary
    public function getProfitAndLossSummary() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $startDate = $_GET['start_date'] ?? date('Y-m-d', strtotime('-30 days'));
            $endDate = $_GET['end_date'] ?? date('Y-m-d');
            
            $query = "SELECT 
                        SUM(s.total_amount) as total_revenue,
                        SUM(s.discount_amount) as total_discounts,
                        SUM(s.total_amount - s.discount_amount) as net_revenue,
                        ROUND(AVG(s.total_amount - s.discount_amount), 2) as avg_profit_per_transaction,
                        COUNT(*) as transactions,
                        COUNT(DISTINCT DATE(s.transaction_date)) as days_of_sales
                     FROM sales s
                     WHERE DATE(s.transaction_date) BETWEEN :start_date AND :end_date
                     AND s.transaction_status = 'completed'";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':start_date', $startDate);
            $stmt->bindParam(':end_date', $endDate);
            $stmt->execute();
            
            $data = $stmt->fetch();
            
            Response::success($data);
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch profit and loss: " . $e->getMessage());
        }
    }
}
?>
