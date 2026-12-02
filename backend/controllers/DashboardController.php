<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class DashboardController {
    private $conn;
    private $db;

    public function __construct() {
        $this->db = new Database();
        $this->conn = $this->db->getConnection();
    }

    public function getStats() {
        Auth::validate();
        
        $dateFilter = $_GET['date_filter'] ?? 'today';
        $startDate = $_GET['start_date'] ?? null;
        $endDate = $_GET['end_date'] ?? null;

        $dateCondition = $this->getDateCondition($dateFilter, $startDate, $endDate);

        try {
            $stats = [
                'sales' => $this->getSalesStats($dateCondition),
                'fuel' => $this->getFuelStats($dateCondition),
                'loyalty' => $this->getLoyaltyStats($dateCondition),
                'vouchers' => $this->getVoucherStats($dateCondition),
                'inventory' => $this->getInventoryStats()
            ];

            Response::success($stats);

        } catch (PDOException $e) {
            Response::serverError("Failed to fetch dashboard stats: " . $e->getMessage());
        }
    }

    public function getChartData() {
        Auth::validate();
        
        $chartType = $_GET['type'] ?? 'daily_sales';

        try {
            $data = [];

            switch ($chartType) {
                case 'daily_sales':
                    $data = $this->getDailySalesChart();
                    break;
                case 'weekly_sales':
                    $data = $this->getWeeklySalesChart();
                    break;
                case 'fuel_sales_by_type':
                    $data = $this->getFuelSalesByType();
                    break;
                case 'payment_methods':
                    $data = $this->getPaymentMethodsChart();
                    break;
                case 'cashier_performance':
                    $data = $this->getCashierPerformance();
                    break;
            }

            Response::success($data);

        } catch (PDOException $e) {
            Response::serverError("Failed to fetch chart data: " . $e->getMessage());
        }
    }

    public function getRecentActivities() {
        Auth::validate();
        
        $limit = $_GET['limit'] ?? 10;

        try {
            $activities = [];

            // Recent transactions
            $query = "SELECT s.transaction_number, s.total_amount, s.transaction_date, 
                     u.full_name as cashier_name, c.full_name as customer_name
                     FROM sales s
                     LEFT JOIN users u ON s.cashier_id = u.id
                     LEFT JOIN customers c ON s.customer_id = c.id
                     WHERE s.transaction_status = 'completed'
                     ORDER BY s.transaction_date DESC
                     LIMIT :limit";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
            $stmt->execute();

            $activities['recent_transactions'] = $stmt->fetchAll();

            // Recent loyalty registrations
            $query = "SELECT lc.card_number, c.full_name, lc.registration_date
                     FROM loyalty_cards lc
                     INNER JOIN customers c ON lc.customer_id = c.id
                     ORDER BY lc.registration_date DESC
                     LIMIT :limit";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
            $stmt->execute();

            $activities['recent_loyalty_cards'] = $stmt->fetchAll();

            Response::success($activities);

        } catch (PDOException $e) {
            Response::serverError("Failed to fetch recent activities: " . $e->getMessage());
        }
    }

    private function getSalesStats($dateCondition) {
        $query = "SELECT 
                 COUNT(*) as total_transactions,
                 COALESCE(SUM(total_amount), 0) as total_sales,
                 COALESCE(SUM(CASE WHEN transaction_type IN ('fuel_only', 'mixed') THEN total_amount ELSE 0 END), 0) as total_fuel_sales,
                 COALESCE(SUM(CASE WHEN transaction_type IN ('product_only', 'mixed') THEN total_amount ELSE 0 END), 0) as total_product_sales,
                 COALESCE(AVG(total_amount), 0) as average_transaction_value
                 FROM sales
                 WHERE transaction_status = 'completed' $dateCondition";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetch();
    }

    private function getFuelStats($dateCondition) {
        $query = "SELECT 
                 COALESCE(SUM(si.quantity), 0) as total_liters_sold
                 FROM sale_items si
                 INNER JOIN sales s ON si.sale_id = s.id
                 WHERE si.item_type = 'fuel' 
                 AND s.transaction_status = 'completed' $dateCondition";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        $result = $stmt->fetch();

        // Get current fuel inventory
        $invQuery = "SELECT 
                     COUNT(*) as total_fuel_types,
                     COALESCE(SUM(current_stock_liters), 0) as total_stock_liters
                     FROM fuel_inventory";
        
        $invStmt = $this->conn->prepare($invQuery);
        $invStmt->execute();
        $inventory = $invStmt->fetch();

        return array_merge($result, $inventory);
    }

    private function getLoyaltyStats($dateCondition) {
        $query = "SELECT 
                 COUNT(DISTINCT lc.id) as active_members,
                 COALESCE(SUM(lc.available_points), 0) as total_points_available,
                 COALESCE(SUM(CASE WHEN lpt.transaction_type = 'earned' THEN lpt.points ELSE 0 END), 0) as points_earned,
                 COALESCE(SUM(CASE WHEN lpt.transaction_type = 'redeemed' THEN lpt.points ELSE 0 END), 0) as points_redeemed
                 FROM loyalty_cards lc
                 LEFT JOIN loyalty_points_transactions lpt ON lc.id = lpt.loyalty_card_id $dateCondition";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetch();
    }

    private function getVoucherStats($dateCondition) {
        $query = "SELECT 
                 COUNT(*) as total_vouchers_redeemed,
                 COALESCE(SUM(discount_amount), 0) as total_discount_given
                 FROM voucher_redemptions
                 WHERE 1=1 $dateCondition";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetch();
    }

    private function getInventoryStats() {
        // Low stock fuel alerts
        $fuelQuery = "SELECT COUNT(*) as low_stock_fuel
                     FROM fuel_inventory
                     WHERE current_stock_liters < minimum_stock_level";
        
        $fuelStmt = $this->conn->prepare($fuelQuery);
        $fuelStmt->execute();
        $fuel = $fuelStmt->fetch();

        // Low stock products
        $productQuery = "SELECT COUNT(*) as low_stock_products
                        FROM product_inventory pi
                        INNER JOIN products p ON pi.product_id = p.id
                        WHERE pi.available_quantity < p.reorder_level";
        
        $productStmt = $this->conn->prepare($productQuery);
        $productStmt->execute();
        $product = $productStmt->fetch();

        return array_merge($fuel, $product);
    }

    private function getDailySalesChart() {
        $query = "SELECT DATE(transaction_date) as date, 
                 COALESCE(SUM(total_amount), 0) as total_sales
                 FROM sales
                 WHERE transaction_status = 'completed'
                 AND transaction_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
                 GROUP BY DATE(transaction_date)
                 ORDER BY date ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    private function getWeeklySalesChart() {
        $query = "SELECT WEEK(transaction_date) as week, 
                 YEAR(transaction_date) as year,
                 COALESCE(SUM(total_amount), 0) as total_sales
                 FROM sales
                 WHERE transaction_status = 'completed'
                 AND transaction_date >= DATE_SUB(CURDATE(), INTERVAL 12 WEEK)
                 GROUP BY YEAR(transaction_date), WEEK(transaction_date)
                 ORDER BY year ASC, week ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    private function getFuelSalesByType() {
        $query = "SELECT ft.fuel_name, 
                 COALESCE(SUM(si.quantity), 0) as total_liters,
                 COALESCE(SUM(si.total), 0) as total_sales
                 FROM fuel_types ft
                 LEFT JOIN sale_items si ON ft.id = si.fuel_type_id AND si.item_type = 'fuel'
                 LEFT JOIN sales s ON si.sale_id = s.id AND s.transaction_status = 'completed'
                 WHERE ft.status = 'active'
                 GROUP BY ft.id, ft.fuel_name";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    private function getPaymentMethodsChart() {
        $query = "SELECT payment_method, 
                 COUNT(*) as transaction_count,
                 COALESCE(SUM(total_amount), 0) as total_amount
                 FROM sales
                 WHERE transaction_status = 'completed'
                 AND transaction_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                 GROUP BY payment_method";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    private function getCashierPerformance() {
        $query = "SELECT u.full_name as cashier_name,
                 COUNT(s.id) as transaction_count,
                 COALESCE(SUM(s.total_amount), 0) as total_sales
                 FROM users u
                 INNER JOIN sales s ON u.id = s.cashier_id
                 WHERE s.transaction_status = 'completed'
                 AND s.transaction_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                 GROUP BY u.id, u.full_name
                 ORDER BY total_sales DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    private function getDateCondition($filter, $startDate = null, $endDate = null) {
        switch ($filter) {
            case 'today':
                return "AND DATE(transaction_date) = CURDATE()";
            case 'yesterday':
                return "AND DATE(transaction_date) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)";
            case 'this_week':
                return "AND WEEK(transaction_date) = WEEK(CURDATE()) AND YEAR(transaction_date) = YEAR(CURDATE())";
            case 'this_month':
                return "AND MONTH(transaction_date) = MONTH(CURDATE()) AND YEAR(transaction_date) = YEAR(CURDATE())";
            case 'custom':
                if ($startDate && $endDate) {
                    return "AND DATE(transaction_date) BETWEEN '$startDate' AND '$endDate'";
                }
                return "";
            default:
                return "";
        }
    }
}
?>
