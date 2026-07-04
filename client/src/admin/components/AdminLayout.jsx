import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import { Menu, Bell, User } from 'lucide-react';
import './AdminLayout.css';

const pageTitles = {
  '/admin': 'Dashboard',
  '/admin/orders': 'Orders',
  '/admin/products': 'Products',
  '/admin/payments': 'Payments',
};

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || 'Admin';

  return (
    <div className="admin-layout">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="admin-layout-main">
        <header className="admin-layout-header">
          <div className="admin-layout-header-left">
            <button
              className="admin-layout-menu-btn"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>
            <h2 className="admin-layout-page-title">{pageTitle}</h2>
          </div>
          <div className="admin-layout-header-right">
            <button className="admin-layout-header-icon">
              <Bell size={20} />
            </button>
            <div className="admin-layout-admin-info">
              <div className="admin-layout-admin-avatar">
                <User size={18} />
              </div>
              <span className="admin-layout-admin-name">Admin</span>
            </div>
          </div>
        </header>
        <main className="admin-layout-content">
          {children}
        </main>
      </div>
    </div>
  );
}
