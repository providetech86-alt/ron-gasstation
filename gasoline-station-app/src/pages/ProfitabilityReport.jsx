import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Download, Printer } from 'lucide-react';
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

const ProfitabilityReport = () => {
  const { API_URL } = useAuth();
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [profitData, setProfitData] = useState(null);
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
      const res = await axios.get(`${API_URL}/reports/profitability/summary${params}`, { withCredentials: true });
      
      if (res.data.success) {
        setProfitData(res.data.data);
      }
    } catch (err) {
      setError('Failed to fetch profitability report');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ label, value, icon: Icon, color = 'primary', trend = null }) => {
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
            {trend && (
              <p className={`text-xs mt-2 font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {trend > 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}%
              </p>
            )}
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading profitability report...</p>
        </div>
      </div>
    );
  }

  if (!profitData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">No data available</p>
        </div>
      </div>
    );
  }

  const marginPercent = profitData.total_revenue > 0 
    ? ((profitData.net_revenue / profitData.total_revenue) * 100).toFixed(2)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profitability Report</h1>
          <p className="text-gray-600 dark:text-gray-400">Revenue, costs, and profit analysis</p>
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
          value={`₱${parseFloat(profitData.total_revenue || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          icon={DollarSign}
          color="primary"
        />
        <StatCard
          label="Total Discounts"
          value={`₱${parseFloat(profitData.total_discounts || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          icon={DollarSign}
          color="orange"
        />
        <StatCard
          label="Net Revenue"
          value={`₱${parseFloat(profitData.net_revenue || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          label="Profit Margin"
          value={`${marginPercent}%`}
          icon={TrendingUp}
          color="purple"
        />
      </div>

      {/* Additional Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="card">
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Transactions</p>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {parseInt(profitData.transactions || 0).toLocaleString()}
          </h3>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 dark:text-gray-400">Days of Sales</p>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {parseInt(profitData.days_of_sales || 0)}
          </h3>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 dark:text-gray-400">Avg Profit per Transaction</p>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            ₱{parseFloat(profitData.avg_profit_per_transaction || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
          </h3>
        </div>
      </div>

      {/* P&L Statement Card */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Profit & Loss Statement</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-700">
            <span className="text-gray-600 dark:text-gray-400">Total Revenue</span>
            <span className="font-bold text-gray-900 dark:text-white">
              ₱{parseFloat(profitData.total_revenue || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between items-center pb-2">
            <span className="text-gray-600 dark:text-gray-400">Less: Discounts</span>
            <span className="font-bold text-red-600">
              -₱{parseFloat(profitData.total_discounts || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-t-2 border-b-2 border-gray-300 dark:border-gray-600">
            <span className="font-semibold text-gray-900 dark:text-white">Net Revenue</span>
            <span className="font-bold text-lg text-gray-900 dark:text-white">
              ₱{parseFloat(profitData.net_revenue || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="text-gray-600 dark:text-gray-400">Profit Margin %</span>
            <span className="font-bold text-green-600">{marginPercent}%</span>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Key Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Daily Average</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              ₱{profitData.days_of_sales > 0 
                ? (parseFloat(profitData.net_revenue || 0) / parseInt(profitData.days_of_sales || 1)).toLocaleString('en-PH', { minimumFractionDigits: 2 })
                : '0.00'
              }
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Transaction Average</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              ₱{profitData.transactions > 0
                ? (parseFloat(profitData.net_revenue || 0) / parseInt(profitData.transactions || 1)).toLocaleString('en-PH', { minimumFractionDigits: 2 })
                : '0.00'
              }
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Discount Rate</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {profitData.total_revenue > 0
                ? ((parseFloat(profitData.total_discounts || 0) / parseFloat(profitData.total_revenue || 1)) * 100).toFixed(2)
                : '0'
              }%
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 dark:text-gray-400">Days Analyzed</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {parseInt(profitData.days_of_sales || 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Information Box */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <p className="text-sm text-blue-900 dark:text-blue-200">
          <strong>Note:</strong> This profitability report shows financial performance based on completed transactions. 
          Net revenue is calculated as total revenue minus discounts given. For detailed cost analysis including 
          purchase costs, inventory valuation, and operating expenses, please refer to the accounting system.
        </p>
      </div>
    </div>
  );
};

export default ProfitabilityReport;
