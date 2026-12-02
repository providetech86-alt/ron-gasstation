import { useState, useEffect } from 'react';
import { Package, AlertTriangle, Download, Printer } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart, 
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

const InventoryReport = () => {
  const { API_URL } = useAuth();
  const [fuelInventory, setFuelInventory] = useState([]);
  const [productInventory, setProductInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [fuelRes, prodRes] = await Promise.all([
        axios.get(`${API_URL}/reports/inventory/fuel`, { withCredentials: true }),
        axios.get(`${API_URL}/reports/inventory/products`, { withCredentials: true })
      ]);
      
      if (fuelRes.data.success) {
        setFuelInventory(fuelRes.data.data || []);
      }
      if (prodRes.data.success) {
        setProductInventory(prodRes.data.data || []);
      }
    } catch (err) {
      setError('Failed to fetch inventory report');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ label, value, icon: Icon, color = 'primary' }) => {
    const colorClasses = {
      primary: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600',
      green: 'bg-green-50 dark:bg-green-900/20 text-green-600',
      purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600',
      orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600',
      red: 'bg-red-50 dark:bg-red-900/20 text-red-600'
    };

    return (
      <div className="card">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">{label}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</h3>
          </div>
          <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </div>
    );
  };

  const handleExportExcel = () => {
    alert('Excel export coming soon');
  };

  const handlePrint = () => {
    window.print();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Critical':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700';
      case 'Low':
        return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700';
      case 'Optimal':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700';
      case 'Overstocked':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700';
      case 'Reorder':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700';
      case 'In Stock':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700';
      case 'Out of Stock':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700';
      default:
        return 'bg-gray-100 dark:bg-gray-900/30 text-gray-700';
    }
  };

  const fuelInventoryValue = fuelInventory.reduce((sum, item) => sum + (parseFloat(item.inventory_value) || 0), 0);
  const productInventoryValue = productInventory.reduce((sum, item) => sum + (parseFloat(item.inventory_value) || 0), 0);
  const criticalItems = [...fuelInventory, ...productInventory].filter(item => 
    item.status === 'Critical' || item.status === 'Out of Stock'
  ).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading inventory report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Inventory Report</h1>
          <p className="text-gray-600 dark:text-gray-400">Stock levels and valuation</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Excel
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg">
          {error}
        </div>
      )}

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Fuel Inventory Value"
          value={`₱${fuelInventoryValue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          icon={Package}
          color="primary"
        />
        <StatCard
          label="Product Inventory Value"
          value={`₱${productInventoryValue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          icon={Package}
          color="green"
        />
        <StatCard
          label="Total Inventory Value"
          value={`₱${(fuelInventoryValue + productInventoryValue).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          icon={Package}
          color="purple"
        />
        <StatCard
          label="Critical Items"
          value={criticalItems}
          icon={AlertTriangle}
          color="red"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fuel Inventory */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Fuel Stock Levels</h3>
          {fuelInventory.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={fuelInventory}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="fuel_name" type="category" width={90} fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="current_stock_liters" fill="#3b82f6" name="Current (L)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Product Inventory */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Product Stock Levels (Top 10)</h3>
          {productInventory.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={productInventory.slice(0, 10)}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="product_name" type="category" width={90} fontSize={10} />
                <Tooltip />
                <Legend />
                <Bar dataKey="available_quantity" fill="#10b981" name="Quantity" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Fuel Inventory Details */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Fuel Inventory Details</h3>
        {fuelInventory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Fuel Type</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Current (L)</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Min Level</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Max Level</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Value</th>
                  <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Status</th>
                </tr>
              </thead>
              <tbody>
                {fuelInventory.map((row, idx) => (
                  <tr key={idx} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-2 px-4 text-gray-900 dark:text-white font-medium">{row.fuel_name}</td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">
                      {parseFloat(row.current_stock_liters || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">
                      {parseFloat(row.minimum_stock_level || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">
                      {parseFloat(row.maximum_stock_level || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-900 dark:text-white font-medium">
                      ₱{parseFloat(row.inventory_value || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(row.status)}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center text-gray-500">
            No data available
          </div>
        )}
      </div>

      {/* Product Inventory Details */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Product Inventory Details</h3>
        {productInventory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Product Name</th>
                  <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Category</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Quantity</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Reorder Level</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Value</th>
                  <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Status</th>
                </tr>
              </thead>
              <tbody>
                {productInventory.map((row, idx) => (
                  <tr key={idx} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-2 px-4 text-gray-900 dark:text-white font-medium">{row.product_name}</td>
                    <td className="py-2 px-4 text-gray-600 dark:text-gray-400">{row.category_name || 'N/A'}</td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.available_quantity}</td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.reorder_level}</td>
                    <td className="text-right py-2 px-4 text-gray-900 dark:text-white font-medium">
                      ₱{parseFloat(row.inventory_value || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(row.status)}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center text-gray-500">
            No data available
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryReport;
