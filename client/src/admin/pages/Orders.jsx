import { useState, useEffect } from 'react';
import { getOrders, updateOrderStatus } from '../services/adminApi';
import {
  ChevronDown,
  ChevronUp,
  MapPin,
  Phone,
  Mail,
  ShoppingBag,
} from 'lucide-react';
import './Orders.css';

const ORDER_STATUSES = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];
const PAYMENT_STATUSES = ['all', 'paid', 'pending', 'cod_pending', 'cod_paid', 'failed'];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [updateData, setUpdateData] = useState({});
  const [updating, setUpdating] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, paymentFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (paymentFilter !== 'all') filters.payment = paymentFilter;
      const data = await getOrders(filters);
      const ordersList = Array.isArray(data) ? data : data.orders || [];
      setOrders(ordersList);
    } catch (err) {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (orderId) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null);
    } else {
      setExpandedOrder(orderId);
      const order = orders.find((o) => o.id === orderId);
      if (order) {
        setUpdateData({
          order_status: order.order_status || 'placed',
          estimated_delivery: order.estimated_delivery || '',
        });
      }
    }
  };

  const handleUpdateOrder = async (orderId) => {
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, updateData);
      showToast('Order updated successfully', 'success');
      fetchOrders();
      setExpandedOrder(null);
    } catch (err) {
      showToast(err.message || 'Failed to update order', 'error');
    } finally {
      setUpdating(null);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'delivered') return 'badge-success';
    if (s === 'shipped') return 'badge-info';
    if (s === 'processing' || s === 'confirmed') return 'badge-warning';
    if (s === 'cancelled') return 'badge-danger';
    return 'badge-default';
  };

  const getPaymentBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'paid' || s === 'captured' || s === 'cod_paid') return 'badge-success';
    if (s === 'pending' || s === 'cod_pending') return 'badge-warning';
    if (s === 'failed') return 'badge-danger';
    return 'badge-default';
  };

  const formatPaymentLabel = (status, method) => {
    const s = (status || '').toLowerCase();
    const m = (method || '').toLowerCase();
    if (s === 'cod_pending') return '💰 COD (Pending)';
    if (s === 'cod_paid') return '💰 COD (Collected)';
    if (m === 'cod') return '💰 COD';
    if (s === 'paid') return '✅ Paid Online';
    return status || 'pending';
  };

  const getItemsCount = (order) => {
    const items = order.items || [];
    const total = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    return `${total} item${total !== 1 ? 's' : ''}`;
  };

  return (
    <div className="orders-page">
      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}

      <div className="filter-bar">
        <label>Status:</label>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>

        <label>Payment:</label>
        <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)}>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All Payments' : s === 'cod_pending' ? 'COD Pending' : s === 'cod_paid' ? 'COD Collected' : s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="table-container">
          <div style={{ padding: '20px' }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton skeleton-row" />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="empty-state">
          <p>{error}</p>
          <button className="btn btn-primary mt-2" onClick={fetchOrders}>Retry</button>
        </div>
      ) : orders.length === 0 ? (
        <div className="table-container">
          <div className="empty-state">
            <div className="icon-wrapper"><ShoppingBag size={36} /></div>
            <h3>No orders found</h3>
            <p>No orders match the current filters.</p>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isExpanded = expandedOrder === order.id;
                return (
                  <OrderRow
                    key={order.id}
                    order={order}
                    isExpanded={isExpanded}
                    toggleExpand={toggleExpand}
                    updateData={updateData}
                    setUpdateData={setUpdateData}
                    handleUpdateOrder={handleUpdateOrder}
                    updating={updating}
                    formatCurrency={formatCurrency}
                    formatDate={formatDate}
                    getStatusBadge={getStatusBadge}
                    getPaymentBadge={getPaymentBadge}
                    formatPaymentLabel={formatPaymentLabel}
                    getItemsCount={getItemsCount}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function OrderRow({
  order,
  isExpanded,
  toggleExpand,
  updateData,
  setUpdateData,
  handleUpdateOrder,
  updating,
  formatCurrency,
  formatDate,
  getStatusBadge,
  getPaymentBadge,
  formatPaymentLabel,
  getItemsCount,
}) {
  const items = order.items || [];
  const customerName = order.customer_name || '-';
  const customerPhone = order.phone || '-';
  const customerEmail = order.email || '-';
  const orderStatus = order.order_status || 'placed';
  const paymentStatus = order.payment_status || 'pending';
  const paymentMethod = order.payment_method || '';
  const isCOD = paymentStatus === 'cod_pending' || paymentStatus === 'cod_paid' || paymentMethod === 'cod';

  // Build full address from flat fields
  const addressParts = [order.address, order.city, order.state, order.pincode].filter(Boolean);
  const fullAddress = addressParts.join(', ');

  return (
    <>
      <tr
        className={`order-row ${isExpanded ? 'order-row--expanded' : ''}`}
        onClick={() => toggleExpand(order.id)}
      >
        <td className="expand-cell">
          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </td>
        <td className="order-id-cell">
          {order.order_id || `#${order.id}`}
        </td>
        <td className="customer-name-cell">{customerName}</td>
        <td>{customerPhone}</td>
        <td>{getItemsCount(order)}</td>
        <td className="amount-cell">{formatCurrency(order.total_amount || order.total || 0)}</td>
        <td>
          <span className={`badge ${getPaymentBadge(paymentStatus)}`}>
            {formatPaymentLabel(paymentStatus, paymentMethod)}
          </span>
        </td>
        <td>
          <span className={`badge ${getStatusBadge(orderStatus)}`}>
            {orderStatus}
          </span>
        </td>
        <td>{formatDate(order.created_at)}</td>
      </tr>

      {isExpanded && (
        <tr className="order-detail-row">
          <td colSpan={9}>
            <div className="order-detail" onClick={(e) => e.stopPropagation()}>
              <div className="order-detail-grid">
                <div className="order-detail-section">
                  <h4>Customer Details</h4>
                  <div className="detail-item">
                    <Mail size={16} />
                    <span>{customerEmail}</span>
                  </div>
                  <div className="detail-item">
                    <Phone size={16} />
                    <span>{customerPhone}</span>
                  </div>
                  {fullAddress && (
                    <div className="detail-item">
                      <MapPin size={16} />
                      <span>{fullAddress}</span>
                    </div>
                  )}
                </div>

                <div className="order-detail-section">
                  <h4>Order Items</h4>
                  <div className="order-items-list">
                    {items.map((item, idx) => (
                      <div key={idx} className="order-item-row">
                        <span className="item-name">{item.name || `Item ${idx + 1}`}</span>
                        <span className="item-qty">×{item.quantity || 1}</span>
                        <span className="item-price">{formatCurrency(item.price || 0)}</span>
                      </div>
                    ))}
                    <div className="order-item-total">
                      <span>Total</span>
                      <span>{formatCurrency(order.total_amount || 0)}</span>
                    </div>
                  </div>
                </div>

                <div className="order-detail-section">
                  <h4>Update Status</h4>
                  <div className="form-group">
                    <label>Order Status</label>
                    <select
                      value={updateData.order_status || ''}
                      onChange={(e) =>
                        setUpdateData({ ...updateData, order_status: e.target.value })
                      }
                    >
                      <option value="placed">Placed</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Estimated Delivery</label>
                    <input
                      type="text"
                      placeholder="e.g. 2-3 business days"
                      value={updateData.estimated_delivery || ''}
                      onChange={(e) =>
                        setUpdateData({ ...updateData, estimated_delivery: e.target.value })
                      }
                    />
                  </div>
                  {isCOD && paymentStatus === 'cod_pending' && (
                    <div className="form-group">
                      <label className="cod-label">💰 Cash on Delivery</label>
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => {
                          setUpdateData({ ...updateData, payment_status: 'cod_paid' });
                        }}
                        style={{ marginBottom: '8px' }}
                      >
                        Mark Payment Collected
                      </button>
                      <p className="form-hint">Click before updating to mark COD payment as collected.</p>
                    </div>
                  )}
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleUpdateOrder(order.id)}
                    disabled={updating === order.id}
                  >
                    {updating === order.id ? 'Updating...' : 'Update Order'}
                  </button>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
