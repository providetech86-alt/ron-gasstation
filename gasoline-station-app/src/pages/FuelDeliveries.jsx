import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Truck, 
  Plus, 
  RefreshCw,
  Calendar,
  Fuel,
  DollarSign,
  FileText,
  Edit
} from 'lucide-react';
import Swal from 'sweetalert2';

const FuelDeliveries = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [fuelTypes, setFuelTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const API_URL = 'http://localhost/ron-gasstation/backend';

  useEffect(() => {
    fetchDeliveries();
    fetchFuelTypes();
  }, []);

  const fetchDeliveries = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/fuel-deliveries`, {
        withCredentials: true
      });
      
      if (response.data.success) {
        setDeliveries(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching deliveries:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to load deliveries'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchFuelTypes = async () => {
    try {
      const response = await axios.get(`${API_URL}/pos/fuel-types`, {
        withCredentials: true
      });
      
      if (response.data.success) {
        setFuelTypes(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching fuel types:', error);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      const response = await axios.post(
        `${API_URL}/fuel-deliveries`,
        formData,
        { withCredentials: true }
      );

      if (response.data.success) {
        const result = response.data.data;
        Swal.fire({
          icon: 'success',
          title: 'Delivery Recorded!',
          html: `
            <div class="text-left">
              <p class="mb-2"><strong>Delivery Details:</strong></p>
              <p>Delivered: ${result.delivered} L</p>
              <p>Previous Stock: ${result.previous_stock} L</p>
              <p class="text-green-600 font-semibold">New Stock: ${result.new_stock} L</p>
            </div>
          `,
          timer: 3000
        });
        setShowModal(false);
        fetchDeliveries();
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to record delivery'
      });
    }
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Fuel Deliveries</h1>
          <p className="text-gray-600 dark:text-gray-400">Track fuel delivery records</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Record Delivery
          </button>
          <button
            onClick={fetchDeliveries}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Deliveries Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Reference
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Fuel Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Supplier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Delivery Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Quantity (L)
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Cost per Liter
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Total Cost
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Received By
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {deliveries.map((delivery) => (
                <tr key={delivery.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {delivery.delivery_reference}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(delivery.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Fuel className="w-4 h-4 text-primary-600" />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {delivery.fuel_name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {delivery.supplier_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-sm text-gray-900 dark:text-white">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      {new Date(delivery.delivery_date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {parseFloat(delivery.delivered_liters).toLocaleString()} L
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900 dark:text-white">
                    ₱{parseFloat(delivery.cost_per_liter).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <span className="text-sm font-bold text-green-600 dark:text-green-400">
                      ₱{parseFloat(delivery.total_delivery_cost).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {delivery.received_by_name || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {deliveries.length === 0 && (
            <div className="text-center py-12">
              <Truck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No deliveries recorded yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      {deliveries.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Deliveries</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {deliveries.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Truck className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Liters Received</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {deliveries.reduce((sum, d) => sum + parseFloat(d.delivered_liters), 0).toLocaleString()} L
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <Fuel className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Cost</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  ₱{deliveries.reduce((sum, d) => sum + parseFloat(d.total_delivery_cost), 0).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Record Delivery Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Record Fuel Delivery</h2>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const data = Object.fromEntries(formData);
              handleSubmit(data);
            }}>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Fuel Type *
                    </label>
                    <select
                      name="fuel_type_id"
                      required
                      className="input w-full"
                    >
                      <option value="">Select fuel type</option>
                      {fuelTypes.map(fuel => (
                        <option key={fuel.id} value={fuel.id}>
                          {fuel.fuel_name} ({fuel.fuel_code})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Delivery Date *
                    </label>
                    <input
                      type="date"
                      name="delivery_date"
                      required
                      defaultValue={new Date().toISOString().split('T')[0]}
                      className="input w-full"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Supplier Name *
                  </label>
                  <input
                    type="text"
                    name="supplier_name"
                    required
                    className="input w-full"
                    placeholder="Enter supplier name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Delivery Reference (Optional)
                  </label>
                  <input
                    type="text"
                    name="delivery_reference"
                    className="input w-full"
                    placeholder="Auto-generated if left empty"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Delivered Liters *
                    </label>
                    <input
                      type="number"
                      name="delivered_liters"
                      step="0.01"
                      min="0.01"
                      required
                      className="input w-full"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Cost per Liter (₱) *
                    </label>
                    <input
                      type="number"
                      name="cost_per_liter"
                      step="0.01"
                      min="0.01"
                      required
                      className="input w-full"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Delivery Notes
                  </label>
                  <textarea
                    name="delivery_notes"
                    rows="3"
                    className="input w-full"
                    placeholder="Additional notes about this delivery"
                  />
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <FileText className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div className="text-sm text-blue-800 dark:text-blue-300">
                      <p className="font-semibold mb-1">Important Notes:</p>
                      <ul className="list-disc list-inside space-y-1">
                        <li>This will automatically update fuel inventory</li>
                        <li>Stock movement will be recorded</li>
                        <li>Purchase price will be updated</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Record Delivery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FuelDeliveries;
