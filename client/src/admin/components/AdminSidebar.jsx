import { NavLink, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  CreditCard,
  LogOut,
  Leaf,
  X,
  Store,
} from 'lucide-react';
import './AdminSidebar.css';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
];

export default function AdminSidebar({ isOpen, onClose }) {
  const { logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      {isOpen && <div className="admin-sidebar-overlay" onClick={onClose} />}
      <aside className={`admin-sidebar ${isOpen ? 'admin-sidebar--open' : ''}`}>
        <div className="admin-sidebar-brand" style={{ padding: '20px 0', justifyContent: 'center' }}>
          <img src="/logo.png" alt="IndeSpice" style={{ height: '60px', objectFit: 'contain' }} />
        </div>
          <button className="admin-sidebar-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/admin'}
              className={({ isActive }) =>
                `admin-sidebar-nav-item ${isActive ? 'admin-sidebar-nav-item--active' : ''}`
              }
              onClick={onClose}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <NavLink to="/" className="admin-sidebar-nav-item admin-sidebar-back" onClick={onClose}>
            <Store size={20} />
            <span>Back to Store</span>
          </NavLink>
          <button className="admin-sidebar-nav-item admin-sidebar-logout" onClick={handleLogout}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
