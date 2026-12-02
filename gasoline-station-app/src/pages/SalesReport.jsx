import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Download, Printer } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  LineChart, 
  Line, 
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

const SalesReport = () => {
  const { API_URL } = useAuth();
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [dailyData, setDailyData] = useState([]);
  const [summaryData, setSummaryData] = useState(null);
  const [paymentMethodData, setPaymentMethodData] = useState([]);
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
      
      const [dailyRes, summaryRes, paymentRes] = await Promise.all([
        axios.get(`${API_URL}/reports/sales/daily${params}`, { withCredentials: true }),
        axios.get(`${API_URL}/reports/sales/summary${params}`, { withCredentials: true }),
        axios.get(`${API_URL}/reports/sales/payment-method${params}`, { withCredentials: true })
      ]);

      if (dailyRes.data.success) {
        setDailyData(dailyRes.data.data || []);
      }
      if (summaryRes.data.success) {
        setSummaryData(summaryRes.data.data);
      }
      if (paymentRes.data.success) {
        setPaymentMethodData(paymentRes.data.data || []);
      }
    } catch (err) {
      setError('Failed to fetch sales report data');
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
    // This will be implemented with xlsx library
    alert('Excel export coming soon');
  };

  const handlePrint = () => {
    window.print();
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading sales report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sales Report</h1>
          <p className="text-gray-600 dark:text-gray-400">Comprehensive sales analysis and trends</p>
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
      {summaryData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            label="Total Sales"
            value={`₱${parseFloat(summaryData.total_sales || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
            icon={DollarSign}
            color="primary"
          />
          <StatCard
            label="Total Transactions"
            value={parseInt(summaryData.total_transactions || 0).toLocaleString()}
            icon={TrendingUp}
            color="green"
          />
          <StatCard
            label="Average Transaction"
            value={`₱${parseFloat(summaryData.avg_transaction || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
            icon={DollarSign}
            color="purple"
          />
          <StatCard
            label="Unique Customers"
            value={parseInt(summaryData.unique_customers || 0).toLocaleString()}
            icon={TrendingUp}
            color="orange"
          />
        </div>
      )}

      {/* Additional Summary Info */}
      {summaryData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Discounts</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              ₱{parseFloat(summaryData.total_discounts || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 dark:text-gray-400">Maximum Transaction</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              ₱{parseFloat(summaryData.max_transaction || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 dark:text-gray-400">Minimum Transaction</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              ₱{parseFloat(summaryData.min_transaction || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </h3>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Sales Trend */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Daily Sales Trend</h3>
          {dailyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => `₱${parseFloat(value).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`} />
                <Legend />
                <Line type="monotone" dataKey="total_sales" stroke="#3b82f6" strokeWidth={2} name="Sales" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Transaction Count */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Daily Transactions</h3>
          {dailyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="transactions" fill="#10b981" name="Transactions" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Payment Method Distribution */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Payment Method Distribution</h3>
        {paymentMethodData.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={paymentMethodData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ payment_method, percentage }) => `${payment_method}: ${percentage}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="transactions"
                  >
                    {paymentMethodData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Payment Method Details Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Method</th>
                    <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Transactions</th>
                    <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Amount</th>
                    <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentMethodData.map((row, idx) => (
                    <tr key={idx} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="py-2 px-4 text-gray-900 dark:text-white">{row.payment_method}</td>
                      <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.transactions}</td>
                      <td className="text-right py-2 px-4 text-gray-900 dark:text-white font-medium">
                        ₱{parseFloat(row.total_amount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.percentage}%</td>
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

      {/* Daily Sales Detail Table */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Daily Sales Detail</h3>
        {dailyData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Date</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Transactions</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Total Sales</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Fuel Sales</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Product Sales</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Customers</th>
                </tr>
              </thead>
              <tbody>
                {dailyData.map((row, idx) => (
                  <tr key={idx} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-2 px-4 text-gray-900 dark:text-white">{row.date}</td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.transactions}</td>
                    <td className="text-right py-2 px-4 text-gray-900 dark:text-white font-medium">
                      ₱{parseFloat(row.total_sales || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">
                      ₱{parseFloat(row.fuel_sales || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">
                      ₱{parseFloat(row.product_sales || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.customers}</td>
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

export default SalesReport;
