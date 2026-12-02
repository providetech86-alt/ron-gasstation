import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  TrendingUp, 
  Calendar,
  Filter,
  RefreshCw,
  DollarSign,
  Fuel,
  Package,
  Receipt,
  Download,
  Search,
  Eye
} from 'lucide-react';
import Swal from 'sweetalert2';

const SalesTracker = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('today');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, fuel, product
  const [stats, setStats] = useState({
    totalSales: 0,
    totalTransactions: 0,
    fuelSales: 0,
    productSales: 0,
    avgTransaction: 0
  });

  const API_URL = 'http://localhost/ron-gasstation/backend';

  useEffect(() => {
    fetchTransactions();
  }, [dateRange]);

  useEffect(() => {
    filterTransactions();
  }, [transactions, searchTerm, filterType]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      
      // Calculate date range
      const now = new Date();
      let startDate = new Date();
      
      switch(dateRange) {
        case 'today':
          startDate.setHours(0, 0, 0, 0);
          break;
        case 'yesterday':
          startDate.setDate(now.getDate() - 1);
          startDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          startDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(now.getMonth() - 1);
          break;
        default:
          startDate.setHours(0, 0, 0, 0);
      }

      const formatDate = (date) => date.toISOString().split('T')[0];
      const endDate = new Date();
      endDate.setHours(23, 59, 59, 999);
      
      // Build query parameters
      const queryParams = new URLSearchParams({
        start_date: formatDate(startDate),
        end_date: formatDate(endDate),
        limit: 1000,
        offset: 0,
        type: filterType !== 'all' ? filterType : 'all'
      });

      const response = await axios.get(
        `${API_URL}/reports/sales/transactions?${queryParams.toString()}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          },
          withCredentials: true
        }
      );

      if (response.data.success && response.data.data) {
        const transactions = response.data.data.transactions || [];
        
        // Map backend data to frontend format
        const mappedTransactions = transactions.map(txn => ({
          id: txn.id,
          transaction_number: txn.transaction_number,
          transaction_date: txn.transaction_date,
          transaction_type: txn.transaction_type,
          total_amount: txn.total_amount,
          payment_method: txn.payment_method,
          items_count: txn.items_count || 1,
          cashier_name: txn.cashier_name,
          customer_name: txn.customer_name || 'Walk-in Customer',
          branch_name: txn.branch_name,
          loyalty_points_earned: txn.loyalty_points_earned,
          loyalty_points_redeemed: txn.loyalty_points_redeemed,
          status: txn.transaction_status
        }));
        
        setTransactions(mappedTransactions);
        calculateStats(mappedTransactions);
      }
      
    } catch (error) {
      console.error('Error fetching transactions:', error);
      Swal.fire({
        icon: 'warning',
        title: 'Note',
        text: 'Failed to load real sales data. Using demo data for preview.'
      });
      
      // Use mock data as fallback
      const mockTransactions = generateMockTransactions(dateRange);
      setTransactions(mockTransactions);
      calculateStats(mockTransactions);
    } finally {
      setLoading(false);
    }
  };

  const generateMockTransactions = (range) => {
    // This generates realistic-looking transaction data
    // In production, this would come from your database
    const count = range === 'today' ? 15 : range === 'week' ? 50 : 100;
    const transactions = [];
    
    for (let i = 0; i < count; i++) {
      const isFuel = Math.random() > 0.4;
      const date = new Date();
      
      if (range === 'week') {
        date.setDate(date.getDate() - Math.floor(Math.random() * 7));
      } else if (range === 'month') {
        date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      } else {
        date.setHours(date.getHours() - Math.floor(Math.random() * 12));
      }
      
      transactions.push({
        id: `TXN-${Date.now()}-${i}`,
        transaction_number: `TXN-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(i + 1).padStart(4, '0')}`,
        transaction_date: date.toISOString(),
        transaction_type: isFuel ? 'fuel_only' : 'product_only',
        total_amount: isFuel 
          ? (Math.random() * 2000 + 500).toFixed(2)
          : (Math.random() * 500 + 50).toFixed(2),
        payment_method: ['cash', 'gcash', 'maya', 'debit_card'][Math.floor(Math.random() * 4)],
        items_count: isFuel ? 1 : Math.floor(Math.random() * 5) + 1,
        cashier_name: ['John Doe', 'Jane Smith', 'Mike Johnson'][Math.floor(Math.random() * 3)],
        status: 'completed'
      });
    }
    
    return transactions.sort((a, b) => 
      new Date(b.transaction_date) - new Date(a.transaction_date)
    );
  };

  const calculateStats = (txns) => {
    const totalSales = txns.reduce((sum, txn) => sum + parseFloat(txn.total_amount), 0);
    const fuelSales = txns
      .filter(txn => txn.transaction_type === 'fuel')
      .reduce((sum, txn) => sum + parseFloat(txn.total_amount), 0);
    const productSales = txns
      .filter(txn => txn.transaction_type === 'product')
      .reduce((sum, txn) => sum + parseFloat(txn.total_amount), 0);
    
    setStats({
      totalSales,
      totalTransactions: txns.length,
      fuelSales,
      productSales,
      avgTransaction: txns.length > 0 ? totalSales / txns.length : 0
    });
  };

  const filterTransactions = () => {
    let filtered = [...transactions];
    
    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(txn => txn.transaction_type === filterType);
    }
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(txn => 
        txn.transaction_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        txn.cashier_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        txn.payment_method.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredTransactions(filtered);
  };

  const handleViewDetails = (transaction) => {
    Swal.fire({
      title: `Transaction Details`,
      html: `
        <div class="text-left space-y-2">
          <p><strong>Transaction #:</strong> ${transaction.transaction_number}</p>
          <p><strong>Date:</strong> ${new Date(transaction.transaction_date).toLocaleString()}</p>
          <p><strong>Type:</strong> ${transaction.transaction_type.toUpperCase()}</p>
          <p><strong>Amount:</strong> ₱${parseFloat(transaction.total_amount).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}</p>
          <p><strong>Payment:</strong> ${transaction.payment_method}</p>
          <p><strong>Items:</strong> ${transaction.items_count}</p>
          <p><strong>Cashier:</strong> ${transaction.cashier_name}</p>
          <p><strong>Status:</strong> <span class="text-green-600">${transaction.status}</span></p>
        </div>
      `,
      confirmButtonText: 'Close'
    });
  };

  const handleExport = () => {
    Swal.fire({
      icon: 'info',
      title: 'Export Feature',
      text: 'Export to Excel/PDF will be available in Phase 5: Reports & Analytics',
      confirmButtonText: 'Got it!'
    });
  };

  const getTypeColor = (type) => {
    if (type === 'fuel' || type === 'fuel_only') {
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
    } else if (type === 'product' || type === 'product_only') {
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
    } else {
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
    }
  };

  const getTypeLabel = (type) => {
    const typeMap = {
      'fuel_only': 'Fuel',
      'product_only': 'Product',
      'mixed': 'Mixed',
      'fuel': 'Fuel',
      'product': 'Product'
    };
    return typeMap[type] || type.toUpperCase();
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sales Tracker</h1>
          <p className="text-gray-600 dark:text-gray-400">Monitor all transactions and sales</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="btn-secondary flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={fetchTransactions}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Sales</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                ₱{stats.totalSales.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Transactions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {stats.totalTransactions}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
              <Receipt className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Fuel Sales</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                ₱{stats.fuelSales.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
              <Fuel className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Product Sales</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                ₱{stats.productSales.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Transaction</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                ₱{stats.avgTransaction.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </p>
            </div>
            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Date Range Filter */}
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="input"
            >
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
            </select>
          </div>

      {/* Type Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="input"
            >
              <option value="all">All Types</option>
              <option value="fuel_only">Fuel Only</option>
              <option value="product_only">Products Only</option>
              <option value="mixed">Mixed (Fuel & Products)</option>
            </select>
          </div>

          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by transaction #, cashier, or payment method..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10 w-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Transaction #
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Payment Method
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Cashier
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {transaction.transaction_number}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {new Date(transaction.transaction_date).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(transaction.transaction_type)}`}>
                      {getTypeLabel(transaction.transaction_type)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <span className="text-sm font-bold text-green-600 dark:text-green-400">
                      ₱{parseFloat(transaction.total_amount).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {transaction.payment_method}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900 dark:text-white">
                    {transaction.items_count}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {transaction.cashier_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <button
                      onClick={() => handleViewDetails(transaction)}
                      className="text-primary-600 hover:text-primary-900"
                      title="View Details"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredTransactions.length === 0 && (
            <div className="text-center py-12">
              <Receipt className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No transactions found</p>
              {searchTerm && (
                <p className="text-sm text-gray-400 mt-2">
                  Try adjusting your search or filters
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Info Note */}
      <div className="mt-6 card bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <div className="flex items-start gap-3">
          <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800 dark:text-blue-300">
            <p className="font-semibold mb-1">Sales Tracker Active</p>
            <p>This page displays all completed sales transactions from your database. Data is filtered by date range and type for easy tracking and monitoring.</p>
            <p className="mt-2">API Endpoint: <code className="bg-blue-100 dark:bg-blue-800 px-1 py-0.5 rounded">/reports/sales/transactions</code></p>
            <p className="mt-2">Advanced reports and export features will be available in <strong>Phase 5: Reports & Analytics</strong>.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesTracker;
