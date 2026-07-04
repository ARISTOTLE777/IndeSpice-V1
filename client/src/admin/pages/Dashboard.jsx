import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardStats } from '../services/adminApi';
import {
  ShoppingBag,
  DollarSign,
  Package,
  Clock,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import './Dashboard.css';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusClass = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'delivered') return 'badge-success';
    if (s === 'shipped') return 'badge-info';
    if (s === 'processing' || s === 'confirmed') return 'badge-warning';
    if (s === 'cancelled') return 'badge-danger';
    return 'badge-default';
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="stats-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="stat-card">
              <div className="skeleton skeleton-card" style={{ height: '100px' }} />
            </div>
          ))}
        </div>
        <div className="card mt-3">
          <div className="skeleton skeleton-title" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton skeleton-row" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <div className="empty-state">
          <p>{error}</p>
          <button className="btn btn-primary mt-2" onClick={fetchStats}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const summaryCards = [
    {
      label: "Today's Orders",
      value: stats.todaysOrders,
      icon: ShoppingBag,
      color: 'blue',
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: TrendingUp,
      color: 'green',
    },
    {
      label: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'gold',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders,
      icon: Clock,
      color: 'warning',
    },
  ];

  return (
    <div className="dashboard">
      <div className="stats-grid">
        {summaryCards.map((card) => (
          <div key={card.label} className={`stat-card stat-card--${card.color}`}>
            <div className="stat-card-icon">
              <card.icon size={24} />
            </div>
            <div className="stat-card-info">
              <span className="stat-card-label">{card.label}</span>
              <span className="stat-card-value">{card.value}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="card mt-3">
        <div className="card-header">
          <h3>Recent Orders</h3>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/orders')}
          >
            View All <ArrowRight size={16} />
          </button>
        </div>

        {stats.recentOrders && stats.recentOrders.length > 0 ? (
          <div className="table-container" style={{ border: 'none', boxShadow: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="order-id-cell">
                      {order.order_id || `#${order.id}`}
                    </td>
                    <td>{order.customer_name || '-'}</td>
                    <td className="amount-cell">
                      {formatCurrency(order.total_amount || 0)}
                    </td>
                    <td>
                      <span className={`badge ${getStatusClass(order.order_status)}`}>
                        {order.order_status || 'placed'}
                      </span>
                    </td>
                    <td>{formatDate(order.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state" style={{ padding: '40px 20px' }}>
            <ShoppingBag size={40} style={{ color: '#ccc', marginBottom: 8 }} />
            <p>No orders yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
