import { useState, useEffect } from 'react';
import { getPayments } from '../services/adminApi';
import {
  CreditCard,
  TrendingUp,
  CheckCircle,
  XCircle,
  DollarSign,
} from 'lucide-react';
import './Payments.css';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const data = await getPayments();
      const paymentsList = Array.isArray(data) ? data : data.payments || [];
      // Sort newest first
      paymentsList.sort(
        (a, b) =>
          new Date(b.createdAt || b.created_at || b.date) -
          new Date(a.createdAt || a.created_at || a.date)
      );
      setPayments(paymentsList);
    } catch (err) {
      setError('Failed to load payments');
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
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getPaymentBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'paid' || s === 'captured' || s === 'success') return 'badge-success';
    if (s === 'pending') return 'badge-warning';
    if (s === 'failed' || s === 'refunded') return 'badge-danger';
    return 'badge-default';
  };

  const totalRevenue = payments
    .filter((p) => {
      const s = (p.status || p.payment_status || '').toLowerCase();
      return s === 'paid' || s === 'captured' || s === 'success';
    })
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const successCount = payments.filter((p) => {
    const s = (p.status || p.payment_status || '').toLowerCase();
    return s === 'paid' || s === 'captured' || s === 'success';
  }).length;

  const failedCount = payments.filter((p) => {
    const s = (p.status || p.payment_status || '').toLowerCase();
    return s === 'failed';
  }).length;

  if (loading) {
    return (
      <div className="payments-page">
        <div className="payments-summary">
          {[1, 2, 3].map((i) => (
            <div key={i} className="stat-card">
              <div className="skeleton skeleton-card" style={{ height: '80px' }} />
            </div>
          ))}
        </div>
        <div className="table-container">
          <div style={{ padding: '20px' }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton skeleton-row" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payments-page">
      {/* Summary Cards */}
      <div className="payments-summary">
        <div className="stat-card stat-card--green">
          <div className="stat-card-icon">
            <TrendingUp size={24} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-label">Total Revenue</span>
            <span className="stat-card-value">{formatCurrency(totalRevenue)}</span>
          </div>
        </div>
        <div className="stat-card stat-card--blue">
          <div className="stat-card-icon">
            <CheckCircle size={24} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-label">Successful Payments</span>
            <span className="stat-card-value">{successCount}</span>
          </div>
        </div>
        <div className="stat-card stat-card--warning">
          <div className="stat-card-icon">
            <XCircle size={24} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-label">Failed Payments</span>
            <span className="stat-card-value">{failedCount}</span>
          </div>
        </div>
      </div>

      {error ? (
        <div className="empty-state">
          <p>{error}</p>
          <button className="btn btn-primary mt-2" onClick={fetchPayments}>Retry</button>
        </div>
      ) : payments.length === 0 ? (
        <div className="table-container">
          <div className="empty-state">
            <div className="icon-wrapper">
              <CreditCard size={36} />
            </div>
            <h3>No payments yet</h3>
            <p>Payment transactions will appear here once orders are placed.</p>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Payment ID</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment, idx) => {
                const paymentId = payment._id || payment.id || idx;
                const orderId = payment.orderId || payment.order_id || '-';
                const displayOrderId = orderId !== '-' ? `#${orderId.slice(-8).toUpperCase()}` : '-';
                const customerName =
                  payment.customer?.name ||
                  payment.customerName ||
                  payment.customer_name ||
                  '-';
                const razorpayId =
                  payment.razorpay_payment_id ||
                  payment.paymentId ||
                  payment.payment_id ||
                  '-';
                const status = payment.status || payment.payment_status || 'pending';

                return (
                  <tr key={paymentId}>
                    <td className="order-id-cell">{displayOrderId}</td>
                    <td className="customer-name-cell">{customerName}</td>
                    <td className="amount-cell">{formatCurrency(payment.amount)}</td>
                    <td className="payment-id-cell">{razorpayId}</td>
                    <td>
                      <span className={`badge ${getPaymentBadge(status)}`}>
                        {status}
                      </span>
                    </td>
                    <td>
                      {formatDate(payment.createdAt || payment.created_at || payment.date)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
