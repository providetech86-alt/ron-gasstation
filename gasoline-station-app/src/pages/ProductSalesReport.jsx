import { useState, useEffect } from 'react';
import { Package, TrendingUp, Download, Printer } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart, 
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

const ProductSalesReport = () => {
  const { API_URL } = useAuth();
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [topProducts, setTopProducts] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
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
      
      const [topRes, catRes] = await Promise.all([
        axios.get(`${API_URL}/reports/products/top${params}&limit=10`, { withCredentials: true }),
        axios.get(`${API_URL}/reports/products/categories${params}`, { withCredentials: true })
      ]);
      
      if (topRes.data.success) {
        setTopProducts(topRes.data.data || []);
      }
      if (catRes.data.success) {
        setCategoryData(catRes.data.data || []);
      }
    } catch (err) {
      setError('Failed to fetch product sales report');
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

  const totalRevenue = topProducts.reduce((sum, item) => sum + (parseFloat(item.revenue) || 0), 0);
  const totalUnits = topProducts.reduce((sum, item) => sum + (parseFloat(item.units_sold) || 0), 0);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#14b8a6', '#f97316', '#6366f1'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading product sales report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Product Sales Report</h1>
          <p className="text-gray-600 dark:text-gray-400">Top selling products and category performance</p>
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
          label="Total Revenue"
          value={`₱${totalRevenue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          icon={TrendingUp}
          color="primary"
        />
        <StatCard
          label="Total Units Sold"
          value={totalUnits.toLocaleString()}
          icon={Package}
          color="green"
        />
        <StatCard
          label="Average Unit Price"
          value={`₱${totalUnits > 0 ? (totalRevenue / totalUnits).toLocaleString('en-PH', { minimumFractionDigits: 2 }) : '0.00'}`}
          icon={TrendingUp}
          color="purple"
        />
        <StatCard
          label="Product Count"
          value={topProducts.length}
          icon={Package}
          color="orange"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products Revenue */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top 10 Products by Revenue</h3>
          {topProducts.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={topProducts}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 200, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="product_name" type="category" width={190} fontSize={12} />
                <Tooltip formatter={(value) => `₱${parseFloat(value).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`} />
                <Bar dataKey="revenue" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Top Products Units */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top 10 Products by Units</h3>
          {topProducts.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={topProducts}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 200, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="product_name" type="category" width={190} fontSize={12} />
                <Tooltip />
                <Bar dataKey="units_sold" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Category Performance */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Category Performance</h3>
        {categoryData.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Pie Chart */}
            <div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ category, percentage }) => `${category}: ${percentage}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="revenue"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `₱${parseFloat(value).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Category Details Table */}
            <div className="overflow-y-auto max-h-80">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Category</th>
                    <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Products</th>
                    <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Units</th>
                    <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryData.map((row, idx) => (
                    <tr key={idx} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="py-2 px-4 text-gray-900 dark:text-white font-medium">{row.category}</td>
                      <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.product_count}</td>
                      <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.units_sold}</td>
                      <td className="text-right py-2 px-4 text-gray-900 dark:text-white font-medium">
                        ₱{parseFloat(row.revenue || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="h-300 flex items-center justify-center text-gray-500">
            No data available
          </div>
        )}
      </div>

      {/* Detailed Top Products Table */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top 10 Products Details</h3>
        {topProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Product Name</th>
                  <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Category</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Units Sold</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Revenue</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Avg Price</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Transactions</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((row, idx) => (
                  <tr key={idx} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-2 px-4 text-gray-900 dark:text-white font-medium">{row.product_name}</td>
                    <td className="py-2 px-4 text-gray-600 dark:text-gray-400">{row.category_name || 'N/A'}</td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.units_sold}</td>
                    <td className="text-right py-2 px-4 text-gray-900 dark:text-white font-medium">
                      ₱{parseFloat(row.revenue || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">
                      ₱{parseFloat(row.avg_price || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.transaction_count}</td>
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

export default ProductSalesReport;
