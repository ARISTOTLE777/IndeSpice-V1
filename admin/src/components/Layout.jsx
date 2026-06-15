import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Menu, Bell, User } from 'lucide-react';
import './Layout.css';

const pageTitles = {
  '/': 'Dashboard',
  '/orders': 'Orders',
  '/products': 'Products',
  '/shop-settings': 'Shop Settings',
  '/payments': 'Payments',
};

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || 'Admin';

  return (
    <div className="layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="layout-main">
        <header className="layout-header">
          <div className="layout-header-left">
            <button
              className="layout-menu-btn"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>
            <h2 className="layout-page-title">{pageTitle}</h2>
          </div>
          <div className="layout-header-right">
            <button className="layout-header-icon">
              <Bell size={20} />
            </button>
            <div className="layout-admin-info">
              <div className="layout-admin-avatar">
                <User size={18} />
              </div>
              <span className="layout-admin-name">Admin</span>
            </div>
          </div>
        </header>
        <main className="layout-content">
          {children}
        </main>
      </div>
    </div>
  );
}
