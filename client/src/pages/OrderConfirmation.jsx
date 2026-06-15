import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Package, ArrowRight, Banknote, CreditCard } from 'lucide-react';
import { getOrder } from '../services/api.js';
import './OrderConfirmation.css';

export default function OrderConfirmation() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getOrder(orderId)
      .then((data) => {
        const o = data.order || data;
        setOrder(o);
      })
      .catch((err) => setError(err.message || 'Failed to load order'))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="order-page">
        <div className="container">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-page">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon">😕</div>
            <h3>{error || 'Order not found'}</h3>
            <Link to="/" className="btn btn-outline">Go Home</Link>
          </div>
        </div>
      </div>
    );
  }

  // Handle both flat (SQLite) and nested (MongoDB-style) response formats
  const customerName = order.customer_name || order.customerName || (order.customer && order.customer.name) || '';
  const customerPhone = order.phone || (order.customer && order.customer.phone) || '';
  const customerEmail = order.email || (order.customer && order.customer.email) || '';
  const customerAddress = order.address || (order.customer && order.customer.address) || '';
  const customerCity = order.city || (order.customer && order.customer.city) || '';
  const customerState = order.state || (order.customer && order.customer.state) || '';
  const customerPincode = order.pincode || (order.customer && order.customer.pincode) || '';

  const items = Array.isArray(order.items) ? order.items : [];
  const totalAmount = order.total_amount || order.totalAmount || order.total || cartTotalFromItems(items);
  const paymentStatus = order.payment_status || order.paymentStatus || 'pending';
  const orderStatus = order.order_status || order.status || 'placed';
  const estimatedDelivery = order.estimated_delivery || order.estimatedDelivery || '';
  const paymentMethod = order.payment_method || '';
  const isCOD = paymentStatus === 'cod_pending' || paymentMethod === 'cod';

  const statusColor = orderStatus === 'confirmed' || orderStatus === 'delivered'
    ? 'badge-success'
    : orderStatus === 'shipped'
      ? 'badge-info'
      : '';

  return (
    <div className="order-page">
      <div className="container">
        <div className="order-success animate-scale-in">
          <div className="order-success__icon">
            <CheckCircle size={64} />
          </div>
          <h1>Thank You for Your Order!</h1>
          <p>Your order has been placed successfully.</p>
        </div>

        <div className="order-card animate-fade-in-up delay-2">
          <div className="order-card__header">
            <div>
              <h3>Order Details</h3>
              <p className="order-card__id">
                <Package size={16} /> Order ID: <strong>{order.order_id || orderId}</strong>
              </p>
            </div>
            <div className="order-card__badges">
              <span className={`badge ${statusColor}`}>
                {orderStatus}
              </span>
              {isCOD ? (
                <span className="badge badge-cod">
                  <Banknote size={14} /> Cash on Delivery
                </span>
              ) : paymentStatus === 'paid' ? (
                <span className="badge badge-success">
                  <CreditCard size={14} /> Paid Online
                </span>
              ) : (
                <span className="badge badge-warning">
                  {paymentStatus}
                </span>
              )}
            </div>
          </div>

          <div className="divider" />

          {/* Customer Info */}
          {customerName && (
            <div className="order-card__section">
              <h4>Delivery Information</h4>
              <div className="order-card__info-grid">
                <div><span>Name</span><strong>{customerName}</strong></div>
                {customerPhone && <div><span>Phone</span><strong>{customerPhone}</strong></div>}
                {customerEmail && <div><span>Email</span><strong>{customerEmail}</strong></div>}
                {customerAddress && (
                  <div className="order-card__info-full">
                    <span>Address</span>
                    <strong>
                      {customerAddress}
                      {customerCity && `, ${customerCity}`}
                      {customerState && `, ${customerState}`}
                      {customerPincode && ` - ${customerPincode}`}
                    </strong>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="divider" />

          {/* Items */}
          {items.length > 0 && (
            <div className="order-card__section">
              <h4>Items Ordered</h4>
              <div className="order-items">
                {items.map((item, i) => (
                  <div key={i} className="order-item">
                    <span className="order-item__name">{item.name || `Product`}</span>
                    <span className="order-item__qty">× {item.quantity}</span>
                    <span className="price">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="divider" />

          {/* Total */}
          <div className="order-card__total">
            <span>{isCOD ? 'Total to Pay (on Delivery)' : 'Total Paid'}</span>
            <span className="price price-large">₹{totalAmount}</span>
          </div>

          {/* Estimated Delivery */}
          <div className="order-card__delivery">
            <p>
              {estimatedDelivery
                ? `📦 Estimated Delivery: ${estimatedDelivery}`
                : '📦 Your order is being reviewed. The shopkeeper will confirm and provide an estimated delivery time.'}
            </p>
          </div>
        </div>

        <div className="order-actions animate-fade-in-up delay-3">
          <Link to="/products" className="btn btn-primary btn-lg">
            Continue Shopping <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}

function cartTotalFromItems(items) {
  return items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
}
