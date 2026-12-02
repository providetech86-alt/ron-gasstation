import { useState, useEffect } from 'react';
import { Users, TrendingUp, Download, Printer } from 'lucide-react';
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

const CashierPerformanceReport = () => {
  const { API_URL } = useAuth();
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [cashierData, setCashierData] = useState([]);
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
      const res = await axios.get(`${API_URL}/reports/cashiers/performance${params}`, { withCredentials: true });
      
      if (res.data.success) {
        setCashierData(res.data.data || []);
      }
    } catch (err) {
      setError('Failed to fetch cashier performance report');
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

  const totalSales = cashierData.reduce((sum, item) => sum + (parseFloat(item.total_sales) || 0), 0);
  const avgSalesPerCashier = cashierData.length > 0 ? totalSales / cashierData.length : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading cashier performance report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Cashier Performance Report</h1>
          <p className="text-gray-600 dark:text-gray-400">Individual cashier metrics and rankings</p>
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
          label="Total Sales"
          value={`₱${totalSales.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          icon={TrendingUp}
          color="primary"
        />
        <StatCard
          label="Average per Cashier"
          value={`₱${avgSalesPerCashier.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          label="Total Cashiers"
          value={cashierData.length}
          icon={Users}
          color="purple"
        />
        <StatCard
          label="Total Transactions"
          value={cashierData.reduce((sum, item) => sum + (parseInt(item.transactions) || 0), 0).toLocaleString()}
          icon={TrendingUp}
          color="orange"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales by Cashier */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Sales by Cashier</h3>
          {cashierData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={cashierData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 150, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="cashier_name" type="category" width={140} fontSize={12} />
                <Tooltip formatter={(value) => `₱${parseFloat(value).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`} />
                <Bar dataKey="total_sales" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Transaction Count */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Transactions by Cashier</h3>
          {cashierData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={cashierData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 150, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="cashier_name" type="category" width={140} fontSize={12} />
                <Tooltip />
                <Bar dataKey="transactions" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Average Transaction Value */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Average Transaction Value by Cashier</h3>
        {cashierData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={cashierData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="cashier_name" />
              <YAxis />
              <Tooltip formatter={(value) => `₱${parseFloat(value).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`} />
              <Legend />
              <Line type="monotone" dataKey="avg_transaction" stroke="#8b5cf6" strokeWidth={2} name="Avg Transaction" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-300 flex items-center justify-center text-gray-500">
            No data available
          </div>
        )}
      </div>

      {/* Detailed Performance Table */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Cashier Performance Details</h3>
        {cashierData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Cashier</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Transactions</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Total Sales</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Avg Transaction</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Unique Customers</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Days Worked</th>
                </tr>
              </thead>
              <tbody>
                {cashierData.map((row, idx) => (
                  <tr key={idx} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-2 px-4 text-gray-900 dark:text-white font-medium">{row.cashier_name}</td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.transactions}</td>
                    <td className="text-right py-2 px-4 text-gray-900 dark:text-white font-medium">
                      ₱{parseFloat(row.total_sales || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">
                      ₱{parseFloat(row.avg_transaction || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.unique_customers}</td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.days_worked}</td>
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

export default CashierPerformanceReport;
