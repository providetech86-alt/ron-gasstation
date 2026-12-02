<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class FuelDeliveryController {
    private $conn;
    private $db;

    public function __construct() {
        $this->db = new Database();
        $this->conn = $this->db->getConnection();
    }

    // Get all fuel deliveries
    public function getDeliveries() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $user = Auth::getCurrentUser();
            $branchId = $user['branch_id'];
            
            $query = "SELECT 
                        fd.*,
                        ft.fuel_name,
                        u.full_name as received_by_name
                     FROM fuel_deliveries fd
                     INNER JOIN fuel_types ft ON fd.fuel_type_id = ft.id
                     LEFT JOIN users u ON fd.received_by = u.id
                     WHERE fd.branch_id = :branch_id
                     ORDER BY fd.delivery_date DESC, fd.created_at DESC
                     LIMIT 100";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->execute();
            
            $deliveries = $stmt->fetchAll();
            
            Response::success($deliveries);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch deliveries: " . $e->getMessage());
        }
    }

    // Get single delivery
    public function getDelivery($id) {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $query = "SELECT 
                        fd.*,
                        ft.fuel_name,
                        ft.fuel_code,
                        u.full_name as received_by_name
                     FROM fuel_deliveries fd
                     INNER JOIN fuel_types ft ON fd.fuel_type_id = ft.id
                     LEFT JOIN users u ON fd.received_by = u.id
                     WHERE fd.id = :id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            $delivery = $stmt->fetch();
            
            if (!$delivery) {
                Response::notFound("Delivery not found");
            }
            
            Response::success($delivery);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch delivery: " . $e->getMessage());
        }
    }

    // Create fuel delivery
    public function createDelivery() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        // Validation
        $required = ['fuel_type_id', 'supplier_name', 'delivered_liters', 'cost_per_liter', 'delivery_date'];
        foreach ($required as $field) {
            if (!isset($data[$field]) || empty($data[$field])) {
                Response::error("Field {$field} is required");
            }
        }
        
        try {
            $this->conn->beginTransaction();
            
            $user = Auth::getCurrentUser();
            $branchId = $user['branch_id'];
            
            // Generate delivery reference if not provided
            if (empty($data['delivery_reference'])) {
                $data['delivery_reference'] = 'DEL-' . date('Ymd') . '-' . rand(1000, 9999);
            }
            
            // Calculate total cost
            $totalCost = $data['delivered_liters'] * $data['cost_per_liter'];
            
            // Insert delivery record
            $query = "INSERT INTO fuel_deliveries (
                        branch_id, fuel_type_id, delivery_reference, supplier_name,
                        delivered_liters, cost_per_liter, total_delivery_cost,
                        delivery_date, received_by, delivery_notes
                      ) VALUES (
                        :branch_id, :fuel_type_id, :delivery_reference, :supplier_name,
                        :delivered_liters, :cost_per_liter, :total_cost,
                        :delivery_date, :received_by, :delivery_notes
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->bindParam(':fuel_type_id', $data['fuel_type_id']);
            $stmt->bindParam(':delivery_reference', $data['delivery_reference']);
            $stmt->bindParam(':supplier_name', $data['supplier_name']);
            $stmt->bindParam(':delivered_liters', $data['delivered_liters']);
            $stmt->bindParam(':cost_per_liter', $data['cost_per_liter']);
            $stmt->bindParam(':total_cost', $totalCost);
            $stmt->bindParam(':delivery_date', $data['delivery_date']);
            $userId = $user['id'];
            $stmt->bindParam(':received_by', $userId);
            $deliveryNotes = $data['delivery_notes'] ?? null;
            $stmt->bindParam(':delivery_notes', $deliveryNotes);
            $stmt->execute();
            
            $deliveryId = $this->conn->lastInsertId();
            
            // Update fuel inventory
            $query = "SELECT current_stock_liters FROM fuel_inventory 
                     WHERE branch_id = :branch_id AND fuel_type_id = :fuel_type_id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->bindParam(':fuel_type_id', $data['fuel_type_id']);
            $stmt->execute();
            $inventory = $stmt->fetch();
            
            if (!$inventory) {
                Response::error("Fuel inventory not found for this branch");
            }
            
            $previousStock = $inventory['current_stock_liters'];
            $newStock = $previousStock + $data['delivered_liters'];
            
            $query = "UPDATE fuel_inventory 
                     SET current_stock_liters = :new_stock,
                         purchase_price_per_liter = :cost_per_liter
                     WHERE branch_id = :branch_id AND fuel_type_id = :fuel_type_id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':new_stock', $newStock);
            $stmt->bindParam(':cost_per_liter', $data['cost_per_liter']);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->bindParam(':fuel_type_id', $data['fuel_type_id']);
            $stmt->execute();
            
            // Record stock movement
            $query = "INSERT INTO fuel_stock_movements (
                        branch_id, fuel_type_id, movement_type, liters,
                        previous_stock, new_stock, reference_number, notes, created_by
                      ) VALUES (
                        :branch_id, :fuel_type_id, 'delivery', :liters,
                        :previous_stock, :new_stock, :reference, :notes, :user_id
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->bindParam(':fuel_type_id', $data['fuel_type_id']);
            $stmt->bindParam(':liters', $data['delivered_liters']);
            $stmt->bindParam(':previous_stock', $previousStock);
            $stmt->bindParam(':new_stock', $newStock);
            $stmt->bindParam(':reference', $data['delivery_reference']);
            $notes = "Fuel delivery from " . $data['supplier_name'];
            $stmt->bindParam(':notes', $notes);
            $stmt->bindParam(':user_id', $userId);
            $stmt->execute();
            
            $this->conn->commit();
            
            Response::success([
                'id' => $deliveryId,
                'previous_stock' => $previousStock,
                'delivered' => $data['delivered_liters'],
                'new_stock' => $newStock
            ], "Delivery recorded successfully", 201);
            
        } catch (PDOException $e) {
            $this->conn->rollBack();
            Response::serverError("Failed to record delivery: " . $e->getMessage());
        }
    }

    // Update delivery
    public function updateDelivery($id) {
        Auth::checkRole(['Administrator', 'Manager']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        try {
            $totalCost = $data['delivered_liters'] * $data['cost_per_liter'];
            
            $query = "UPDATE fuel_deliveries SET 
                        supplier_name = :supplier_name,
                        delivered_liters = :delivered_liters,
                        cost_per_liter = :cost_per_liter,
                        total_delivery_cost = :total_cost,
                        delivery_date = :delivery_date,
                        delivery_notes = :delivery_notes
                     WHERE id = :id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':supplier_name', $data['supplier_name']);
            $stmt->bindParam(':delivered_liters', $data['delivered_liters']);
            $stmt->bindParam(':cost_per_liter', $data['cost_per_liter']);
            $stmt->bindParam(':total_cost', $totalCost);
            $stmt->bindParam(':delivery_date', $data['delivery_date']);
            $deliveryNotes = $data['delivery_notes'] ?? null;
            $stmt->bindParam(':delivery_notes', $deliveryNotes);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            Response::success(null, "Delivery updated successfully");
            
        } catch (PDOException $e) {
            Response::serverError("Failed to update delivery: " . $e->getMessage());
        }
    }
}
?>
