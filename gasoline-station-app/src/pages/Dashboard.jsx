import { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Fuel, 
  Package, 
  ShoppingCart, 
  Users, 
  CreditCard, 
  Ticket,
  AlertTriangle,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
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

const Dashboard = () => {
  const { API_URL } = useAuth();
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState({
    daily: [],
    fuelTypes: [],
    paymentMethods: []
  });
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('today');

  useEffect(() => {
    fetchDashboardData();
  }, [dateFilter]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, dailyChartRes, fuelChartRes, paymentChartRes] = await Promise.all([
        axios.get(`${API_URL}/dashboard/stats?date_filter=${dateFilter}`, { withCredentials: true }),
        axios.get(`${API_URL}/dashboard/charts?type=daily_sales`, { withCredentials: true }),
        axios.get(`${API_URL}/dashboard/charts?type=fuel_sales_by_type`, { withCredentials: true }),
        axios.get(`${API_URL}/dashboard/charts?type=payment_methods`, { withCredentials: true })
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.data);
      }

      setChartData({
        daily: dailyChartRes.data.data || [],
        fuelTypes: fuelChartRes.data.data || [],
        paymentMethods: paymentChartRes.data.data || []
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, subtitle, trend, color = 'primary' }) => {
    const colorClasses = {
      primary: 'bg-primary-50 dark:bg-primary-900/20 text-primary-600',
      blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600',
      green: 'bg-green-50 dark:bg-green-900/20 text-green-600',
      yellow: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600',
      purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600',
      red: 'bg-red-50 dark:bg-red-900/20 text-red-600'
    };

    return (
      <div className="card">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{value}</h3>
            {subtitle && (
              <p className="text-xs text-gray-500 dark:text-gray-500">{subtitle}</p>
            )}
          </div>
          <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
        {trend && (
          <div className="mt-4 flex items-center gap-1">
            {trend.direction === 'up' ? (
              <TrendingUp className="w-4 h-4 text-green-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-600" />
            )}
            <span className={`text-sm font-medium ${trend.direction === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {trend.value}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-500">{trend.label}</span>
          </div>
        )}
      </div>
    );
  };

  const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">Welcome to your gasoline station management system</p>
        </div>

        {/* Date Filter */}
        <div className="flex gap-2">
          {['today', 'yesterday', 'this_week', 'this_month'].map((filter) => (
            <button
              key={filter}
              onClick={() => setDateFilter(filter)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                dateFilter === filter
                  ? 'bg-primary-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {filter.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={DollarSign}
          title="Total Sales"
          value={`₱${parseFloat(stats?.sales?.total_sales || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          subtitle={`${stats?.sales?.total_transactions || 0} transactions`}
          color="primary"
        />
        <StatCard
          icon={Fuel}
          title="Fuel Sales"
          value={`₱${parseFloat(stats?.sales?.total_fuel_sales || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          subtitle={`${parseFloat(stats?.fuel?.total_liters_sold || 0).toLocaleString()} liters`}
          color="blue"
        />
        <StatCard
          icon={Package}
          title="Product Sales"
          value={`₱${parseFloat(stats?.sales?.total_product_sales || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          subtitle="Products sold"
          color="green"
        />
        <StatCard
          icon={ShoppingCart}
          title="Avg Transaction"
          value={`₱${parseFloat(stats?.sales?.average_transaction_value || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
          subtitle="Per transaction"
          color="purple"
        />
      </div>

      {/* Second Row Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Users}
          title="Active Members"
          value={stats?.loyalty?.active_members || 0}
          subtitle="Loyalty members"
          color="yellow"
        />
        <StatCard
          icon={CreditCard}
          title="Points Issued"
          value={stats?.loyalty?.points_earned || 0}
          subtitle="Loyalty points"
          color="blue"
        />
        <StatCard
          icon={Ticket}
          title="Vouchers Redeemed"
          value={stats?.vouchers?.total_vouchers_redeemed || 0}
          subtitle={`₱${parseFloat(stats?.vouchers?.total_discount_given || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })} discount`}
          color="purple"
        />
        <StatCard
          icon={AlertTriangle}
          title="Low Stock Alerts"
          value={parseInt(stats?.inventory?.low_stock_fuel || 0) + parseInt(stats?.inventory?.low_stock_products || 0)}
          subtitle="Items need attention"
          color="red"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Sales Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Daily Sales (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData.daily}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="total_sales" stroke="#22c55e" strokeWidth={2} name="Sales (₱)" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Fuel Sales by Type */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Fuel Sales by Type</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData.fuelTypes}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="fuel_name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total_liters" fill="#3b82f6" name="Liters" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Payment Methods Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData.paymentMethods}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ payment_method, percent }) => `${payment_method}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="transaction_count"
              nameKey="payment_method"
            >
              {chartData.paymentMethods.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
