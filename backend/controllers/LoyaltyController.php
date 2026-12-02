<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class LoyaltyController {
    private $conn;
    private $db;

    public function __construct() {
        $this->db = new Database();
        $this->conn = $this->db->getConnection();
    }

    // Get all loyalty tiers
    public function getLoyaltyTiers() {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            // Check if loyalty_tiers table exists
            $checkTable = "SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA='gasoline_station_db' AND TABLE_NAME='loyalty_tiers'";
            $stmt = $this->conn->prepare($checkTable);
            $stmt->execute();
            $tableExists = $stmt->rowCount() > 0;
            
            if (!$tableExists) {
                // Return default tiers if table doesn't exist
                Response::success([
                    ['id' => 1, 'tier_name' => 'Bronze', 'minimum_points' => 0, 'maximum_points' => 999],
                    ['id' => 2, 'tier_name' => 'Silver', 'minimum_points' => 1000, 'maximum_points' => 4999],
                    ['id' => 3, 'tier_name' => 'Gold', 'minimum_points' => 5000, 'maximum_points' => 9999],
                    ['id' => 4, 'tier_name' => 'Platinum', 'minimum_points' => 10000, 'maximum_points' => NULL]
                ]);
                return;
            }
            
            $query = "SELECT * FROM loyalty_tiers ORDER BY minimum_points ASC";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            
            $tiers = $stmt->fetchAll();
            
            Response::success($tiers);
            
        } catch (PDOException $e) {
            // Return default tiers if any error occurs
            Response::success([
                ['id' => 1, 'tier_name' => 'Bronze', 'minimum_points' => 0, 'maximum_points' => 999],
                ['id' => 2, 'tier_name' => 'Silver', 'minimum_points' => 1000, 'maximum_points' => 4999],
                ['id' => 3, 'tier_name' => 'Gold', 'minimum_points' => 5000, 'maximum_points' => 9999],
                ['id' => 4, 'tier_name' => 'Platinum', 'minimum_points' => 10000, 'maximum_points' => NULL]
            ]);
        }
    }

    // Get all loyalty cards
    public function getLoyaltyCards() {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            $search = $_GET['search'] ?? '';
            $status = $_GET['status'] ?? '';
            
            // Query using ONLY columns that exist in current schema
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
                        lc.expiration_date,
                        c.full_name,
                        c.contact_number,
                        c.email
                     FROM loyalty_cards lc
                     INNER JOIN customers c ON lc.customer_id = c.id
                     WHERE 1=1";
            
            if (!empty($search)) {
                $query .= " AND (c.full_name LIKE :search 
                                 OR c.contact_number LIKE :search 
                                 OR lc.card_number LIKE :search
                                 OR c.email LIKE :search)";
            }
            
            if (!empty($status)) {
                $query .= " AND lc.membership_status = :status";
            }
            
            $query .= " ORDER BY lc.registration_date DESC";
            
            $stmt = $this->conn->prepare($query);
            
            if (!empty($search)) {
                $searchParam = "%{$search}%";
                $stmt->bindParam(':search', $searchParam);
            }
            
            if (!empty($status)) {
                $stmt->bindParam(':status', $status);
            }
            
            $stmt->execute();
            
            $cards = $stmt->fetchAll();
            
            // Transform data for frontend compatibility - split full_name here
            $cards = array_map(function($card) {
                // Split customer name into first and last
                $names = explode(' ', trim($card['full_name']), 2);
                $firstName = $names[0] ?? '';
                $lastName = $names[1] ?? '';
                
                return [
                    'id' => $card['id'],
                    'customer_id' => $card['customer_id'],
                    'card_number' => $card['card_number'],
                    'full_name' => $card['full_name'],
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'phone_number' => $card['contact_number'],
                    'contact_number' => $card['contact_number'],
                    'email' => $card['email'],
                    'available_points' => $card['available_points'],
                    'total_points_earned' => $card['total_points_earned'],
                    'total_points_redeemed' => $card['total_points_redeemed'],
                    'membership_status' => $card['membership_status'],
                    'registration_date' => $card['registration_date'],
                    'expiration_date' => $card['expiration_date'],
                    'qr_code' => $card['qr_code'] ?? null
                ];
            }, $cards);
            
            Response::success($cards);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch loyalty cards: " . $e->getMessage());
        }
    }

    // Issue new loyalty card
    public function issueCard() {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['customer_id'])) {
            Response::error("Customer ID is required");
            return;
        }
        
        try {
            $this->conn->beginTransaction();
            
            // Generate card number
            $cardNumber = 'LOYAL-' . date('Ymd') . '-' . rand(100000, 999999);
            
            // Insert loyalty card using existing schema columns only
            $query = "INSERT INTO loyalty_cards (
                        customer_id, card_number, 
                        available_points, total_points_earned, total_points_redeemed,
                        membership_status, registration_date, expiration_date
                      ) VALUES (
                        :customer_id, :card_number, 
                        0, 0, 0,
                        'active', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 5 YEAR)
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':customer_id', $data['customer_id']);
            $stmt->bindParam(':card_number', $cardNumber);
            $stmt->execute();
            
            $cardId = $this->conn->lastInsertId();
            
            $this->conn->commit();
            
            Response::success(['id' => $cardId, 'card_number' => $cardNumber], 
                            "Loyalty card issued successfully", 201);
            
        } catch (PDOException $e) {
            $this->conn->rollBack();
            Response::serverError("Failed to issue loyalty card: " . $e->getMessage());
        }
    }

    // Add points to loyalty card
    public function addPoints() {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['loyalty_card_id']) || !isset($data['points'])) {
            Response::error("Card ID and points are required");
            return;
        }
        
        try {
            $this->conn->beginTransaction();
            
            // Get current card info
            $query = "SELECT available_points, total_points_earned FROM loyalty_cards WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $data['loyalty_card_id']);
            $stmt->execute();
            $card = $stmt->fetch();
            
            if (!$card) {
                Response::notFound("Loyalty card not found");
                return;
            }
            
            $previousPoints = $card['available_points'];
            $newPoints = $previousPoints + $data['points'];
            $newTotalEarned = $card['total_points_earned'] + $data['points'];
            
            // Update card points
            $query = "UPDATE loyalty_cards 
                     SET available_points = :points, total_points_earned = :earned
                     WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':points', $newPoints);
            $stmt->bindParam(':earned', $newTotalEarned);
            $stmt->bindParam(':id', $data['loyalty_card_id']);
            $stmt->execute();
            
            // Record transaction
            $query = "INSERT INTO loyalty_points_transactions (
                        loyalty_card_id, transaction_type, points, 
                        previous_balance, new_balance, transaction_date, notes
                      ) VALUES (
                        :card_id, :type, :points, :prev, :new, NOW(), :notes
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':card_id', $data['loyalty_card_id']);
            $type = 'earned';
            $stmt->bindParam(':type', $type);
            $stmt->bindParam(':points', $data['points']);
            $stmt->bindParam(':prev', $previousPoints);
            $stmt->bindParam(':new', $newPoints);
            $notes = $data['notes'] ?? 'Points earned from purchase';
            $stmt->bindParam(':notes', $notes);
            $stmt->execute();
            
            $this->conn->commit();
            
            Response::success([
                'previous_points' => $previousPoints,
                'points_added' => $data['points'],
                'new_points' => $newPoints
            ], "Points added successfully");
            
        } catch (PDOException $e) {
            $this->conn->rollBack();
            Response::serverError("Failed to add points: " . $e->getMessage());
        }
    }

    // Redeem points
    public function redeemPoints() {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['loyalty_card_id']) || !isset($data['points'])) {
            Response::error("Card ID and points are required");
            return;
        }
        
        try {
            $this->conn->beginTransaction();
            
            // Get current card info
            $query = "SELECT available_points, total_points_redeemed FROM loyalty_cards WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $data['loyalty_card_id']);
            $stmt->execute();
            $card = $stmt->fetch();
            
            if (!$card) {
                Response::notFound("Loyalty card not found");
                return;
            }
            
            if ($card['available_points'] < $data['points']) {
                Response::error("Insufficient loyalty points");
                return;
            }
            
            $previousPoints = $card['available_points'];
            $newPoints = $previousPoints - $data['points'];
            $newTotalRedeemed = $card['total_points_redeemed'] + $data['points'];
            
            // Update card points
            $query = "UPDATE loyalty_cards 
                     SET available_points = :points, total_points_redeemed = :redeemed
                     WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':points', $newPoints);
            $stmt->bindParam(':redeemed', $newTotalRedeemed);
            $stmt->bindParam(':id', $data['loyalty_card_id']);
            $stmt->execute();
            
            // Record transaction
            $query = "INSERT INTO loyalty_points_transactions (
                        loyalty_card_id, transaction_type, points, 
                        previous_balance, new_balance, transaction_date, notes
                      ) VALUES (
                        :card_id, :type, :points, :prev, :new, NOW(), :notes
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':card_id', $data['loyalty_card_id']);
            $type = 'redeemed';
            $stmt->bindParam(':type', $type);
            $stmt->bindParam(':points', $data['points']);
            $stmt->bindParam(':prev', $previousPoints);
            $stmt->bindParam(':new', $newPoints);
            $notes = $data['notes'] ?? 'Points redeemed for discount';
            $stmt->bindParam(':notes', $notes);
            $stmt->execute();
            
            $this->conn->commit();
            
            Response::success([
                'previous_points' => $previousPoints,
                'points_redeemed' => $data['points'],
                'new_points' => $newPoints
            ], "Points redeemed successfully");
            
        } catch (PDOException $e) {
            $this->conn->rollBack();
            Response::serverError("Failed to redeem points: " . $e->getMessage());
        }
    }

    // Get loyalty card details
    public function getCardDetails($cardId) {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            $query = "SELECT 
                        lc.*,
                        c.full_name,
                        c.contact_number,
                        c.email
                     FROM loyalty_cards lc
                     INNER JOIN customers c ON lc.customer_id = c.id
                     WHERE lc.id = :id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $cardId);
            $stmt->execute();
            
            $card = $stmt->fetch();
            
            if (!$card) {
                Response::notFound("Loyalty card not found");
                return;
            }
            
            // Split customer name
            $names = explode(' ', trim($card['full_name']), 2);
            $card['first_name'] = $names[0] ?? '';
            $card['last_name'] = $names[1] ?? '';
            $card['phone_number'] = $card['contact_number'];
            
            Response::success($card);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch card details: " . $e->getMessage());
        }
    }

    // Get loyalty points history
    public function getPointsHistory($cardId) {
        Auth::checkRole(['Administrator', 'Manager', 'Cashier']);
        
        try {
            $limit = $_GET['limit'] ?? 50;
            
            $query = "SELECT * FROM loyalty_points_transactions 
                     WHERE loyalty_card_id = :card_id
                     ORDER BY transaction_date DESC
                     LIMIT :limit";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':card_id', $cardId);
            $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
            $stmt->execute();
            
            $history = $stmt->fetchAll();
            
            Response::success($history);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch points history: " . $e->getMessage());
        }
    }

    // Helper: Check and update tier (simplified - no tier system in current schema)
    private function checkAndUpdateTier($cardId, $currentPoints) {
        try {
            // Current schema doesn't have loyalty_tier_id, so this is a placeholder
            // In future when Phase 4+ schema is implemented, tier logic can be added
            // For now, just log the points milestone
        } catch (PDOException $e) {
            // Silent fail for tier update
        }
    }

    // Get loyalty statistics
    public function getLoyaltyStats() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            // Total active loyalty cards
            $query = "SELECT COUNT(*) as total FROM loyalty_cards WHERE membership_status = 'active'";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $totalCards = $stmt->fetch()['total'];
            
            // Total points issued
            $query = "SELECT SUM(points) as total FROM loyalty_points_transactions 
                     WHERE transaction_type = 'earned'";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $result = $stmt->fetch();
            $totalPointsIssued = $result['total'] ?? 0;
            
            // Total points redeemed
            $query = "SELECT SUM(points) as total FROM loyalty_points_transactions 
                     WHERE transaction_type = 'redeemed'";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $result = $stmt->fetch();
            $totalPointsRedeemed = $result['total'] ?? 0;
            
            // Average points per card
            $query = "SELECT AVG(available_points) as average FROM loyalty_cards 
                     WHERE membership_status = 'active'";
            $stmt = $this->conn->prepare($query);
            $stmt->execute();
            $result = $stmt->fetch();
            $avgPointsPerCard = $result['average'] ?? 0;
            
            Response::success([
                'total_active_cards' => $totalCards,
                'total_points_issued' => $totalPointsIssued,
                'total_points_redeemed' => $totalPointsRedeemed,
                'avg_points_per_card' => number_format($avgPointsPerCard, 0)
            ]);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to get loyalty stats: " . $e->getMessage());
        }
    }
}
?>
