import { useState, useEffect } from 'react';
import { 
  Fuel, 
  Package, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus,
  Search,
  User,
  CreditCard,
  Ticket,
  Receipt,
  X
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';

const POS = () => {
  const { API_URL } = useAuth();
  
  // State
  const [activeTab, setActiveTab] = useState('fuel'); // 'fuel' or 'products'
  const [fuelTypes, setFuelTypes] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [amountPaid, setAmountPaid] = useState('');
  const [loading, setLoading] = useState(false);
  const [showFuelPriceModal, setShowFuelPriceModal] = useState(false);
  const [selectedFuel, setSelectedFuel] = useState(null);
  const [fuelPrice, setFuelPrice] = useState('');

  useEffect(() => {
    fetchFuelTypes();
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (activeTab === 'products') {
      fetchProducts();
    }
  }, [searchTerm, selectedCategory]);

  const fetchFuelTypes = async () => {
    try {
      const response = await axios.get(`${API_URL}/pos/fuel-types`, {
        withCredentials: true
      });
      if (response.data.success) {
        setFuelTypes(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching fuel types:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (selectedCategory) params.category_id = selectedCategory;

      const response = await axios.get(`${API_URL}/pos/products`, {
        params,
        withCredentials: true
      });
      if (response.data.success) {
        setProducts(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/pos/categories`, {
        withCredentials: true
      });
      if (response.data.success) {
        setCategories(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const addToCart = (item, type) => {
    if (type === 'fuel') {
      // For fuel, open modal to enter price
      setSelectedFuel(item);
      setFuelPrice('');
      setShowFuelPriceModal(true);
    } else {
      // For products, add directly with quantity 1
      const existingItem = cart.find(i => i.id === item.id && i.type === type);
      
      if (existingItem) {
        updateQuantity(existingItem.id, existingItem.quantity + 1, type);
      } else {
        const cartItem = {
          ...item,
          type,
          quantity: 1,
          total: parseFloat(item.price) * 1
        };
        setCart([...cart, cartItem]);
      }
    }
  };

  const addFuelToCart = () => {
    if (!fuelPrice || parseFloat(fuelPrice) <= 0) {
      Swal.fire('Error', 'Please enter a valid price', 'error');
      return;
    }

    const price = parseFloat(fuelPrice);
    const pricePerLiter = parseFloat(selectedFuel.price);
    const liters = price / pricePerLiter;

    const existingItem = cart.find(i => i.id === selectedFuel.id && i.type === 'fuel');
    
    if (existingItem) {
      // Add to existing fuel in cart (combine quantities)
      updateQuantity(existingItem.id, existingItem.quantity + liters, 'fuel');
    } else {
      const cartItem = {
        ...selectedFuel,
        type: 'fuel',
        quantity: liters,
        total: price,
        priceAmount: price // Store the price amount entered
      };
      setCart([...cart, cartItem]);
    }

    setShowFuelPriceModal(false);
    setSelectedFuel(null);
    setFuelPrice('');
  };

  const updateQuantity = (id, newQuantity, type) => {
    if (newQuantity <= 0) {
      removeFromCart(id, type);
      return;
    }

    setCart(cart.map(item => {
      if (item.id === id && item.type === type) {
        const quantity = type === 'fuel' ? parseFloat(newQuantity) : parseInt(newQuantity);
        return {
          ...item,
          quantity,
          total: quantity * parseFloat(item.price)
        };
      }
      return item;
    }));
  };

  const removeFromCart = (id, type) => {
    setCart(cart.filter(item => !(item.id === id && item.type === type)));
  };

  const clearCart = () => {
    setCart([]);
    setCustomer(null);
    setAmountPaid('');
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.total, 0);
  };

  const calculateTax = () => {
    // Tax can be configured from system settings
    return 0; // 0% tax for now
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const calculateChange = () => {
    const paid = parseFloat(amountPaid) || 0;
    const total = calculateTotal();
    return paid >= total ? paid - total : 0;
  };

  const handleKeyPressOnFuelPrice = (e) => {
    if (e.key === 'Enter') {
      addFuelToCart();
    }
  };

  const setPresetPrice = (amount) => {
    setFuelPrice(amount.toString());
  };

  const processTransaction = async () => {
    if (cart.length === 0) {
      Swal.fire('Error', 'Cart is empty', 'error');
      return;
    }

    const total = calculateTotal();
    const paid = parseFloat(amountPaid) || 0;

    if (paid < total) {
      Swal.fire('Error', 'Insufficient payment amount', 'error');
      return;
    }

    setLoading(true);

    try {
      const transactionData = {
        items: cart.map(item => ({
          id: item.id,
          type: item.type,
          quantity: item.quantity,
          price: item.price,
          total: item.total,
          name: item.type === 'fuel' ? item.fuel_name : item.product_name
        })),
        payment_method: paymentMethod,
        amount_paid: paid,
        customer_id: customer?.id || null,
        discount: 0,
        loyalty_discount: 0,
        voucher_discount: 0,
        tax: calculateTax(),
        loyalty_points_earned: Math.floor(total / 100), // 1 point per 100 pesos
        loyalty_points_redeemed: 0,
        voucher_id: null
      };

      const response = await axios.post(
        `${API_URL}/pos/transaction`,
        transactionData,
        { withCredentials: true }
      );

      if (response.data.success) {
        const saleData = response.data.data;
        
        await Swal.fire({
          icon: 'success',
          title: 'Transaction Complete!',
          html: `
            <div class="text-left">
              <p><strong>Transaction #:</strong> ${saleData.transaction_number}</p>
              <p><strong>Total:</strong> ₱${parseFloat(saleData.total_amount).toFixed(2)}</p>
              <p><strong>Paid:</strong> ₱${parseFloat(saleData.amount_paid).toFixed(2)}</p>
              <p><strong>Change:</strong> ₱${parseFloat(saleData.change_amount).toFixed(2)}</p>
            </div>
          `,
          confirmButtonText: 'Print Receipt',
          showCancelButton: true,
          cancelButtonText: 'Close'
        }).then((result) => {
          if (result.isConfirmed) {
            printReceipt(saleData);
          }
        });

        clearCart();
      }
    } catch (error) {
      Swal.fire('Error', error.response?.data?.message || 'Transaction failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const printReceipt = (saleData) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt - ${saleData.transaction_number}</title>
          <style>
            body { font-family: 'Courier New', monospace; width: 300px; margin: 20px auto; }
            h2 { text-align: center; margin: 10px 0; }
            .header { text-align: center; border-bottom: 2px dashed #000; padding-bottom: 10px; }
            .item { display: flex; justify-content: space-between; margin: 5px 0; }
            .total { border-top: 2px dashed #000; padding-top: 10px; margin-top: 10px; font-weight: bold; }
            .footer { text-align: center; margin-top: 20px; border-top: 2px dashed #000; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>${saleData.branch_name}</h2>
            <p>Transaction #: ${saleData.transaction_number}</p>
            <p>Date: ${new Date(saleData.transaction_date).toLocaleString()}</p>
            <p>Cashier: ${saleData.cashier_name}</p>
            ${saleData.customer_name ? `<p>Customer: ${saleData.customer_name}</p>` : ''}
          </div>
          
          <div class="items">
            ${saleData.items.map(item => `
              <div class="item">
                <span>${item.item_name} x${item.quantity}</span>
                <span>₱${parseFloat(item.total).toFixed(2)}</span>
              </div>
            `).join('')}
          </div>
          
          <div class="total">
            <div class="item">
              <span>Subtotal:</span>
              <span>₱${parseFloat(saleData.subtotal).toFixed(2)}</span>
            </div>
            <div class="item">
              <span>Tax:</span>
              <span>₱${parseFloat(saleData.tax_amount).toFixed(2)}</span>
            </div>
            <div class="item">
              <span>TOTAL:</span>
              <span>₱${parseFloat(saleData.total_amount).toFixed(2)}</span>
            </div>
            <div class="item">
              <span>Paid:</span>
              <span>₱${parseFloat(saleData.amount_paid).toFixed(2)}</span>
            </div>
            <div class="item">
              <span>Change:</span>
              <span>₱${parseFloat(saleData.change_amount).toFixed(2)}</span>
            </div>
          </div>
          
          <div class="footer">
            <p>Thank you for your business!</p>
            <p>Have a safe drive!</p>
          </div>
          
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() {
                window.close();
              }
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Point of Sale</h1>
        <p className="text-gray-600 dark:text-gray-400">Process fuel and product sales</p>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        {/* Left Panel - Products/Fuel */}
        <div className="lg:col-span-2 card overflow-hidden flex flex-col min-h-0">
          {/* Tabs */}
          <div className="flex gap-2 mb-4 border-b border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setActiveTab('fuel')}
              className={`flex items-center gap-2 px-4 py-2 font-medium transition-colors ${
                activeTab === 'fuel'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Fuel className="w-5 h-5" />
              Fuel
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`flex items-center gap-2 px-4 py-2 font-medium transition-colors ${
                activeTab === 'products'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Package className="w-5 h-5" />
              Products
            </button>
          </div>

          {/* Search and Filters */}
          {activeTab === 'products' && (
            <div className="mb-4 flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input-field w-48"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.category_name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Items Grid */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'fuel' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fuelTypes.map(fuel => {
                  const stockPercentage = (parseFloat(fuel.stock) / (parseFloat(fuel.stock) + 1000)) * 100;
                  const isLowStock = fuel.stock < fuel.minimum_stock_level;
                  
                  return (
                    <div
                      key={fuel.id}
                      onClick={() => addToCart(fuel, 'fuel')}
                      className={`p-4 border-2 rounded-lg hover:border-primary-500 cursor-pointer transition-colors ${
                        isLowStock 
                          ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10' 
                          : 'border-gray-200 dark:border-gray-700'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white">{fuel.fuel_name}</h3>
                          <p className="text-xs text-gray-500">{fuel.fuel_code}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-primary-600">₱{parseFloat(fuel.price).toFixed(2)}</p>
                          <p className="text-xs text-gray-500">per liter</p>
                        </div>
                      </div>

                      {/* Stock Progress Bar */}
                      <div className="mb-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Available Stock:</span>
                          <span className={`text-sm font-bold ${isLowStock ? 'text-red-600' : 'text-green-600'}`}>
                            {parseFloat(fuel.stock).toFixed(2)} L
                          </span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              isLowStock
                                ? 'bg-red-500'
                                : stockPercentage > 70
                                ? 'bg-green-500'
                                : 'bg-yellow-500'
                            }`}
                            style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                          ></div>
                        </div>
                        {isLowStock && (
                          <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                            ⚠ Low Stock: {parseFloat(fuel.minimum_stock_level).toFixed(2)} L minimum
                          </p>
                        )}
                      </div>

                      <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded p-2 mb-3">
                        <p className="text-xs text-blue-800 dark:text-blue-300 text-center font-medium">
                          Click to enter price amount
                        </p>
                      </div>

                      {/* Quick Stats */}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-gray-100 dark:bg-gray-700 rounded p-2">
                          <p className="text-gray-600 dark:text-gray-400">Type</p>
                          <p className="font-semibold text-gray-900 dark:text-white">{fuel.fuel_code}</p>
                        </div>
                        <div className={`${isLowStock ? 'bg-red-100 dark:bg-red-900/30' : 'bg-green-100 dark:bg-green-900/30'} rounded p-2`}>
                          <p className={`${isLowStock ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                            {isLowStock ? 'Low Stock' : 'In Stock'}
                          </p>
                          <p className={`font-semibold ${isLowStock ? 'text-red-700 dark:text-red-300' : 'text-green-700 dark:text-green-300'}`}>
                            {isLowStock ? '⚠' : '✓'} {parseFloat(fuel.stock).toFixed(0)}L
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {products.map(product => (
                  <div
                    key={product.id}
                    onClick={() => addToCart(product, 'product')}
                    className="p-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 cursor-pointer transition-colors"
                  >
                    <div className="text-center mb-2">
                      <Package className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                      <h3 className="font-semibold text-sm text-gray-900 dark:text-white">{product.product_name}</h3>
                      <p className="text-xs text-gray-500">{product.category_name}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-primary-600">₱{parseFloat(product.price).toFixed(2)}</p>
                      <p className="text-xs text-gray-500">Stock: {product.stock}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Cart */}
        <div className="card flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              Cart ({cart.length})
            </h2>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto mb-4 space-y-2">
            {cart.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Cart is empty</p>
              </div>
            ) : (
              cart.map((item, index) => (
                <div key={`${item.type}-${item.id}-${index}`} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm text-gray-900 dark:text-white">
                        {item.type === 'fuel' ? item.fuel_name : item.product_name}
                      </h4>
                      <p className="text-xs text-gray-500">
                        ₱{parseFloat(item.price).toFixed(2)} {item.type === 'fuel' ? '/ liter' : '/ piece'}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id, item.type)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - (item.type === 'fuel' ? 1 : 1), item.type)}
                        className="p-1 rounded bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.id, e.target.value, item.type)}
                        className="w-16 px-2 py-1 text-center text-sm border border-gray-300 dark:border-gray-600 rounded"
                        step={item.type === 'fuel' ? '0.1' : '1'}
                        min="0"
                      />
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + (item.type === 'fuel' ? 1 : 1), item.type)}
                        className="p-1 rounded bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-bold text-gray-900 dark:text-white">
                      ₱{item.total.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Summary */}
          {cart.length > 0 && (
            <>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                  <span className="font-medium">₱{calculateSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Tax:</span>
                  <span className="font-medium">₱{calculateTax().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t border-gray-200 dark:border-gray-700 pt-2">
                  <span>Total:</span>
                  <span className="text-primary-600">₱{calculateTotal().toFixed(2)}</span>
                </div>
              </div>

              {/* Payment */}
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="input-field"
                  >
                    <option value="cash">Cash</option>
                    <option value="gcash">GCash</option>
                    <option value="maya">Maya</option>
                    <option value="debit_card">Debit Card</option>
                    <option value="credit_card">Credit Card</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Amount Paid</label>
                  <input
                    type="number"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    placeholder="0.00"
                    className="input-field"
                    step="0.01"
                  />
                </div>

                {amountPaid && parseFloat(amountPaid) >= calculateTotal() && (
                  <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-green-800 dark:text-green-400">Change:</span>
                      <span className="text-lg font-bold text-green-600 dark:text-green-400">
                        ₱{calculateChange().toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}

                <button
                  onClick={processTransaction}
                  disabled={loading || !amountPaid || parseFloat(amountPaid) < calculateTotal()}
                  className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <Receipt className="w-5 h-5" />
                      Complete Transaction
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Fuel Price Modal */}
      {showFuelPriceModal && selectedFuel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Add {selectedFuel.fuel_name}
              </h2>
              <button
                onClick={() => setShowFuelPriceModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Current Price: <span className="font-bold text-primary-600">₱{parseFloat(selectedFuel.price).toFixed(2)}/L</span>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Enter Amount (₱):
                </label>
                <input
                  type="number"
                  value={fuelPrice}
                  onChange={(e) => setFuelPrice(e.target.value)}
                  onKeyPress={handleKeyPressOnFuelPrice}
                  placeholder="e.g., 1000"
                  className="input-field"
                  step="0.01"
                  min="0"
                  autoFocus
                />
              </div>

              {/* Quick Preset Buttons */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Quick Presets:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[500, 1000, 1500, 2000].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setPresetPrice(amount)}
                      className="p-2 text-sm font-medium bg-gray-100 dark:bg-gray-700 hover:bg-primary-100 dark:hover:bg-primary-900 text-gray-900 dark:text-white rounded transition-colors"
                    >
                      ₱{amount}
                    </button>
                  ))}
                </div>
              </div>

              {fuelPrice && parseFloat(fuelPrice) > 0 && (
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    You will get: <span className="font-bold text-primary-600">
                      {(parseFloat(fuelPrice) / parseFloat(selectedFuel.price)).toFixed(2)} L
                    </span>
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowFuelPriceModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={addFuelToCart}
                  disabled={!fuelPrice || parseFloat(fuelPrice) <= 0}
                  className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;
