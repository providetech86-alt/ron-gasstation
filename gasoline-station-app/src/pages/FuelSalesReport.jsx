import { useState, useEffect } from 'react';
import { Fuel, TrendingUp, Download, Printer } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart, 
  Bar,
  LineChart,
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

const FuelSalesReport = () => {
  const { API_URL } = useAuth();
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [fuelData, setFuelData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReportData();
  }, [startDate, endDate]);

  const fetchReportData = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = `?start_date=${startDate}&end_date=${endDate}`;
      const res = await axios.get(`${API_URL}/reports/fuel/analysis${params}`, { withCredentials: true });
      
      if (res.data.success) {
        setFuelData(res.data.data || []);
      }
    } catch (err) {
      setError('Failed to fetch fuel sales report');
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
      orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600'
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

  const totalLiters = fuelData.reduce((sum, item) => sum + (parseFloat(item.liters_sold) || 0), 0);
  const totalRevenue = fuelData.reduce((sum, item) => sum + (parseFloat(item.revenue) || 0), 0);
  const avgPrice = fuelData.length > 0 ? totalRevenue / totalLiters : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading fuel sales report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Fuel Sales Report</h1>
          <p className="text-gray-600 dark:text-gray-400">Fuel type performance and revenue analysis</p>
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

      {/* Date Range Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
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
          label="Total Liters Sold"
          value={`${totalLiters.toLocaleString('en-PH', { minimumFractionDigits: 2 })} L`}
          icon={Fuel}
          color="primary"
        />
        <StatCard
          label="Total Revenue"
          value={`₱${totalRevenue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          label="Average Price/Liter"
          value={`₱${avgPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          icon={Fuel}
          color="purple"
        />
        <StatCard
          label="Fuel Types"
          value={fuelData.length}
          icon={TrendingUp}
          color="orange"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Liters Sold by Fuel Type */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Liters Sold by Fuel Type</h3>
          {fuelData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={fuelData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="fuel_name" />
                <YAxis />
                <Tooltip formatter={(value) => `${parseFloat(value).toLocaleString('en-PH', { minimumFractionDigits: 2 })} L`} />
                <Legend />
                <Bar dataKey="liters_sold" fill="#3b82f6" name="Liters Sold" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Revenue by Fuel Type */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Revenue by Fuel Type</h3>
          {fuelData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={fuelData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="fuel_name" />
                <YAxis />
                <Tooltip formatter={(value) => `₱${parseFloat(value).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`} />
                <Legend />
                <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Price Trends */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Price Range by Fuel Type</h3>
        {fuelData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={fuelData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="fuel_name" />
              <YAxis />
              <Tooltip formatter={(value) => `₱${parseFloat(value).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`} />
              <Legend />
              <Line type="monotone" dataKey="avg_price_per_liter" stroke="#8b5cf6" strokeWidth={2} name="Avg Price" />
              <Line type="monotone" dataKey="min_price" stroke="#ef4444" strokeWidth={2} name="Min Price" />
              <Line type="monotone" dataKey="max_price" stroke="#10b981" strokeWidth={2} name="Max Price" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-300 flex items-center justify-center text-gray-500">
            No data available
          </div>
        )}
      </div>

      {/* Detailed Table */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Fuel Performance Details</h3>
        {fuelData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Fuel Type</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Transactions</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Liters Sold</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Revenue</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Avg Price/L</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Min Price</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Max Price</th>
                </tr>
              </thead>
              <tbody>
                {fuelData.map((row, idx) => (
                  <tr key={idx} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-2 px-4 text-gray-900 dark:text-white font-medium">{row.fuel_name}</td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.transactions}</td>
                    <td className="text-right py-2 px-4 text-gray-900 dark:text-white">
                      {parseFloat(row.liters_sold || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })} L
                    </td>
                    <td className="text-right py-2 px-4 text-gray-900 dark:text-white font-medium">
                      ₱{parseFloat(row.revenue || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">
                      ₱{parseFloat(row.avg_price_per_liter || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">
                      ₱{parseFloat(row.min_price || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">
                      ₱{parseFloat(row.max_price || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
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

export default FuelSalesReport;
