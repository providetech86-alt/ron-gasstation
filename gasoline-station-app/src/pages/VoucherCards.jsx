import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, Search, Eye, Copy } from 'lucide-react';
import Swal from 'sweetalert2';

const VoucherCards = () => {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    voucher_code: '',
    voucher_name: '',
    voucher_type: 'fixed_amount',
    voucher_value: '',
    required_points: '',
    minimum_purchase: '',
    maximum_discount: '',
    valid_from: '',
    valid_until: '',
    max_usage: '',
    usage_per_customer: '',
    status: 'active'
  });

  const API_URL = 'http://localhost/ron-gasstation/backend';

  // Fetch vouchers
  const fetchVouchers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (status) params.append('status', status);

      const response = await axios.get(`${API_URL}/vouchers?${params}`, {
        withCredentials: true
      });

      setVouchers(response.data.data || []);
    } catch (error) {
      console.error('Error fetching vouchers:', error);
      Swal.fire('Error', 'Failed to fetch vouchers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, [search, status]);

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await axios.put(`${API_URL}/vouchers/${editingId}`, formData, {
          withCredentials: true
        });
        Swal.fire('Success', 'Voucher updated successfully', 'success');
      } else {
        await axios.post(`${API_URL}/vouchers`, formData, {
          withCredentials: true
        });
        Swal.fire('Success', 'Voucher created successfully', 'success');
      }

      setShowForm(false);
      setFormData({
        voucher_code: '',
        voucher_name: '',
        voucher_type: 'fixed_amount',
        voucher_value: '',
        required_points: '',
        minimum_purchase: '',
        maximum_discount: '',
        valid_from: '',
        valid_until: '',
        max_usage: '',
        usage_per_customer: '',
        status: 'active'
      });
      setEditingId(null);
      fetchVouchers();
    } catch (error) {
      console.error('Error saving voucher:', error);
      Swal.fire('Error', error.response?.data?.message || 'Failed to save voucher', 'error');
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Delete Voucher?',
      text: 'This action cannot be undone',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Delete'
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(`${API_URL}/vouchers/${id}`, {
          withCredentials: true
        });
        Swal.fire('Success', 'Voucher deleted successfully', 'success');
        fetchVouchers();
      } catch (error) {
        Swal.fire('Error', 'Failed to delete voucher', 'error');
      }
    }
  };

  // Handle edit
  const handleEdit = (voucher) => {
    setFormData(voucher);
    setEditingId(voucher.id);
    setShowForm(true);
  };

  // Get voucher type badge color
  const getTypeColor = (type) => {
    const colors = {
      fixed_amount: 'bg-blue-100 text-blue-800',
      percentage: 'bg-green-100 text-green-800',
      fuel_per_liter: 'bg-purple-100 text-purple-800',
      free_fuel: 'bg-orange-100 text-orange-800',
      product_discount: 'bg-pink-100 text-pink-800',
      points_based: 'bg-yellow-100 text-yellow-800',
      promotional: 'bg-red-100 text-red-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  // Copy code to clipboard
  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code);
    Swal.fire({
      title: 'Copied!',
      text: `Code ${code} copied to clipboard`,
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    });
  };

  return (
    <div className="p-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
          Voucher Cards
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Manage vouchers with points-based redemption
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Search voucher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
            />
          </div>

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="expired">Expired</option>
          </select>

          {/* Add Button */}
          <button
            onClick={() => {
              setFormData({
                voucher_code: '',
                voucher_name: '',
                voucher_type: 'fixed_amount',
                voucher_value: '',
                required_points: '',
                minimum_purchase: '',
                maximum_discount: '',
                valid_from: '',
                valid_until: '',
                max_usage: '',
                usage_per_customer: '',
                status: 'active'
              });
              setEditingId(null);
              setShowForm(true);
            }}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 justify-center transition"
          >
            <Plus size={20} />
            Add Voucher
          </button>

          {/* Loading Indicator */}
          {loading && (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
            </div>
          )}
        </div>
      </div>

      {/* Vouchers Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-100 dark:bg-slate-700 border-b border-slate-200 dark:border-slate-600">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white">Code</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white">Type</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white">Value</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white">Points Required</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white">Usage</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900 dark:text-white">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-600">
              {vouchers.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                    {loading ? 'Loading...' : 'No vouchers found'}
                  </td>
                </tr>
              ) : (
                vouchers.map((voucher) => (
                  <tr key={voucher.id} className="hover:bg-slate-50 dark:hover:bg-slate-700 transition">
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <code className="bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded text-xs font-mono">
                          {voucher.voucher_code}
                        </code>
                        <button
                          onClick={() => copyToClipboard(voucher.voucher_code)}
                          className="text-slate-500 hover:text-blue-500 transition"
                          title="Copy code"
                        >
                          <Copy size={16} />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-white">
                      {voucher.voucher_name}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getTypeColor(voucher.voucher_type)}`}>
                        {voucher.voucher_type.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">
                      {voucher.voucher_type === 'percentage' ? `${voucher.voucher_value}%` : `₱${parseFloat(voucher.voucher_value).toFixed(2)}`}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {voucher.required_points ? (
                        <div className="flex items-center gap-1">
                          <span className="text-yellow-600 dark:text-yellow-400 font-semibold">
                            {voucher.required_points} pts
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        voucher.status === 'active'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : voucher.status === 'inactive'
                          ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      }`}>
                        {voucher.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          Issued: {voucher.total_issued || 0}
                        </span>
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          Redeemed: {voucher.total_redeemed || 0}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(voucher)}
                          className="text-blue-500 hover:text-blue-700 transition"
                          title="Edit"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(voucher.id)}
                          className="text-red-500 hover:text-red-700 transition"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="sticky top-0 bg-slate-100 dark:bg-slate-700 px-6 py-4 border-b border-slate-200 dark:border-slate-600 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {editingId ? 'Edit Voucher' : 'Create New Voucher'}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Voucher Code */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Voucher Code *
                  </label>
                  <input
                    type="text"
                    value={formData.voucher_code}
                    onChange={(e) => setFormData({ ...formData, voucher_code: e.target.value })}
                    placeholder="e.g., POINTS-100-10"
                    required
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  />
                </div>

                {/* Voucher Name */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Voucher Name *
                  </label>
                  <input
                    type="text"
                    value={formData.voucher_name}
                    onChange={(e) => setFormData({ ...formData, voucher_name: e.target.value })}
                    placeholder="e.g., 100 Points Off"
                    required
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  />
                </div>

                {/* Voucher Type */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Type *
                  </label>
                  <select
                    value={formData.voucher_type}
                    onChange={(e) => setFormData({ ...formData, voucher_type: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  >
                    <option value="fixed_amount">Fixed Amount (₱)</option>
                    <option value="percentage">Percentage (%)</option>
                    <option value="fuel_per_liter">Fuel Per Liter</option>
                    <option value="free_fuel">Free Fuel</option>
                    <option value="product_discount">Product Discount</option>
                    <option value="points_based">Points-Based</option>
                    <option value="promotional">Promotional</option>
                  </select>
                </div>

                {/* Voucher Value */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Value *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.voucher_value}
                    onChange={(e) => setFormData({ ...formData, voucher_value: e.target.value })}
                    placeholder="e.g., 10 or 10.50"
                    required
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  />
                </div>

                {/* Required Points */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Required Points (for points-based)
                  </label>
                  <input
                    type="number"
                    value={formData.required_points}
                    onChange={(e) => setFormData({ ...formData, required_points: e.target.value })}
                    placeholder="e.g., 100"
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  />
                </div>

                {/* Minimum Purchase */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Minimum Purchase
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.minimum_purchase}
                    onChange={(e) => setFormData({ ...formData, minimum_purchase: e.target.value })}
                    placeholder="e.g., 100"
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  />
                </div>

                {/* Maximum Discount */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Maximum Discount Cap
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.maximum_discount}
                    onChange={(e) => setFormData({ ...formData, maximum_discount: e.target.value })}
                    placeholder="e.g., 500"
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  />
                </div>

                {/* Valid From */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Valid From *
                  </label>
                  <input
                    type="date"
                    value={formData.valid_from}
                    onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  />
                </div>

                {/* Valid Until */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Valid Until *
                  </label>
                  <input
                    type="date"
                    value={formData.valid_until}
                    onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  />
                </div>

                {/* Max Usage */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Max Total Usage
                  </label>
                  <input
                    type="number"
                    value={formData.max_usage}
                    onChange={(e) => setFormData({ ...formData, max_usage: e.target.value })}
                    placeholder="e.g., 100"
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  />
                </div>

                {/* Usage Per Customer */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Usage Per Customer
                  </label>
                  <input
                    type="number"
                    value={formData.usage_per_customer}
                    onChange={(e) => setFormData({ ...formData, usage_per_customer: e.target.value })}
                    placeholder="e.g., 1"
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-6 border-t border-slate-200 dark:border-slate-600">
                <button
                  type="submit"
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg font-semibold transition"
                >
                  {editingId ? 'Update Voucher' : 'Create Voucher'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-700 text-slate-900 dark:text-white py-2 rounded-lg font-semibold transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoucherCards;
