import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  TrendingUp, 
  Fuel, 
  Package, 
  Truck, 
  Users, 
  CreditCard, 
  Ticket, 
  FileText, 
  Settings, 
  Store
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { user, isRole } = useAuth();

  const menuItems = [
    {
      title: 'MAIN MENU',
      items: [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', roles: ['Administrator', 'Manager', 'Cashier'] },
        { icon: ShoppingCart, label: 'Point of Sale', path: '/pos', roles: ['Administrator', 'Cashier'] },
        { icon: TrendingUp, label: 'Sales Tracker', path: '/sales', roles: ['Administrator', 'Manager', 'Cashier'] },
      ]
    },
    {
      title: 'INVENTORY',
      items: [
        { icon: Fuel, label: 'Fuel Inventory', path: '/inventory/fuel', roles: ['Administrator', 'Manager'] },
        { icon: Package, label: 'Product Inventory', path: '/inventory/products', roles: ['Administrator', 'Manager'] },
        { icon: Truck, label: 'Fuel Deliveries', path: '/inventory/deliveries', roles: ['Administrator', 'Manager'] },
        { icon: Store, label: 'Suppliers', path: '/inventory/suppliers', roles: ['Administrator', 'Manager'] },
      ]
    },
    {
      title: 'CUSTOMER MANAGEMENT',
      items: [
        { icon: Users, label: 'Customers', path: '/customers', roles: ['Administrator', 'Manager', 'Cashier'] },
        { icon: CreditCard, label: 'Loyalty Card Points', path: '/loyalty', roles: ['Administrator', 'Manager', 'Cashier'] },
        { icon: Ticket, label: 'Voucher Card Points', path: '/vouchers', roles: ['Administrator', 'Manager'] },
      ]
    },
    {
      title: 'REPORTS',
      items: [
        { icon: FileText, label: 'Sales Reports', path: '/reports/sales', roles: ['Administrator', 'Manager'] },
        { icon: Fuel, label: 'Fuel Sales Reports', path: '/reports/fuel', roles: ['Administrator', 'Manager'] },
        { icon: Package, label: 'Inventory Reports', path: '/reports/inventory', roles: ['Administrator', 'Manager'] },
        { icon: CreditCard, label: 'Loyalty Reports', path: '/reports/loyalty', roles: ['Administrator', 'Manager'] },
        { icon: Ticket, label: 'Voucher Reports', path: '/reports/vouchers', roles: ['Administrator', 'Manager'] },
      ]
    },
    {
      title: 'SYSTEM',
      items: [
        { icon: Users, label: 'User Management', path: '/users', roles: ['Administrator'] },
        { icon: Settings, label: 'General Settings', path: '/settings', roles: ['Administrator'] },
      ]
    }
  ];

  const isActive = (path) => location.pathname === path;

  const canAccessItem = (roles) => {
    if (!user) return false;
    return roles.includes(user.role_name);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:sticky top-0 left-0 z-50 h-screen w-64 
        bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        overflow-y-auto
      `}>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
              <Fuel className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">Gas Station</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Management System</p>
            </div>
          </div>

          <nav className="space-y-6">
            {menuItems.map((section, idx) => (
              <div key={idx}>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                  {section.title}
                </h3>
                <ul className="space-y-1">
                  {section.items.map((item, itemIdx) => {
                    if (!canAccessItem(item.roles)) return null;
                    
                    const Icon = item.icon;
                    return (
                      <li key={itemIdx}>
                        <Link
                          to={item.path}
                          onClick={onClose}
                          className={`
                            flex items-center gap-3 px-3 py-2 rounded-lg transition-colors
                            ${isActive(item.path)
                              ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }
                          `}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-sm font-medium">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
