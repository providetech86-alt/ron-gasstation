import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost/ron-gasstation/backend';

export default function SystemSettings() {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);

  // General Settings
  const [generalSettings, setGeneralSettings] = useState({
    app_name: 'Ron Gas Station',
    timezone: 'Asia/Manila',
    currency: 'PHP',
    maintenance_mode: 'off',
    auto_logout_minutes: '30'
  });

  // Business Settings
  const [businessSettings, setBusinessSettings] = useState({
    business_name: '',
    business_address: '',
    business_phone: '',
    business_email: '',
    business_registration: '',
    tax_identification_number: ''
  });

  // Receipt Settings
  const [receiptSettings, setReceiptSettings] = useState({
    receipt_header: 'Thank you for your purchase!',
    receipt_footer: 'Please come again!',
    receipt_print_width: '40',
    show_loyalty_points: 'yes',
    show_tax_breakdown: 'yes'
  });

  // Loyalty Settings
  const [loyaltySettings, setLoyaltySettings] = useState({
    loyalty_points_per_peso: '1',
    loyalty_enabled: 'yes',
    min_purchase_for_points: '100',
    points_expiry_days: '365'
  });

  // Fetch all settings
  const fetchAllSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const [general, business, receipt, loyalty, logs] = await Promise.all([
        axios.get(`${API_BASE}/settings/general`, { withCredentials: true }),
        axios.get(`${API_BASE}/settings/business`, { withCredentials: true }),
        axios.get(`${API_BASE}/settings/receipt`, { withCredentials: true }),
        axios.get(`${API_BASE}/settings/loyalty`, { withCredentials: true }),
        axios.get(`${API_BASE}/settings/audit-logs?per_page=10`, { withCredentials: true })
      ]);

      console.log('General settings response:', general.data);
      console.log('Business settings response:', business.data);
      console.log('Receipt settings response:', receipt.data);
      console.log('Loyalty settings response:', loyalty.data);
      console.log('Audit logs response:', logs.data);

      // Extract data properly
      const generalData = general.data.data || general.data || {};
      const businessData = business.data.data || business.data || {};
      const receiptData = receipt.data.data || receipt.data || {};
      const loyaltyData = loyalty.data.data || loyalty.data || {};

      // Set state with retrieved data or defaults
      setGeneralSettings(prev => ({ ...prev, ...generalData }));
      setBusinessSettings(prev => ({ ...prev, ...businessData }));
      setReceiptSettings(prev => ({ ...prev, ...receiptData }));
      setLoyaltySettings(prev => ({ ...prev, ...loyaltyData }));
      setAuditLogs((logs.data.data && logs.data.data.logs) || logs.data.logs || []);
    } catch (err) {
      setError(`Failed to load settings: ${err.message}`);
      console.error('Fetch settings error:', err);
      console.error('Response:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllSettings();
  }, []);

  // Handle general settings change
  const handleGeneralChange = (e) => {
    const { name, value } = e.target;
    setGeneralSettings(prev => ({ ...prev, [name]: value }));
  };

  // Handle business settings change
  const handleBusinessChange = (e) => {
    const { name, value } = e.target;
    setBusinessSettings(prev => ({ ...prev, [name]: value }));
  };

  // Handle receipt settings change
  const handleReceiptChange = (e) => {
    const { name, value } = e.target;
    setReceiptSettings(prev => ({ ...prev, [name]: value }));
  };

  // Handle loyalty settings change
  const handleLoyaltyChange = (e) => {
    const { name, value } = e.target;
    setLoyaltySettings(prev => ({ ...prev, [name]: value }));
  };

  // Save general settings
  const saveGeneralSettings = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await axios.put(
        `${API_BASE}/settings/general`,
        generalSettings,
        { withCredentials: true }
      );
      setSuccess('General settings saved successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save general settings');
      console.error('Save general error:', err);
    } finally {
      setSaving(false);
    }
  };

  // Save business settings
  const saveBusinessSettings = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await axios.put(
        `${API_BASE}/settings/business`,
        businessSettings,
        { withCredentials: true }
      );
      setSuccess('Business settings saved successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save business settings');
      console.error('Save business error:', err);
    } finally {
      setSaving(false);
    }
  };

  // Save receipt settings
  const saveReceiptSettings = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await axios.put(
        `${API_BASE}/settings/receipt`,
        receiptSettings,
        { withCredentials: true }
      );
      setSuccess('Receipt settings saved successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save receipt settings');
      console.error('Save receipt error:', err);
    } finally {
      setSaving(false);
    }
  };

  // Save loyalty settings
  const saveLoyaltySettings = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await axios.put(
        `${API_BASE}/settings/loyalty`,
        loyaltySettings,
        { withCredentials: true }
      );
      setSuccess('Loyalty settings saved successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save loyalty settings');
      console.error('Save loyalty error:', err);
    } finally {
      setSaving(false);
    }
  };

  // Create database backup
  const createBackup = async () => {
    if (!confirm('Create a database backup? This may take a few moments.')) return;

    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await axios.post(
        `${API_BASE}/settings/database-backup`,
        {},
        { withCredentials: true }
      );
      setSuccess(`Backup created: ${response.data.data.filename} (${response.data.data.formatted_size})`);
      setTimeout(() => setSuccess(null), 5000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create backup');
      console.error('Backup error:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="mb-4 text-gray-600 dark:text-gray-400">Loading settings...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            System Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Configure system-wide settings and preferences
          </p>
        </div>

        {/* Success/Error messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-green-600 dark:text-green-400">
            {success}
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex gap-8">
            {['general', 'business', 'receipt', 'loyalty', 'audit-logs'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 font-medium transition-colors ${
                  activeTab === tab
                    ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1).replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 border border-gray-200 dark:border-gray-700 min-h-96">
          {/* General Settings Tab */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">
                General Settings
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Application Name
                  </label>
                  <input
                    type="text"
                    name="app_name"
                    value={generalSettings.app_name || ''}
                    onChange={handleGeneralChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Timezone
                  </label>
                  <select
                    name="timezone"
                    value={generalSettings.timezone || 'Asia/Manila'}
                    onChange={handleGeneralChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  >
                    <option value="Asia/Manila">Asia/Manila (Philippines)</option>
                    <option value="Asia/Bangkok">Asia/Bangkok (Thailand)</option>
                    <option value="Asia/Jakarta">Asia/Jakarta (Indonesia)</option>
                    <option value="America/New_York">America/New_York</option>
                    <option value="Europe/London">Europe/London</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Currency
                  </label>
                  <select
                    name="currency"
                    value={generalSettings.currency || 'PHP'}
                    onChange={handleGeneralChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  >
                    <option value="PHP">PHP - Philippine Peso</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="THB">THB - Thai Baht</option>
                    <option value="IDR">IDR - Indonesian Rupiah</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Auto Logout (minutes)
                  </label>
                  <input
                    type="number"
                    name="auto_logout_minutes"
                    value={generalSettings.auto_logout_minutes || '30'}
                    onChange={handleGeneralChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Maintenance Mode
                  </label>
                  <select
                    name="maintenance_mode"
                    value={generalSettings.maintenance_mode || 'off'}
                    onChange={handleGeneralChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  >
                    <option value="off">Off</option>
                    <option value="on">On</option>
                  </select>
                </div>
              </div>

              <button
                onClick={saveGeneralSettings}
                disabled={saving}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:bg-gray-400"
              >
                {saving ? 'Saving...' : 'Save General Settings'}
              </button>
            </div>
          )}

          {/* Business Settings Tab */}
          {activeTab === 'business' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">
                Business Settings
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Business Name
                  </label>
                  <input
                    type="text"
                    name="business_name"
                    value={businessSettings.business_name || ''}
                    onChange={handleBusinessChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Business Address
                  </label>
                  <textarea
                    name="business_address"
                    value={businessSettings.business_address || ''}
                    onChange={handleBusinessChange}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Business Phone
                  </label>
                  <input
                    type="tel"
                    name="business_phone"
                    value={businessSettings.business_phone || ''}
                    onChange={handleBusinessChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Business Email
                  </label>
                  <input
                    type="email"
                    name="business_email"
                    value={businessSettings.business_email || ''}
                    onChange={handleBusinessChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Business Registration #
                  </label>
                  <input
                    type="text"
                    name="business_registration"
                    value={businessSettings.business_registration || ''}
                    onChange={handleBusinessChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tax Identification #
                  </label>
                  <input
                    type="text"
                    name="tax_identification_number"
                    value={businessSettings.tax_identification_number || ''}
                    onChange={handleBusinessChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>
              </div>

              <button
                onClick={saveBusinessSettings}
                disabled={saving}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:bg-gray-400"
              >
                {saving ? 'Saving...' : 'Save Business Settings'}
              </button>
            </div>
          )}

          {/* Receipt Settings Tab */}
          {activeTab === 'receipt' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">
                Receipt Settings
              </h2>

              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Receipt Header
                  </label>
                  <textarea
                    name="receipt_header"
                    value={receiptSettings.receipt_header || ''}
                    onChange={handleReceiptChange}
                    rows="3"
                    placeholder="Text to appear at the top of receipts"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Receipt Footer
                  </label>
                  <textarea
                    name="receipt_footer"
                    value={receiptSettings.receipt_footer || ''}
                    onChange={handleReceiptChange}
                    rows="3"
                    placeholder="Text to appear at the bottom of receipts"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Receipt Print Width (characters)
                  </label>
                  <input
                    type="number"
                    name="receipt_print_width"
                    value={receiptSettings.receipt_print_width || '40'}
                    onChange={handleReceiptChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Show Loyalty Points
                  </label>
                  <select
                    name="show_loyalty_points"
                    value={receiptSettings.show_loyalty_points || 'yes'}
                    onChange={handleReceiptChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Show Tax Breakdown
                  </label>
                  <select
                    name="show_tax_breakdown"
                    value={receiptSettings.show_tax_breakdown || 'yes'}
                    onChange={handleReceiptChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
              </div>

              <button
                onClick={saveReceiptSettings}
                disabled={saving}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:bg-gray-400"
              >
                {saving ? 'Saving...' : 'Save Receipt Settings'}
              </button>
            </div>
          )}

          {/* Loyalty Settings Tab */}
          {activeTab === 'loyalty' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">
                Loyalty Program Settings
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Loyalty Enabled
                  </label>
                  <select
                    name="loyalty_enabled"
                    value={loyaltySettings.loyalty_enabled || 'yes'}
                    onChange={handleLoyaltyChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Points per Peso
                  </label>
                  <input
                    type="number"
                    name="loyalty_points_per_peso"
                    value={loyaltySettings.loyalty_points_per_peso || '1'}
                    onChange={handleLoyaltyChange}
                    step="0.01"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Minimum Purchase for Points (PHP)
                  </label>
                  <input
                    type="number"
                    name="min_purchase_for_points"
                    value={loyaltySettings.min_purchase_for_points || '100'}
                    onChange={handleLoyaltyChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Points Expiry (days)
                  </label>
                  <input
                    type="number"
                    name="points_expiry_days"
                    value={loyaltySettings.points_expiry_days || '365'}
                    onChange={handleLoyaltyChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                  />
                </div>
              </div>

              <button
                onClick={saveLoyaltySettings}
                disabled={saving}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:bg-gray-400"
              >
                {saving ? 'Saving...' : 'Save Loyalty Settings'}
              </button>
            </div>
          )}

          {/* Audit Logs Tab */}
          {activeTab === 'audit-logs' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                  Audit Logs
                </h2>
                <button
                  onClick={createBackup}
                  disabled={saving}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:bg-gray-400"
                >
                  {saving ? 'Creating Backup...' : 'Create Database Backup'}
                </button>
              </div>

              {auditLogs.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  No audit logs found
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                          Date/Time
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                          User
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                          Action
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                          Description
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                          Table
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map(log => (
                        <tr key={log.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="px-4 py-3 text-gray-800 dark:text-gray-200">
                            {new Date(log.created_at).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-gray-800 dark:text-gray-200">
                            {log.user_email}
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded text-xs font-medium">
                              {log.action}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-800 dark:text-gray-200">
                            {log.description}
                          </td>
                          <td className="px-4 py-3 text-gray-800 dark:text-gray-200">
                            {log.table_name}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
