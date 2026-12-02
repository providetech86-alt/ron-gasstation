import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Package, 
  Plus, 
  Edit, 
  Search, 
  RefreshCw,
  History,
  AlertCircle,
  TrendingDown,
  Barcode
} from 'lucide-react';
import Swal from 'sweetalert2';

const ProductInventory = () => {
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showMovements, setShowMovements] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const API_URL = 'http://localhost/ron-gasstation/backend';

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/inventory/products`, {
        params: { search: searchTerm },
        withCredentials: true
      });
      
      if (response.data.success) {
        setProducts(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to load product inventory'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMovements = async (productId) => {
    try {
      const response = await axios.get(
        `${API_URL}/inventory/products/movements?product_id=${productId}&limit=20`,
        { withCredentials: true }
      );
      
      if (response.data.success) {
        setMovements(response.data.data);
        setShowMovements(true);
      }
    } catch (error) {
      console.error('Error fetching movements:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load stock movements'
      });
    }
  };

  const handleAddProduct = async (formData) => {
    try {
      const response = await axios.post(
        `${API_URL}/inventory/products`,
        formData,
        { withCredentials: true }
      );

      if (response.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Product added successfully',
          timer: 2000
        });
        setShowAddModal(false);
        fetchProducts();
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to add product'
      });
    }
  };

  const handleEditProduct = async (product) => {
    const { value: formValues } = await Swal.fire({
      title: `Edit ${product.product_name}`,
      html: `
        <div class="space-y-4">
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
            <input id="product-name" class="swal2-input" value="${product.product_name}" type="text">
          </div>
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Barcode</label>
            <input id="barcode" class="swal2-input" value="${product.barcode || ''}" type="text">
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div class="text-left">
              <label class="block text-sm font-medium text-gray-700 mb-1">Purchase Price (₱)</label>
              <input id="purchase-price" class="swal2-input" value="${product.purchase_price}" type="number" step="0.01">
            </div>
            <div class="text-left">
              <label class="block text-sm font-medium text-gray-700 mb-1">Selling Price (₱)</label>
              <input id="selling-price" class="swal2-input" value="${product.selling_price}" type="number" step="0.01">
            </div>
          </div>
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Reorder Level</label>
            <input id="reorder-level" class="swal2-input" value="${product.reorder_level}" type="number">
          </div>
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Unit of Measurement</label>
            <input id="unit" class="swal2-input" value="${product.unit_of_measurement}" type="text">
          </div>
        </div>
      `,
      width: '600px',
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Update',
      preConfirm: () => {
        return {
          product_name: document.getElementById('product-name').value,
          barcode: document.getElementById('barcode').value,
          purchase_price: document.getElementById('purchase-price').value,
          selling_price: document.getElementById('selling-price').value,
          reorder_level: document.getElementById('reorder-level').value,
          unit_of_measurement: document.getElementById('unit').value
        };
      }
    });

    if (formValues) {
      try {
        const response = await axios.put(
          `${API_URL}/inventory/products/${product.id}`,
          formValues,
          { withCredentials: true }
        );

        if (response.data.success) {
          Swal.fire({
            icon: 'success',
            title: 'Updated!',
            text: 'Product updated successfully',
            timer: 2000
          });
          fetchProducts();
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to update product'
        });
      }
    }
  };

  const handleStockIn = async (product) => {
    const { value: formValues } = await Swal.fire({
      title: `Stock In: ${product.product_name}`,
      html: `
        <div class="space-y-4">
          <div class="text-left">
            <p class="text-sm text-gray-600 mb-2">Current Stock: <strong>${product.available_quantity} ${product.unit_of_measurement}</strong></p>
            <label class="block text-sm font-medium text-gray-700 mb-1">Quantity to Add</label>
            <input id="quantity" class="swal2-input" placeholder="Enter quantity" type="number" min="1">
          </div>
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Reference Number (Optional)</label>
            <input id="reference" class="swal2-input" placeholder="e.g., PO-12345" type="text">
          </div>
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea id="notes" class="swal2-textarea" placeholder="Notes about this stock in"></textarea>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Add Stock',
      preConfirm: () => {
        const quantity = parseInt(document.getElementById('quantity').value);
        
        if (!quantity || quantity <= 0) {
          Swal.showValidationMessage('Please enter a valid quantity');
          return false;
        }
        
        return {
          product_id: product.id,
          quantity: quantity,
          reference_number: document.getElementById('reference').value,
          notes: document.getElementById('notes').value || 'Stock in'
        };
      }
    });

    if (formValues) {
      try {
        const response = await axios.post(
          `${API_URL}/inventory/products/stock-in`,
          formValues,
          { withCredentials: true }
        );

        if (response.data.success) {
          const result = response.data.data;
          Swal.fire({
            icon: 'success',
            title: 'Stock Added!',
            html: `
              <p>Previous Stock: ${result.previous_stock} ${product.unit_of_measurement}</p>
              <p>Added: +${result.quantity_added} ${product.unit_of_measurement}</p>
              <p><strong>New Stock: ${result.new_stock} ${product.unit_of_measurement}</strong></p>
            `,
            timer: 3000
          });
          fetchProducts();
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to add stock'
        });
      }
    }
  };

  const getStockStatusBadge = (status) => {
    const badges = {
      low: <span className="px-2 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800">Low Stock</span>,
      out: <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Out of Stock</span>,
      normal: <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">In Stock</span>
    };
    return badges[status] || badges.normal;
  };

  const filteredProducts = products.filter(product =>
    product.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.barcode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.product_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Product Inventory</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage store product stock</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
          <button
            onClick={fetchProducts}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name, barcode, or product code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10 w-full"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Purchase Price
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Selling Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Supplier
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">{product.product_name}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-1">
                        <Barcode className="w-3 h-3" />
                        {product.barcode || product.product_code}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {product.category_name || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {product.available_quantity} {product.unit_of_measurement}
                    </div>
                    <div className="text-xs text-gray-500">
                      Reorder: {product.reorder_level}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStockStatusBadge(product.stock_status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900 dark:text-white">
                    ₱{parseFloat(product.purchase_price).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-gray-900 dark:text-white">
                    ₱{parseFloat(product.selling_price).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {product.supplier_name || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleEditProduct(product)}
                        className="text-primary-600 hover:text-primary-900"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleStockIn(product)}
                        className="text-green-600 hover:text-green-900"
                        title="Stock In"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedProduct(product);
                          fetchMovements(product.id);
                        }}
                        className="text-gray-600 hover:text-gray-900"
                        title="View History"
                      >
                        <History className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">No products found</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add New Product</h2>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              handleAddProduct(Object.fromEntries(formData));
            }}>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      name="product_name"
                      required
                      className="input w-full"
                      placeholder="Enter product name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Barcode
                    </label>
                    <input
                      type="text"
                      name="barcode"
                      className="input w-full"
                      placeholder="Enter barcode"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Purchase Price (₱) *
                    </label>
                    <input
                      type="number"
                      name="purchase_price"
                      step="0.01"
                      required
                      className="input w-full"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Selling Price (₱) *
                    </label>
                    <input
                      type="number"
                      name="selling_price"
                      step="0.01"
                      required
                      className="input w-full"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Reorder Level *
                    </label>
                    <input
                      type="number"
                      name="reorder_level"
                      defaultValue="10"
                      required
                      className="input w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Unit of Measurement *
                    </label>
                    <input
                      type="text"
                      name="unit_of_measurement"
                      required
                      className="input w-full"
                      placeholder="e.g., pcs, bottle, pack"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    rows="3"
                    className="input w-full"
                    placeholder="Enter product description"
                  />
                </div>
              </div>
              
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Add Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Movements Modal */}
      {showMovements && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Stock Movements</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedProduct?.product_name}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowMovements(false);
                    setSelectedProduct(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 text-sm font-semibold text-gray-900 dark:text-white">Date</th>
                    <th className="text-left py-3 text-sm font-semibold text-gray-900 dark:text-white">Type</th>
                    <th className="text-right py-3 text-sm font-semibold text-gray-900 dark:text-white">Quantity</th>
                    <th className="text-right py-3 text-sm font-semibold text-gray-900 dark:text-white">Previous</th>
                    <th className="text-right py-3 text-sm font-semibold text-gray-900 dark:text-white">New Stock</th>
                    <th className="text-left py-3 text-sm font-semibold text-gray-900 dark:text-white">Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((movement) => (
                    <tr key={movement.id} className="border-b border-gray-200 dark:border-gray-700">
                      <td className="py-3 text-sm text-gray-900 dark:text-white">
                        {new Date(movement.movement_date).toLocaleString()}
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          movement.movement_type === 'sale' ? 'bg-red-100 text-red-800' :
                          movement.movement_type === 'stock_in' ? 'bg-green-100 text-green-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {movement.movement_type}
                        </span>
                      </td>
                      <td className="py-3 text-sm text-right text-gray-900 dark:text-white">
                        {movement.quantity} {selectedProduct?.unit_of_measurement}
                      </td>
                      <td className="py-3 text-sm text-right text-gray-600 dark:text-gray-400">
                        {movement.previous_stock}
                      </td>
                      <td className="py-3 text-sm text-right font-semibold text-gray-900 dark:text-white">
                        {movement.new_stock}
                      </td>
                      <td className="py-3 text-sm text-gray-600 dark:text-gray-400">
                        {movement.reference_number || movement.notes || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {movements.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No stock movements found
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductInventory;
