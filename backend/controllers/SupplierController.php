<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class SupplierController {
    private $conn;
    private $db;

    public function __construct() {
        $this->db = new Database();
        $this->conn = $this->db->getConnection();
    }

    // Get all suppliers
    public function getSuppliers() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $search = $_GET['search'] ?? '';
            $type = $_GET['type'] ?? '';
            
            $query = "SELECT * FROM suppliers WHERE 1=1";
            
            if (!empty($search)) {
                $query .= " AND (supplier_name LIKE :search OR contact_person LIKE :search OR contact_number LIKE :search)";
            }
            
            if (!empty($type)) {
                $query .= " AND supplier_type = :type";
            }
            
            $query .= " ORDER BY supplier_name";
            
            $stmt = $this->conn->prepare($query);
            
            if (!empty($search)) {
                $searchParam = "%{$search}%";
                $stmt->bindParam(':search', $searchParam);
            }
            
            if (!empty($type)) {
                $stmt->bindParam(':type', $type);
            }
            
            $stmt->execute();
            
            $suppliers = $stmt->fetchAll();
            
            Response::success($suppliers);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch suppliers: " . $e->getMessage());
        }
    }

    // Get single supplier
    public function getSupplier($id) {
        Auth::checkRole(['Administrator', 'Manager']);
        
        try {
            $query = "SELECT * FROM suppliers WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            $supplier = $stmt->fetch();
            
            if (!$supplier) {
                Response::notFound("Supplier not found");
            }
            
            Response::success($supplier);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to fetch supplier: " . $e->getMessage());
        }
    }

    // Create supplier
    public function createSupplier() {
        Auth::checkRole(['Administrator', 'Manager']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        // Validation
        $required = ['supplier_name', 'supplier_type'];
        foreach ($required as $field) {
            if (!isset($data[$field]) || empty($data[$field])) {
                Response::error("Field {$field} is required");
            }
        }
        
        try {
            // Generate supplier code if not provided
            if (empty($data['supplier_code'])) {
                $data['supplier_code'] = 'SUP-' . date('Ymd') . '-' . rand(100, 999);
            }
            
            $query = "INSERT INTO suppliers (
                        supplier_code, supplier_name, contact_person, contact_number,
                        email, address, supplier_type, status
                      ) VALUES (
                        :supplier_code, :supplier_name, :contact_person, :contact_number,
                        :email, :address, :supplier_type, 'active'
                      )";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':supplier_code', $data['supplier_code']);
            $stmt->bindParam(':supplier_name', $data['supplier_name']);
            $contactPerson = $data['contact_person'] ?? null;
            $stmt->bindParam(':contact_person', $contactPerson);
            $contactNumber = $data['contact_number'] ?? null;
            $stmt->bindParam(':contact_number', $contactNumber);
            $email = $data['email'] ?? null;
            $stmt->bindParam(':email', $email);
            $address = $data['address'] ?? null;
            $stmt->bindParam(':address', $address);
            $stmt->bindParam(':supplier_type', $data['supplier_type']);
            $stmt->execute();
            
            $supplierId = $this->conn->lastInsertId();
            
            Response::success(['id' => $supplierId], "Supplier created successfully", 201);
            
        } catch (PDOException $e) {
            Response::serverError("Failed to create supplier: " . $e->getMessage());
        }
    }

    // Update supplier
    public function updateSupplier($id) {
        Auth::checkRole(['Administrator', 'Manager']);
        
        $data = json_decode(file_get_contents("php://input"), true);
        
        try {
            $query = "UPDATE suppliers SET 
                        supplier_name = :supplier_name,
                        contact_person = :contact_person,
                        contact_number = :contact_number,
                        email = :email,
                        address = :address,
                        supplier_type = :supplier_type,
                        status = :status
                     WHERE id = :id";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':supplier_name', $data['supplier_name']);
            $contactPerson = $data['contact_person'] ?? null;
            $stmt->bindParam(':contact_person', $contactPerson);
            $contactNumber = $data['contact_number'] ?? null;
            $stmt->bindParam(':contact_number', $contactNumber);
            $email = $data['email'] ?? null;
            $stmt->bindParam(':email', $email);
            $address = $data['address'] ?? null;
            $stmt->bindParam(':address', $address);
            $stmt->bindParam(':supplier_type', $data['supplier_type']);
            $status = $data['status'] ?? 'active';
            $stmt->bindParam(':status', $status);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            Response::success(null, "Supplier updated successfully");
            
        } catch (PDOException $e) {
            Response::serverError("Failed to update supplier: " . $e->getMessage());
        }
    }

    // Delete supplier
    public function deleteSupplier($id) {
        Auth::checkRole(['Administrator']);
        
        try {
            $query = "UPDATE suppliers SET status = 'inactive' WHERE id = :id";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            
            Response::success(null, "Supplier deactivated successfully");
            
        } catch (PDOException $e) {
            Response::serverError("Failed to delete supplier: " . $e->getMessage());
        }
    }
}
?>
