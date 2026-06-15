import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, CheckCircle, Truck, Banknote, CreditCard, LogIn, LogOut, UserPlus, Eye, EyeOff } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext.jsx';
import { getMyOrders, customerLogin, customerRegister } from '../services/api.js';
import './MyOrders.css';

const STATUS_STEPS = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];

const STATUS_ICONS = {
  placed: Package,
  confirmed: CheckCircle,
  processing: Clock,
  shipped: Truck,
  delivered: CheckCircle,
};

export default function MyOrders() {
  const { token, customer, isLoggedIn, loading: authLoading, saveSession, logout } = useCustomer();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auth form state
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authLoading2, setAuthLoading2] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isLoggedIn && token) {
      fetchOrders();
    }
  }, [isLoggedIn, token]);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyOrders(token);
      setOrders(data.orders || []);
    } catch (err) {
      if (err.message?.includes('Login') || err.message?.includes('expired')) {
        logout();
      } else {
        setError(err.message || 'Failed to fetch orders');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');

    const cleaned = form.phone.trim().replace(/\s/g, '');
    if (!/^\d{10}$/.test(cleaned)) {
      setAuthError('Enter a valid 10-digit phone number');
      return;
    }
    if (!form.password || form.password.length < 4) {
      setAuthError('Password must be at least 4 characters');
      return;
    }
    if (authMode === 'register' && !form.name.trim()) {
      setAuthError('Name is required');
      return;
    }

    setAuthLoading2(true);
    try {
      let data;
      if (authMode === 'login') {
        data = await customerLogin({ phone: cleaned, password: form.password });
      } else {
        data = await customerRegister({
          name: form.name.trim(),
          phone: cleaned,
          email: form.email.trim(),
          password: form.password,
        });
      }
      saveSession(data.token, data.customer);
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setAuthLoading2(false);
    }
  };

  const updateForm = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setAuthError('');
  };

  const getStatusIndex = (status) => {
    const idx = STATUS_STEPS.indexOf((status || 'placed').toLowerCase());
    return idx >= 0 ? idx : 0;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  // Loading auth state
  if (authLoading) {
    return (
      <div className="myorders-page">
        <div className="container">
          <div className="myorders-login animate-fade-in-up" style={{ textAlign: 'center', padding: '60px' }}>
            <div className="spinner" />
            <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>Verifying your session...</p>
          </div>
        </div>
      </div>
    );
  }

  // Not logged in — show login/register form
  if (!isLoggedIn) {
    return (
      <div className="myorders-page">
        <div className="container">
          <div className="myorders-login animate-fade-in-up">
            <div className="myorders-login__icon">
              {authMode === 'login' ? <LogIn size={48} /> : <UserPlus size={48} />}
            </div>
            <h1>{authMode === 'login' ? 'Login to Track Orders' : 'Create Your Account'}</h1>
            <p>{authMode === 'login'
              ? 'Enter your phone number and password to view your orders.'
              : 'Create an account to place orders and track them securely.'}</p>

            <form onSubmit={handleAuth} className="myorders-login__form">
              {authMode === 'register' && (
                <div className="form-group">
                  <label htmlFor="auth-name">Full Name</label>
                  <input
                    id="auth-name"
                    type="text"
                    className="input"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={(e) => updateForm('name', e.target.value)}
                  />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="auth-phone">Phone Number</label>
                <input
                  id="auth-phone"
                  type="tel"
                  className="input"
                  placeholder="10-digit phone number"
                  value={form.phone}
                  onChange={(e) => updateForm('phone', e.target.value)}
                  autoFocus
                />
              </div>

              {authMode === 'register' && (
                <div className="form-group">
                  <label htmlFor="auth-email">Email (optional)</label>
                  <input
                    id="auth-email"
                    type="email"
                    className="input"
                    placeholder="your@email.com"
                    value={form.email}
                    onChange={(e) => updateForm('email', e.target.value)}
                  />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="auth-password">Password</label>
                <div className="input-password-wrapper">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input"
                    placeholder={authMode === 'register' ? 'Create a password (min 4 chars)' : 'Enter your password'}
                    value={form.password}
                    onChange={(e) => updateForm('password', e.target.value)}
                  />
                  <button
                    type="button"
                    className="input-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {authError && <div className="form-error-box">{authError}</div>}

              <button type="submit" className="btn btn-primary btn-lg" disabled={authLoading2}>
                {authLoading2 ? (
                  <span className="spinner-inline" />
                ) : authMode === 'login' ? (
                  <><LogIn size={18} /> Login</>
                ) : (
                  <><UserPlus size={18} /> Create Account</>
                )}
              </button>
            </form>

            <div className="myorders-login__switch">
              {authMode === 'login' ? (
                <p>Don't have an account? <button type="button" onClick={() => { setAuthMode('register'); setAuthError(''); }}>Create one</button></p>
              ) : (
                <p>Already have an account? <button type="button" onClick={() => { setAuthMode('login'); setAuthError(''); }}>Login</button></p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Logged in — show orders
  return (
    <div className="myorders-page">
      <div className="container">
        <div className="myorders-header animate-fade-in">
          <div>
            <h1>My Orders</h1>
            {customer?.name && <p className="myorders-greeting">Hello, {customer.name}! 👋</p>}
            <p className="myorders-phone">📱 {customer?.phone}</p>
          </div>
          <button className="btn btn-outline btn-sm" onClick={logout}>
            <LogOut size={16} /> Logout
          </button>
        </div>

        {loading ? (
          <div className="myorders-list">
            {[1, 2, 3].map((i) => (
              <div key={i} className="myorder-card myorder-card--skeleton">
                <div className="skeleton" style={{ width: '40%', height: '20px' }} />
                <div className="skeleton" style={{ width: '60%', height: '16px', marginTop: '8px' }} />
                <div className="skeleton" style={{ width: '100%', height: '40px', marginTop: '16px' }} />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="empty-state animate-fade-in-up">
            <div className="empty-icon">😕</div>
            <h3>{error}</h3>
            <button className="btn btn-primary" onClick={fetchOrders}>Retry</button>
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-state animate-fade-in-up">
            <div className="empty-icon">📦</div>
            <h3>No Orders Yet</h3>
            <p>You haven't placed any orders yet.</p>
            <Link to="/products" className="btn btn-primary">Start Shopping</Link>
          </div>
        ) : (
          <div className="myorders-list">
            {orders.map((order, idx) => {
              const statusIdx = getStatusIndex(order.order_status);
              const isCOD = order.payment_method === 'cod' || (order.payment_status || '').includes('cod');
              const isPaid = order.payment_status === 'paid' || order.payment_status === 'cod_paid';
              const items = order.items || [];

              return (
                <div key={order.id} className="myorder-card animate-fade-in-up" style={{ animationDelay: `${idx * 80}ms` }}>
                  <div className="myorder-card__header">
                    <div>
                      <span className="myorder-card__id">
                        <Package size={16} /> {order.order_id}
                      </span>
                      <span className="myorder-card__date">{formatDate(order.created_at)}</span>
                    </div>
                    <div className="myorder-card__badges">
                      {isCOD ? (
                        <span className={`badge ${isPaid ? 'badge-success' : 'badge-warning'}`}>
                          <Banknote size={12} /> {isPaid ? 'COD Paid' : 'COD'}
                        </span>
                      ) : (
                        <span className={`badge ${isPaid ? 'badge-success' : 'badge-warning'}`}>
                          <CreditCard size={12} /> {isPaid ? 'Paid' : 'Pending'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status Progress Bar */}
                  <div className="myorder-progress">
                    {STATUS_STEPS.map((step, i) => {
                      const StepIcon = STATUS_ICONS[step];
                      const isActive = i <= statusIdx;
                      const isCurrent = i === statusIdx;
                      return (
                        <div key={step} className={`myorder-progress__step ${isActive ? 'myorder-progress__step--active' : ''} ${isCurrent ? 'myorder-progress__step--current' : ''}`}>
                          <div className="myorder-progress__dot">
                            <StepIcon size={14} />
                          </div>
                          <span className="myorder-progress__label">{step}</span>
                          {i < STATUS_STEPS.length - 1 && (
                            <div className={`myorder-progress__line ${i < statusIdx ? 'myorder-progress__line--filled' : ''}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Estimated Delivery */}
                  {order.estimated_delivery && (
                    <div className="myorder-card__delivery">
                      <Clock size={14} /> Estimated: {order.estimated_delivery}
                    </div>
                  )}
                  {!order.estimated_delivery && order.order_status === 'placed' && (
                    <div className="myorder-card__delivery myorder-card__delivery--pending">
                      <Clock size={14} /> Waiting for shopkeeper to confirm & set delivery time
                    </div>
                  )}

                  {/* Items */}
                  <div className="myorder-card__items">
                    {items.map((item, i) => (
                      <div key={i} className="myorder-card__item">
                        <span>{item.name}</span>
                        <span className="myorder-card__item-qty">×{item.quantity}</span>
                        <span className="price">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="myorder-card__total">
                    <span>Total</span>
                    <span className="price price-large">₹{order.total_amount}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
