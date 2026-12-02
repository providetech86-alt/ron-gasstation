import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  CreditCard, 
  Plus, 
  Search, 
  RefreshCw,
  Gift,
  TrendingUp,
  History,
  Eye,
  Zap
} from 'lucide-react';
import Swal from 'sweetalert2';

const LoyaltyCards = () => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('active');
  const [stats, setStats] = useState({
    totalActiveCards: 0,
    totalPointsIssued: 0,
    totalPointsRedeemed: 0,
    avgPointsPerCard: 0
  });

  const API_URL = 'http://localhost/ron-gasstation/backend';

  useEffect(() => {
    fetchCards();
    fetchStats();
  }, [filterStatus]);

  const fetchCards = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/loyalty/cards`, {
        params: { 
          search: searchTerm,
          status: filterStatus
        },
        withCredentials: true
      });
      
      if (response.data.success) {
        setCards(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching cards:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to load loyalty cards'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/loyalty/stats`, {
        withCredentials: true
      });
      
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleIssueCard = async () => {
    const { value: customerId } = await Swal.fire({
      title: 'Issue New Loyalty Card',
      html: `
        <div class="space-y-4">
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Customer ID</label>
            <input id="customer-id" class="swal2-input" placeholder="Enter customer ID" type="number">
            <p class="text-xs text-gray-500 mt-1">Use customer ID from customer database</p>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Issue Card',
      preConfirm: () => {
        const id = document.getElementById('customer-id').value;
        if (!id) {
          Swal.showValidationMessage('Please enter a customer ID');
          return false;
        }
        return id;
      }
    });

    if (customerId) {
      try {
        const response = await axios.post(
          `${API_URL}/loyalty/cards`,
          { customer_id: customerId },
          { withCredentials: true }
        );

        if (response.data.success) {
          Swal.fire({
            icon: 'success',
            title: 'Card Issued!',
            html: `
              <p>Card Number: <strong>${response.data.data.card_number}</strong></p>
            `,
            timer: 3000
          });
          fetchCards();
          fetchStats();
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to issue card'
        });
      }
    }
  };

  const handleAddPoints = async (card) => {
    const { value: formValues } = await Swal.fire({
      title: `Add Points to ${card.first_name} ${card.last_name}`,
      html: `
        <div class="space-y-4">
          <div class="text-left">
            <p class="text-sm text-gray-600 mb-2">Current Points: <strong>${card.current_points}</strong></p>
            <label class="block text-sm font-medium text-gray-700 mb-1">Points to Add</label>
            <input id="points" class="swal2-input" placeholder="Enter points" type="number" min="1">
          </div>
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea id="notes" class="swal2-textarea" placeholder="Reason for adding points"></textarea>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Add Points',
      preConfirm: () => {
        const points = document.getElementById('points').value;
        const notes = document.getElementById('notes').value;
        
        if (!points || points <= 0) {
          Swal.showValidationMessage('Please enter valid points');
          return false;
        }
        
        return {
          loyalty_card_id: card.id,
          points: parseInt(points),
          notes: notes || 'Points earned from purchase'
        };
      }
    });

    if (formValues) {
      try {
        const response = await axios.post(
          `${API_URL}/loyalty/points/add`,
          formValues,
          { withCredentials: true }
        );

        if (response.data.success) {
          Swal.fire({
            icon: 'success',
            title: 'Points Added!',
            html: `
              <p>Previous: ${response.data.data.previous_points}</p>
              <p>Added: +${response.data.data.points_added}</p>
              <p class="font-bold">New Total: ${response.data.data.new_points}</p>
            `,
            timer: 3000
          });
          fetchCards();
          fetchStats();
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to add points'
        });
      }
    }
  };

  const handleRedeemPoints = async (card) => {
    const { value: formValues } = await Swal.fire({
      title: `Redeem Points for ${card.first_name} ${card.last_name}`,
      html: `
        <div class="space-y-4">
          <div class="text-left">
            <p class="text-sm text-gray-600 mb-2">Available Points: <strong>${card.current_points}</strong></p>
            <label class="block text-sm font-medium text-gray-700 mb-1">Points to Redeem</label>
            <input id="points" class="swal2-input" placeholder="Enter points" type="number" min="1" max="${card.current_points}">
          </div>
          <div class="text-left">
            <label class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea id="notes" class="swal2-textarea" placeholder="Reason for redemption"></textarea>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Redeem Points',
      preConfirm: () => {
        const points = document.getElementById('points').value;
        const notes = document.getElementById('notes').value;
        
        if (!points || points <= 0 || points > card.current_points) {
          Swal.showValidationMessage('Please enter valid points (not more than available)');
          return false;
        }
        
        return {
          loyalty_card_id: card.id,
          points: parseInt(points),
          notes: notes || 'Points redeemed for discount'
        };
      }
    });

    if (formValues) {
      try {
        const response = await axios.post(
          `${API_URL}/loyalty/points/redeem`,
          formValues,
          { withCredentials: true }
        );

        if (response.data.success) {
          Swal.fire({
            icon: 'success',
            title: 'Points Redeemed!',
            html: `
              <p>Previous: ${response.data.data.previous_points}</p>
              <p>Redeemed: -${response.data.data.points_redeemed}</p>
              <p class="font-bold">New Total: ${response.data.data.new_points}</p>
            `,
            timer: 3000
          });
          fetchCards();
          fetchStats();
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to redeem points'
        });
      }
    }
  };

  const handleViewHistory = async (card) => {
    try {
      const response = await axios.get(
        `${API_URL}/loyalty/cards/${card.id}/history`,
        { withCredentials: true }
      );

      if (response.data.success) {
        const history = response.data.data;
        const historyHTML = history.length > 0
          ? history.slice(0, 10).map(tx => `
              <tr class="border-b border-gray-200">
                <td class="py-2 px-2 text-sm">${new Date(tx.transaction_date).toLocaleString()}</td>
                <td class="py-2 px-2 text-sm"><span class="px-2 py-1 rounded text-xs font-semibold ${
                  tx.transaction_type === 'earn' 
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }">${tx.transaction_type.toUpperCase()}</span></td>
                <td class="py-2 px-2 text-sm text-right">${tx.points_earned}</td>
                <td class="py-2 px-2 text-sm">${tx.notes}</td>
              </tr>
            `).join('')
          : '<tr><td colspan="4" class="py-4 text-center text-gray-500">No history</td></tr>';

        Swal.fire({
          title: `Points History - ${card.first_name} ${card.last_name}`,
          html: `
            <div class="text-left overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="border-b-2 border-gray-300">
                    <th class="py-2 px-2 text-left text-xs font-semibold">Date</th>
                    <th class="py-2 px-2 text-left text-xs font-semibold">Type</th>
                    <th class="py-2 px-2 text-right text-xs font-semibold">Points</th>
                    <th class="py-2 px-2 text-left text-xs font-semibold">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  ${historyHTML}
                </tbody>
              </table>
            </div>
          `,
          width: '800px',
          confirmButtonText: 'Close'
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load history'
      });
    }
  };

  const filteredCards = cards.filter(card =>
    card.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    card.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    card.card_number.includes(searchTerm) ||
    card.phone_number?.includes(searchTerm)
  );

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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Loyalty Cards</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage customer loyalty programs</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleIssueCard}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Issue Card
          </button>
          <button
            onClick={fetchCards}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Cards</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {stats.totalActiveCards}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Points Issued</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {parseInt(stats.totalPointsIssued).toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Points Redeemed</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {parseInt(stats.totalPointsRedeemed).toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
              <Gift className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Points/Card</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {stats.avgPointsPerCard}
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name or card number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10 w-full"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input w-48"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="">All</option>
        </select>
      </div>

      {/* Loyalty Cards Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Card Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Tier
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Points
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Issued
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredCards.map((card) => (
                <tr key={card.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {card.first_name} {card.last_name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {card.phone_number}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <code className="text-sm bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-900 dark:text-white">
                      {card.card_number}
                    </code>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {card.tier_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <span className="text-sm font-bold text-primary-600 dark:text-primary-400">
                      {card.current_points.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {new Date(card.card_issued_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleAddPoints(card)}
                        className="text-green-600 hover:text-green-900"
                        title="Add Points"
                      >
                        <TrendingUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleRedeemPoints(card)}
                        className="text-purple-600 hover:text-purple-900"
                        title="Redeem Points"
                      >
                        <Gift className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleViewHistory(card)}
                        className="text-blue-600 hover:text-blue-900"
                        title="View History"
                      >
                        <History className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredCards.length === 0 && (
            <div className="text-center py-12">
              <CreditCard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No loyalty cards found</p>
            </div>
          )}
        </div>
      </div>

      {/* Info Note */}
      <div className="mt-6 card bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <div className="text-sm text-blue-800 dark:text-blue-300">
          <p className="font-semibold mb-1">💡 Loyalty Program Features:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Issue loyalty cards to customers</li>
            <li>Earn points from purchases (automatically or manually)</li>
            <li>Redeem points for discounts</li>
            <li>Automatic tier upgrades based on points</li>
            <li>Track all point transactions</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LoyaltyCards;
