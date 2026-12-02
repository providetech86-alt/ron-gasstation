import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import SalesTracker from './pages/SalesTracker';
import FuelInventory from './pages/FuelInventory';
import ProductInventory from './pages/ProductInventory';
import Suppliers from './pages/Suppliers';
import FuelDeliveries from './pages/FuelDeliveries';
import Customers from './pages/Customers';
import LoyaltyCards from './pages/LoyaltyCards';
import VoucherCards from './pages/VoucherCards';
import Users from './pages/Users';
import SystemSettings from './pages/SystemSettings';
import SalesReport from './pages/SalesReport';
import FuelSalesReport from './pages/FuelSalesReport';
import ProductSalesReport from './pages/ProductSalesReport';
import CashierPerformanceReport from './pages/CashierPerformanceReport';
import LoyaltyReport from './pages/LoyaltyReport';
import VoucherReport from './pages/VoucherReport';
import InventoryReport from './pages/InventoryReport';
import ProfitabilityReport from './pages/ProfitabilityReport';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              
              {/* POS */}
              <Route 
                path="pos" 
                element={
                  <ProtectedRoute roles={['Administrator', 'Cashier']}>
                    <POS />
                  </ProtectedRoute>
                } 
              />

              {/* Sales */}
              <Route 
                path="sales" 
                element={
                  <ProtectedRoute roles={['Administrator', 'Manager', 'Cashier']}>
                    <SalesTracker />
                  </ProtectedRoute>
                } 
              />

              {/* Inventory Routes */}
              <Route 
                path="inventory/fuel" 
                element={
                  <ProtectedRoute roles={['Administrator', 'Manager']}>
                    <FuelInventory />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="inventory/products" 
                element={
                  <ProtectedRoute roles={['Administrator', 'Manager']}>
                    <ProductInventory />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="inventory/deliveries" 
                element={
                  <ProtectedRoute roles={['Administrator', 'Manager']}>
                    <FuelDeliveries />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="inventory/suppliers" 
                element={
                  <ProtectedRoute roles={['Administrator', 'Manager']}>
                    <Suppliers />
                  </ProtectedRoute>
                } 
              />

              {/* Customer Management */}
              <Route 
                path="customers" 
                element={
                  <ProtectedRoute roles={['Administrator', 'Manager', 'Cashier']}>
                    <Customers />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="loyalty" 
                element={
                  <ProtectedRoute roles={['Administrator', 'Manager', 'Cashier']}>
                    <LoyaltyCards />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="vouchers" 
                element={
                  <ProtectedRoute roles={['Administrator', 'Manager', 'Cashier']}>
                    <VoucherCards />
                  </ProtectedRoute>
                } 
              />

              {/* Reports */}
              <Route path="reports/sales" element={
                <ProtectedRoute roles={['Administrator', 'Manager']}>
                  <SalesReport />
                </ProtectedRoute>
              } />
              <Route path="reports/fuel" element={
                <ProtectedRoute roles={['Administrator', 'Manager']}>
                  <FuelSalesReport />
                </ProtectedRoute>
              } />
              <Route path="reports/products" element={
                <ProtectedRoute roles={['Administrator', 'Manager']}>
                  <ProductSalesReport />
                </ProtectedRoute>
              } />
              <Route path="reports/cashiers" element={
                <ProtectedRoute roles={['Administrator', 'Manager']}>
                  <CashierPerformanceReport />
                </ProtectedRoute>
              } />
              <Route path="reports/inventory" element={
                <ProtectedRoute roles={['Administrator', 'Manager']}>
                  <InventoryReport />
                </ProtectedRoute>
              } />
              <Route path="reports/loyalty" element={
                <ProtectedRoute roles={['Administrator', 'Manager']}>
                  <LoyaltyReport />
                </ProtectedRoute>
              } />
              <Route path="reports/vouchers" element={
                <ProtectedRoute roles={['Administrator', 'Manager']}>
                  <VoucherReport />
                </ProtectedRoute>
              } />
              <Route path="reports/profitability" element={
                <ProtectedRoute roles={['Administrator', 'Manager']}>
                  <ProfitabilityReport />
                </ProtectedRoute>
              } />
              <Route path="reports/custom" element={
                <div className="p-8 text-center">
                  <h2 className="text-2xl font-bold">Custom Report Builder</h2>
                  <p className="text-gray-600 mt-2">Advanced custom reporting coming soon</p>
                </div>
              } />
              <Route path="reports/exports" element={
                <div className="p-8 text-center">
                  <h2 className="text-2xl font-bold">Export Center</h2>
                  <p className="text-gray-600 mt-2">Export and scheduling features coming soon</p>
                </div>
              } />

              {/* System */}
              <Route 
                path="users" 
                element={
                  <ProtectedRoute roles={['Administrator']}>
                    <Users />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="settings" 
                element={
                  <ProtectedRoute roles={['Administrator']}>
                    <SystemSettings />
                  </ProtectedRoute>
                } 
              />
            </Route>

            {/* 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
