import { useState, useEffect } from 'react';
import { Heart, TrendingUp, Download, Printer } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  PieChart, 
  Pie,
  BarChart,
  Bar,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

const LoyaltyReport = () => {
  const { API_URL } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [tierData, setTierData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [metricsRes, tierRes] = await Promise.all([
        axios.get(`${API_URL}/reports/loyalty/metrics`, { withCredentials: true }),
        axios.get(`${API_URL}/reports/loyalty/tier-distribution`, { withCredentials: true })
      ]);
      
      if (metricsRes.data.success) {
        setMetrics(metricsRes.data.data);
      }
      if (tierRes.data.success) {
        setTierData(tierRes.data.data || []);
      }
    } catch (err) {
      setError('Failed to fetch loyalty report');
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

  const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading loyalty report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Loyalty Report</h1>
          <p className="text-gray-600 dark:text-gray-400">Customer loyalty program analytics</p>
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
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            label="Total Customers"
            value={parseInt(metrics.total_customers || 0).toLocaleString()}
            icon={Heart}
            color="primary"
          />
          <StatCard
            label="Active Cards"
            value={parseInt(metrics.active_cards || 0).toLocaleString()}
            icon={Heart}
            color="green"
          />
          <StatCard
            label="Total Points Issued"
            value={parseInt(metrics.total_points_issued || 0).toLocaleString()}
            icon={TrendingUp}
            color="purple"
          />
          <StatCard
            label="Avg Points/Customer"
            value={parseInt(metrics.avg_points_per_customer || 0).toLocaleString()}
            icon={TrendingUp}
            color="orange"
          />
        </div>
      )}

      {metrics && (
        <div className="card">
          <p className="text-sm text-gray-600 dark:text-gray-400">Customers Who Redeemed (Last 30 Days)</p>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {parseInt(metrics.customers_redeemed_30d || 0).toLocaleString()}
          </h3>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tier Distribution Pie */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Tier Distribution</h3>
          {tierData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={tierData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ tier_name, percentage }) => `${tier_name}: ${percentage}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="card_count"
                >
                  {tierData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Points by Tier */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Total Points by Tier</h3>
          {tierData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={tierData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="tier_name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total_points" fill="#8b5cf6" name="Points" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Tier Details Table */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Tier Breakdown</h3>
        {tierData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 px-4 font-semibold text-gray-900 dark:text-white">Tier Name</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Card Count</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Percentage</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Avg Points</th>
                  <th className="text-right py-2 px-4 font-semibold text-gray-900 dark:text-white">Total Points</th>
                </tr>
              </thead>
              <tbody>
                {tierData.map((row, idx) => (
                  <tr key={idx} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-2 px-4 text-gray-900 dark:text-white font-medium">{row.tier_name}</td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.card_count}</td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">{row.percentage}%</td>
                    <td className="text-right py-2 px-4 text-gray-600 dark:text-gray-400">
                      {parseInt(row.avg_points || 0).toLocaleString()}
                    </td>
                    <td className="text-right py-2 px-4 text-gray-900 dark:text-white font-medium">
                      {parseInt(row.total_points || 0).toLocaleString()}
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

export default LoyaltyReport;
