import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Fuel, 
  Edit, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle,
  RefreshCw,
  History,
  Plus,
  Minus
} from 'lucide-react';
import Swal from 'sweetalert2';

const FuelInventory = () => {
  const [inventory, setInventory] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMovements, setShowMovements] = useState(false);
  const [selectedFuel, setSelectedFuel] = useState(null);

  const API_URL = 'http://localhost/ron-gasstation/backend';

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/inventory/fuel`, {
        withCredentials: true
      });
      
      if (response.data.success) {
        setInventory(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching fuel inventory:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to load fuel inventory'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMovements = async (fuelTypeId) => {
    try {
      const response = await axios.get(
        `${API_URL}/inventory/fuel/movements?fuel_type_id=${fuelTypeId}&limit=20`,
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

  const handleEditInventory = async (item) => {
    const { value: formValues } = await Swal.fire({
      title: `Update ${item.fuel_name}`,
      html: `
        <div class="space-y-4">
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Minimum Stock Level (L)</label>
            <input id="min-level" class="swal2-input" value="${item.minimum_stock_level}" type="number" step="0.01">
          </div>
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Maximum Stock Level (L)</label>
            <input id="max-level" class="swal2-input" value="${item.maximum_stock_level}" type="number" step="0.01">
          </div>
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Purchase Price (₱/L)</label>
            <input id="purchase-price" class="swal2-input" value="${item.purchase_price_per_liter}" type="number" step="0.01">
          </div>
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Selling Price (₱/L)</label>
            <input id="selling-price" class="swal2-input" value="${item.selling_price_per_liter}" type="number" step="0.01">
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Update',
      preConfirm: () => {
        return {
          minimum_stock_level: document.getElementById('min-level').value,
          maximum_stock_level: document.getElementById('max-level').value,
          purchase_price_per_liter: document.getElementById('purchase-price').value,
          selling_price_per_liter: document.getElementById('selling-price').value
        };
      }
    });

    if (formValues) {
      try {
        const response = await axios.put(
          `${API_URL}/inventory/fuel/${item.id}`,
          formValues,
          { withCredentials: true }
        );

        if (response.data.success) {
          Swal.fire({
            icon: 'success',
            title: 'Updated!',
            text: 'Fuel inventory updated successfully',
            timer: 2000
          });
          fetchInventory();
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to update inventory'
        });
      }
    }
  };

  const handleAdjustStock = async (item) => {
    const { value: formValues } = await Swal.fire({
      title: `Adjust Stock: ${item.fuel_name}`,
      html: `
        <div class="space-y-4">
          <div class="text-left">
            <p class="text-sm text-gray-600 mb-2">Current Stock: <strong>${parseFloat(item.current_stock_liters).toFixed(2)} L</strong></p>
            <label class="block text-sm font-medium text-gray-700 mb-1">Adjustment (Liters)</label>
            <input id="adjustment" class="swal2-input" placeholder="Use + for addition, - for subtraction" type="number" step="0.01">
            <p class="text-xs text-gray-500 mt-1">Example: +500 to add, -200 to subtract</p>
          </div>
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea id="notes" class="swal2-textarea" placeholder="Reason for adjustment"></textarea>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Adjust Stock',
      preConfirm: () => {
        const adjustment = parseFloat(document.getElementById('adjustment').value);
        const notes = document.getElementById('notes').value;
        
        if (!adjustment || isNaN(adjustment)) {
          Swal.showValidationMessage('Please enter a valid adjustment amount');
          return false;
        }
        
        return {
          fuel_inventory_id: item.id,
          adjustment_liters: adjustment,
          notes: notes || 'Stock adjustment'
        };
      }
    });

    if (formValues) {
      try {
        const response = await axios.post(
          `${API_URL}/inventory/fuel/adjust`,
          formValues,
          { withCredentials: true }
        );

        if (response.data.success) {
          const result = response.data.data;
          Swal.fire({
            icon: 'success',
            title: 'Stock Adjusted!',
            html: `
              <p>Previous Stock: ${result.previous_stock} L</p>
              <p>Adjustment: ${result.adjustment > 0 ? '+' : ''}${result.adjustment} L</p>
              <p><strong>New Stock: ${result.new_stock} L</strong></p>
            `,
            timer: 3000
          });
          fetchInventory();
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to adjust stock'
        });
      }
    }
  };

  const getStockStatusBadge = (status) => {
    const badges = {
      low: <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Low Stock</span>,
      over: <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">Over Stock</span>,
      normal: <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Normal</span>
    };
    return badges[status] || badges.normal;
  };

  const getStockPercentage = (current, min, max) => {
    if (current < min) return (current / min) * 100;
    if (current > max) return 100;
    return ((current - min) / (max - min)) * 100;
  };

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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Fuel Inventory</h1>
          <p className="text-gray-600 dark:text-gray-400">Monitor and manage fuel stock levels</p>
        </div>
        <button
          onClick={fetchInventory}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {inventory.map((item) => (
          <div key={item.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  item.stock_status === 'low' ? 'bg-red-100' :
                  item.stock_status === 'over' ? 'bg-yellow-100' : 'bg-green-100'
                }`}>
                  <Fuel className={`w-6 h-6 ${
                    item.stock_status === 'low' ? 'text-red-600' :
                    item.stock_status === 'over' ? 'text-yellow-600' : 'text-green-600'
                  }`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{item.fuel_name}</h3>
                  <p className="text-sm text-gray-500">{item.fuel_code}</p>
                </div>
              </div>
              {getStockStatusBadge(item.stock_status)}
            </div>

            {/* Current Stock */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Current Stock</span>
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {parseFloat(item.current_stock_liters).toLocaleString()} L
                </span>
              </div>
              
              {/* Stock Level Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div 
                  className={`h-2 rounded-full ${
                    item.stock_status === 'low' ? 'bg-red-500' :
                    item.stock_status === 'over' ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(getStockPercentage(item.current_stock_liters, item.minimum_stock_level, item.maximum_stock_level), 100)}%` }}
                />
              </div>
              
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Min: {parseFloat(item.minimum_stock_level).toLocaleString()} L</span>
                <span>Max: {parseFloat(item.maximum_stock_level).toLocaleString()} L</span>
              </div>
            </div>

            {/* Prices */}
            <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-xs text-gray-500 mb-1">Purchase Price</p>
                <p className="font-semibold text-gray-900 dark:text-white">₱{parseFloat(item.purchase_price_per_liter).toFixed(2)}/L</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Selling Price</p>
                <p className="font-semibold text-gray-900 dark:text-white">₱{parseFloat(item.selling_price_per_liter).toFixed(2)}/L</p>
              </div>
            </div>

            {/* Stats */}
            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-1">Total Sold</p>
              <p className="font-semibold text-gray-900 dark:text-white">{parseFloat(item.total_liters_sold).toLocaleString()} L</p>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => handleEditInventory(item)}
                className="flex-1 btn-secondary text-sm flex items-center justify-center gap-2"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => handleAdjustStock(item)}
                className="flex-1 btn-primary text-sm flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Adjust
              </button>
              <button
                onClick={() => {
                  setSelectedFuel(item);
                  fetchMovements(item.fuel_type_id);
                }}
                className="btn-secondary text-sm flex items-center justify-center gap-2"
              >
                <History className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Stock Movements Modal */}
      {showMovements && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Stock Movements</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedFuel?.fuel_name}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowMovements(false);
                    setSelectedFuel(null);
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
                    <th className="text-right py-3 text-sm font-semibold text-gray-900 dark:text-white">Liters</th>
                    <th className="text-right py-3 text-sm font-semibold text-gray-900 dark:text-white">Previous</th>
                    <th className="text-right py-3 text-sm font-semibold text-gray-900 dark:text-white">New Stock</th>
                    <th className="text-left py-3 text-sm font-semibold text-gray-900 dark:text-white">Notes</th>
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
                          movement.movement_type === 'delivery' ? 'bg-green-100 text-green-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {movement.movement_type}
                        </span>
                      </td>
                      <td className="py-3 text-sm text-right text-gray-900 dark:text-white">
                        {parseFloat(movement.liters).toFixed(2)} L
                      </td>
                      <td className="py-3 text-sm text-right text-gray-600 dark:text-gray-400">
                        {parseFloat(movement.previous_stock).toFixed(2)} L
                      </td>
                      <td className="py-3 text-sm text-right font-semibold text-gray-900 dark:text-white">
                        {parseFloat(movement.new_stock).toFixed(2)} L
                      </td>
                      <td className="py-3 text-sm text-gray-600 dark:text-gray-400">
                        {movement.notes || '-'}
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

export default FuelInventory;
