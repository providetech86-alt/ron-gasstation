<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class InventoryController {
    private $conn;
    private $db;

    public function __construct() {
        $this->db = new Database();
        $this->conn = $this->db->getConnection();
    }

    // ==================== FUEL INVENTORY ====================
    
    // Get all fuel inventory
    public function getFuelInventory() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $user = Auth::getCurrentUser();
            $branchId = $user['branch_id'];
            
            $query = "SELECT 
                        fi.id,
                        fi.branch_id,
                        fi.fuel_type_id,
                        ft.fuel_name,
                        ft.fuel_code,
                        fi.current_stock_liters,
                        fi.minimum_stock_level,
                        fi.maximum_stock_level,
                        fi.purchase_price_per_liter,
                        fi.selling_price_per_liter,
                        fi.total_liters_sold,
                        fi.last_stock_update,
                        CASE 
                            WHEN fi.current_stock_liters < fi.minimum_stock_level THEN 'low'
                            WHEN fi.current_stock_liters > fi.maximum_stock_level THEN 'over'
                            ELSE 'normal'
                        END as stock_status
                     FROM fuel_inventory fi
                     INNER JOIN fuel_types ft ON fi.fuel_type_id = ft.id
                     WHERE fi.branch_id = :branch_id
                     ORDER BY ft.fuel_name";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->execute();
            
            $inventory = $stmt->fetchAll();
            
            Response::success($inventory);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch fuel inventory: " . $e->getMessage());
        }
    }

    // Update fuel inventory
    public function updateFuelInventory($id) {
        Auth::checkRole(['Administrator', 'Manager']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        try {
            $query = "UPDATE fuel_inventory SET 
                        minimum_stock_level = :min_level,
                        maximum_stock_level = :max_level,
                        purchase_price_per_liter = :purchase_price,
                        selling_price_per_liter = :selling_price
                     WHERE id = :id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':min_level', $data['minimum_stock_level']);
            $stmt->bindParam(':max_level', $data['maximum_stock_level']);
            $stmt->bindParam(':purchase_price', $data['purchase_price_per_liter']);
            $stmt->bindParam(':selling_price', $data['selling_price_per_liter']);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            // Log audit
            $this->logAudit('update_fuel_inventory', 'fuel_inventory', $id);
            
            Response::success(null, "Fuel inventory updated successfully");
            
        } catch (PDOException $e) {
            Response::serverError("Failed to update fuel inventory: " . $e->getMessage());
        }
    }

    // Record fuel stock adjustment
    public function adjustFuelStock() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['fuel_inventory_id']) || !isset($data['adjustment_liters'])) {
            Response::error("Missing required fields");
        }
        
        try {
            $this->conn->beginTransaction();
            
            // Get current stock
            $query = "SELECT fi.current_stock_liters, fi.branch_id, fi.fuel_type_id 
                     FROM fuel_inventory fi 
                     WHERE fi.id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $data['fuel_inventory_id']);
            $stmt->execute();
            $inventory = $stmt->fetch();
            
            if (!$inventory) {
                Response::notFound("Fuel inventory not found");
            }
            
            $previousStock = $inventory['current_stock_liters'];
            $adjustment = $data['adjustment_liters'];
            $newStock = $previousStock + $adjustment;
            
            if ($newStock < 0) {
                Response::error("Adjustment would result in negative stock");
            }
            
            // Update inventory
            $query = "UPDATE fuel_inventory 
                     SET current_stock_liters = :new_stock 
                     WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':new_stock', $newStock);
            $stmt->bindParam(':id', $data['fuel_inventory_id']);
            $stmt->execute();
            
            // Record movement
            $query = "INSERT INTO fuel_stock_movements (
                        branch_id, fuel_type_id, movement_type, liters,
                        previous_stock, new_stock, notes, created_by
                      ) VALUES (
                        :branch_id, :fuel_id, 'adjustment', :liters,
                        :previous_stock, :new_stock, :notes, :user_id
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $inventory['branch_id']);
            $stmt->bindParam(':fuel_id', $inventory['fuel_type_id']);
            $liters = abs($adjustment);
            $stmt->bindParam(':liters', $liters);
            $stmt->bindParam(':previous_stock', $previousStock);
            $stmt->bindParam(':new_stock', $newStock);
            $notes = $data['notes'] ?? 'Stock adjustment';
            $stmt->bindParam(':notes', $notes);
            $userId = Auth::getCurrentUser()['id'];
            $stmt->bindParam(':user_id', $userId);
            $stmt->execute();
            
            $this->conn->commit();
            
            Response::success([
                'previous_stock' => $previousStock,
                'adjustment' => $adjustment,
                'new_stock' => $newStock
            ], "Stock adjusted successfully");
            
        } catch (PDOException $e) {
            $this->conn->rollBack();
            Response::serverError("Failed to adjust stock: " . $e->getMessage());
        }
    }

    // Get fuel stock movements
    public function getFuelMovements() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $fuelId = $_GET['fuel_type_id'] ?? null;
            $limit = $_GET['limit'] ?? 50;
            
            $query = "SELECT 
                        fsm.*,
                        ft.fuel_name,
                        u.full_name as created_by_name
                     FROM fuel_stock_movements fsm
                     INNER JOIN fuel_types ft ON fsm.fuel_type_id = ft.id
                     LEFT JOIN users u ON fsm.created_by = u.id
                     WHERE 1=1";
            
            if ($fuelId) {
                $query .= " AND fsm.fuel_type_id = :fuel_id";
            }
            
            $query .= " ORDER BY fsm.movement_date DESC LIMIT :limit";
            
            $stmt = $this->conn->prepare($query);
            
            if ($fuelId) {
                $stmt->bindParam(':fuel_id', $fuelId);
            }
            
            $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
            $stmt->execute();
            
            $movements = $stmt->fetchAll();
            
            Response::success($movements);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch fuel movements: " . $e->getMessage());
        }
    }

    // ==================== PRODUCT INVENTORY ====================
    
    // Get all products with inventory
    public function getProductInventory() {
        Auth::checkRole(['Administrator', 'Manager']);
        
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
                        p.purchase_price,
                        p.selling_price,
                        p.reorder_level,
                        p.unit_of_measurement,
                        p.expiration_date,
                        pc.category_name,
                        s.supplier_name,
                        pi.available_quantity,
                        pi.last_stock_update,
                        CASE 
                            WHEN pi.available_quantity <= p.reorder_level THEN 'low'
                            WHEN pi.available_quantity = 0 THEN 'out'
                            ELSE 'normal'
                        END as stock_status
                     FROM products p
                     INNER JOIN product_inventory pi ON p.id = pi.product_id
                     LEFT JOIN product_categories pc ON p.category_id = pc.id
                     LEFT JOIN suppliers s ON p.supplier_id = s.id
                     WHERE pi.branch_id = :branch_id AND p.status = 'active'";
            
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
            
            $inventory = $stmt->fetchAll();
            
            Response::success($inventory);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch product inventory: " . $e->getMessage());
        }
    }

    // Add new product
    public function addProduct() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        // Validation
        $required = ['product_name', 'purchase_price', 'selling_price', 'unit_of_measurement'];
        foreach ($required as $field) {
            if (!isset($data[$field]) || empty($data[$field])) {
                Response::error("Field {$field} is required");
            }
        }
        
        try {
            $this->conn->beginTransaction();
            
            // Generate product code if not provided
            if (empty($data['product_code'])) {
                $data['product_code'] = 'PRD-' . date('Ymd') . '-' . rand(1000, 9999);
            }
            
            // Insert product
            $query = "INSERT INTO products (
                        product_code, barcode, product_name, category_id, supplier_id,
                        purchase_price, selling_price, reorder_level, unit_of_measurement,
                        expiration_date, description, status
                      ) VALUES (
                        :product_code, :barcode, :product_name, :category_id, :supplier_id,
                        :purchase_price, :selling_price, :reorder_level, :unit_of_measurement,
                        :expiration_date, :description, 'active'
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':product_code', $data['product_code']);
            $barcode = $data['barcode'] ?? null;
            $stmt->bindParam(':barcode', $barcode);
            $stmt->bindParam(':product_name', $data['product_name']);
            $categoryId = $data['category_id'] ?? null;
            $stmt->bindParam(':category_id', $categoryId);
            $supplierId = $data['supplier_id'] ?? null;
            $stmt->bindParam(':supplier_id', $supplierId);
            $stmt->bindParam(':purchase_price', $data['purchase_price']);
            $stmt->bindParam(':selling_price', $data['selling_price']);
            $reorderLevel = $data['reorder_level'] ?? 10;
            $stmt->bindParam(':reorder_level', $reorderLevel);
            $stmt->bindParam(':unit_of_measurement', $data['unit_of_measurement']);
            $expirationDate = $data['expiration_date'] ?? null;
            $stmt->bindParam(':expiration_date', $expirationDate);
            $description = $data['description'] ?? null;
            $stmt->bindParam(':description', $description);
            $stmt->execute();
            
            $productId = $this->conn->lastInsertId();
            
            // Create inventory record for branch
            $user = Auth::getCurrentUser();
            $branchId = $user['branch_id'];
            
            $query = "INSERT INTO product_inventory (branch_id, product_id, available_quantity) 
                     VALUES (:branch_id, :product_id, 0)";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->bindParam(':product_id', $productId);
            $stmt->execute();
            
            $this->conn->commit();
            
            Response::success(['id' => $productId], "Product added successfully", 201);
            
        } catch (PDOException $e) {
            $this->conn->rollBack();
            Response::serverError("Failed to add product: " . $e->getMessage());
        }
    }

    // Update product
    public function updateProduct($id) {
        Auth::checkRole(['Administrator', 'Manager']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        try {
            $query = "UPDATE products SET 
                        product_name = :product_name,
                        barcode = :barcode,
                        category_id = :category_id,
                        supplier_id = :supplier_id,
                        purchase_price = :purchase_price,
                        selling_price = :selling_price,
                        reorder_level = :reorder_level,
                        unit_of_measurement = :unit_of_measurement,
                        expiration_date = :expiration_date,
                        description = :description
                     WHERE id = :id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':product_name', $data['product_name']);
            $barcode = $data['barcode'] ?? null;
            $stmt->bindParam(':barcode', $barcode);
            $categoryId = $data['category_id'] ?? null;
            $stmt->bindParam(':category_id', $categoryId);
            $supplierId = $data['supplier_id'] ?? null;
            $stmt->bindParam(':supplier_id', $supplierId);
            $stmt->bindParam(':purchase_price', $data['purchase_price']);
            $stmt->bindParam(':selling_price', $data['selling_price']);
            $stmt->bindParam(':reorder_level', $data['reorder_level']);
            $stmt->bindParam(':unit_of_measurement', $data['unit_of_measurement']);
            $expirationDate = $data['expiration_date'] ?? null;
            $stmt->bindParam(':expiration_date', $expirationDate);
            $description = $data['description'] ?? null;
            $stmt->bindParam(':description', $description);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            Response::success(null, "Product updated successfully");
            
        } catch (PDOException $e) {
            Response::serverError("Failed to update product: " . $e->getMessage());
        }
    }

    // Record stock in
    public function stockIn() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['product_id']) || !isset($data['quantity'])) {
            Response::error("Missing required fields");
        }
        
        try {
            $this->conn->beginTransaction();
            
            $user = Auth::getCurrentUser();
            $branchId = $user['branch_id'];
            
            // Get current stock
            $query = "SELECT available_quantity FROM product_inventory 
                     WHERE branch_id = :branch_id AND product_id = :product_id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->bindParam(':product_id', $data['product_id']);
            $stmt->execute();
            $inventory = $stmt->fetch();
            
            if (!$inventory) {
                Response::notFound("Product inventory not found");
            }
            
            $previousStock = $inventory['available_quantity'];
            $newStock = $previousStock + $data['quantity'];
            
            // Update inventory
            $query = "UPDATE product_inventory 
                     SET available_quantity = :new_stock 
                     WHERE branch_id = :branch_id AND product_id = :product_id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':new_stock', $newStock);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->bindParam(':product_id', $data['product_id']);
            $stmt->execute();
            
            // Record movement
            $query = "INSERT INTO product_stock_movements (
                        branch_id, product_id, movement_type, quantity,
                        previous_stock, new_stock, reference_number, notes, created_by
                      ) VALUES (
                        :branch_id, :product_id, 'stock_in', :quantity,
                        :previous_stock, :new_stock, :reference, :notes, :user_id
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->bindParam(':product_id', $data['product_id']);
            $stmt->bindParam(':quantity', $data['quantity']);
            $stmt->bindParam(':previous_stock', $previousStock);
            $stmt->bindParam(':new_stock', $newStock);
            $reference = $data['reference_number'] ?? null;
            $stmt->bindParam(':reference', $reference);
            $notes = $data['notes'] ?? 'Stock in';
            $stmt->bindParam(':notes', $notes);
            $userId = Auth::getCurrentUser()['id'];
            $stmt->bindParam(':user_id', $userId);
            $stmt->execute();
            
            $this->conn->commit();
            
            Response::success([
                'previous_stock' => $previousStock,
                'quantity_added' => $data['quantity'],
                'new_stock' => $newStock
            ], "Stock added successfully");
            
        } catch (PDOException $e) {
            $this->conn->rollBack();
            Response::serverError("Failed to add stock: " . $e->getMessage());
        }
    }

    // Get product stock movements
    public function getProductMovements() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $productId = $_GET['product_id'] ?? null;
            $limit = $_GET['limit'] ?? 50;
            
            $query = "SELECT 
                        psm.*,
                        p.product_name,
                        u.full_name as created_by_name
                     FROM product_stock_movements psm
                     INNER JOIN products p ON psm.product_id = p.id
                     LEFT JOIN users u ON psm.created_by = u.id
                     WHERE 1=1";
            
            if ($productId) {
                $query .= " AND psm.product_id = :product_id";
            }
            
            $query .= " ORDER BY psm.movement_date DESC LIMIT :limit";
            
            $stmt = $this->conn->prepare($query);
            
            if ($productId) {
                $stmt->bindParam(':product_id', $productId);
            }
            
            $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
            $stmt->execute();
            
            $movements = $stmt->fetchAll();
            
            Response::success($movements);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch product movements: " . $e->getMessage());
        }
    }

    // Get low stock items
    public function getLowStockItems() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $user = Auth::getCurrentUser();
            $branchId = $user['branch_id'];
            
            // Low stock products
            $query = "SELECT 
                        p.id,
                        p.product_name,
                        p.reorder_level,
                        pi.available_quantity,
                        'product' as type
                     FROM products p
                     INNER JOIN product_inventory pi ON p.id = pi.product_id
                     WHERE pi.branch_id = :branch_id 
                     AND pi.available_quantity <= p.reorder_level
                     AND p.status = 'active'";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->execute();
            $products = $stmt->fetchAll();
            
            // Low stock fuel
            $query = "SELECT 
                        ft.id,
                        ft.fuel_name,
                        fi.minimum_stock_level as reorder_level,
                        fi.current_stock_liters as available_quantity,
                        'fuel' as type
                     FROM fuel_types ft
                     INNER JOIN fuel_inventory fi ON ft.id = fi.fuel_type_id
                     WHERE fi.branch_id = :branch_id 
                     AND fi.current_stock_liters < fi.minimum_stock_level
                     AND ft.status = 'active'";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':branch_id', $branchId);
            $stmt->execute();
            $fuel = $stmt->fetchAll();
            
            Response::success([
                'products' => $products,
                'fuel' => $fuel,
                'total_count' => count($products) + count($fuel)
            ]);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch low stock items: " . $e->getMessage());
        }
    }

    // Helper: Log audit
    private function logAudit($action, $table, $recordId) {
        try {
            $query = "INSERT INTO audit_logs (user_id, action_type, table_name, record_id, ip_address) 
                     VALUES (:user_id, :action, :table, :record_id, :ip)";
            
            $stmt = $this->conn->prepare($query);
            $userId = Auth::getCurrentUser()['id'];
            $stmt->bindParam(':user_id', $userId);
            $stmt->bindParam(':action', $action);
            $stmt->bindParam(':table', $table);
            $stmt->bindParam(':record_id', $recordId);
            $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
            $stmt->bindParam(':ip', $ip);
            $stmt->execute();
        } catch (PDOException $e) {
            // Silent fail for audit logs
        }
    }
}
?>
