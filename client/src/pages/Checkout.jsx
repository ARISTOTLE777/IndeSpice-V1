import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Loader2, ArrowLeft, Banknote, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useCustomer } from '../context/CustomerContext.jsx';
import { createOrder, createRazorpayOrder, verifyPayment, getImageUrl, customerRegister, customerLogin } from '../services/api.js';
import './Checkout.css';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function Checkout() {
  const navigate = useNavigate();
  const { cartItems, cartTotal, clearCart } = useCart();
  const { isLoggedIn, saveSession } = useCustomer();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [showPassword, setShowPassword] = useState(false); // 'razorpay' or 'cod'

  if (cartItems.length === 0) {
    return (
      <div className="checkout-page">
        <div className="container">
          <div className="empty-state animate-fade-in-up">
            <div className="empty-icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Add some products before checking out.</p>
            <Link to="/products" className="btn btn-primary">Browse Products</Link>
          </div>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.phone.trim()) errs.phone = 'Phone is required';
    else if (!/^\d{10}$/.test(form.phone.trim())) errs.phone = 'Enter a valid 10-digit phone number';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email.trim())) errs.email = 'Enter a valid email';
    if (!form.address.trim()) errs.address = 'Address is required';
    if (!form.city.trim()) errs.city = 'City is required';
    if (!form.state.trim()) errs.state = 'State is required';
    if (!form.pincode.trim()) errs.pincode = 'Pincode is required';
    else if (!/^\d{6}$/.test(form.pincode.trim())) errs.pincode = 'Enter a valid 6-digit pincode';
    // Password required only for new (not logged in) customers
    if (!isLoggedIn) {
      if (!form.password) errs.password = 'Create a password to track your orders';
      else if (form.password.length < 4) errs.password = 'Password must be at least 4 characters';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Build order payload in flat format matching server expectations
  const buildOrderPayload = () => ({
    customer_name: form.name.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    address: form.address.trim(),
    city: form.city.trim(),
    state: form.state.trim(),
    pincode: form.pincode.trim(),
    items: cartItems.map(({ product, quantity }) => ({
      productId: product.id || product._id,
      name: product.name,
      price: product.price,
      unit: product.unit || '',
      quantity,
    })),
    total_amount: cartTotal,
    payment_method: paymentMethod,
  });

  // Helper: register or login the customer
  const authenticateCustomer = async () => {
    if (isLoggedIn) return; // already logged in
    try {
      // Try to register first
      const data = await customerRegister({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      saveSession(data.token, data.customer);
    } catch (err) {
      // If already registered, try login
      if (err.message?.includes('already exists')) {
        try {
          const data = await customerLogin({ phone: form.phone.trim(), password: form.password });
          saveSession(data.token, data.customer);
        } catch (loginErr) {
          throw new Error('An account with this phone already exists. Please use the correct password or login from "My Orders".');
        }
      } else {
        throw err;
      }
    }
  };

  // === Cash on Delivery ===
  const handleCOD = async () => {
    if (!validate()) return;

    setProcessing(true);
    setError('');

    try {
      // 1. Register/Login customer
      await authenticateCustomer();

      // 2. Place order
      const orderPayload = buildOrderPayload();
      orderPayload.payment_status = 'cod_pending';
      const orderRes = await createOrder(orderPayload);
      const createdOrder = orderRes.order || orderRes;
      clearCart();
      navigate(`/order/${createdOrder.order_id}`);
    } catch (err) {
      setError(err.message || 'Failed to place order. Please try again.');
      setProcessing(false);
    }
  };

  // === Razorpay Payment ===
  const handleRazorpay = async () => {
    if (!validate()) return;

    setProcessing(true);
    setError('');

    try {
      // 0. Register/Login customer first
      await authenticateCustomer();

      // 1. Create order in database
      const orderPayload = buildOrderPayload();
      const orderRes = await createOrder(orderPayload);
      const createdOrder = orderRes.order || orderRes;

      // 2. Create Razorpay order
      const razorpayData = await createRazorpayOrder(cartTotal);

      // 3. Load Razorpay script
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setError('Failed to load payment gateway. Please try again.');
        setProcessing(false);
        return;
      }

      // 4. Open Razorpay checkout
      const options = {
        key: razorpayData.key,
        amount: razorpayData.order.amount,
        currency: 'INR',
        name: 'IndeSpice',
        description: 'Spices & Dry Fruits Purchase',
        order_id: razorpayData.order.id,
        handler: async (response) => {
          try {
            const verifyRes = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_id: createdOrder.order_id,
            });

            if (verifyRes.success) {
              clearCart();
              navigate(`/order/${createdOrder.order_id}`);
            } else {
              setError('Payment verification failed. Please contact support.');
            }
          } catch (err) {
            setError(err.message || 'Payment verification failed.');
          }
          setProcessing(false);
        },
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.phone,
        },
        theme: { color: '#1a2e1a' },
        modal: {
          ondismiss: () => setProcessing(false),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', () => {
        setError('Payment failed. Please try again.');
        setProcessing(false);
      });
      rzp.open();
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setProcessing(false);
    }
  };

  const handleSubmit = () => {
    if (paymentMethod === 'cod') {
      handleCOD();
    } else {
      handleRazorpay();
    }
  };

  return (
    <div className="checkout-page">
      <div className="container">
        <Link to="/cart" className="pd-back animate-fade-in">
          <ArrowLeft size={18} /> Back to Cart
        </Link>

        <h1 className="checkout-page__title animate-fade-in-up">Checkout</h1>

        {error && (
          <div className="checkout-error animate-fade-in-down">
            <p>{error}</p>
          </div>
        )}

        <div className="checkout-layout">
          {/* Form */}
          <div className="checkout-form animate-fade-in-up delay-1">
            <h3>Delivery Information</h3>

            <div className="checkout-form__grid">
              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input id="name" name="name" className="input" placeholder="John Doe" value={form.name} onChange={handleChange} />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number *</label>
                <input id="phone" name="phone" className="input" placeholder="9876543210" value={form.phone} onChange={handleChange} />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>

              <div className="form-group checkout-form__full">
                <label htmlFor="email">Email Address *</label>
                <input id="email" name="email" type="email" className="input" placeholder="john@example.com" value={form.email} onChange={handleChange} />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              {!isLoggedIn && (
                <div className="form-group checkout-form__full">
                  <label htmlFor="password">Create Password *</label>
                  <div className="input-password-wrapper">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      className="input"
                      placeholder="Min 4 characters — to track your orders later"
                      value={form.password}
                      onChange={handleChange}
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
                  {errors.password && <span className="form-error">{errors.password}</span>}
                  <span className="form-hint" style={{ display: 'block', marginTop: '4px' }}>You'll use this password to login and track your orders</span>
                </div>
              )}

              <div className="form-group checkout-form__full">
                <label htmlFor="address">Delivery Address *</label>
                <textarea id="address" name="address" className="textarea" placeholder="House No, Street, Locality..." value={form.address} onChange={handleChange} />
                {errors.address && <span className="form-error">{errors.address}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="city">City *</label>
                <input id="city" name="city" className="input" placeholder="New Delhi" value={form.city} onChange={handleChange} />
                {errors.city && <span className="form-error">{errors.city}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="state">State *</label>
                <input id="state" name="state" className="input" placeholder="Delhi" value={form.state} onChange={handleChange} />
                {errors.state && <span className="form-error">{errors.state}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="pincode">Pincode *</label>
                <input id="pincode" name="pincode" className="input" placeholder="110001" value={form.pincode} onChange={handleChange} />
                {errors.pincode && <span className="form-error">{errors.pincode}</span>}
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="payment-method-section">
              <h3>Payment Method</h3>
              <div className="payment-methods">
                <label
                  className={`payment-option ${paymentMethod === 'razorpay' ? 'payment-option--active' : ''}`}
                  htmlFor="pm-razorpay"
                >
                  <input
                    type="radio"
                    id="pm-razorpay"
                    name="paymentMethod"
                    value="razorpay"
                    checked={paymentMethod === 'razorpay'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div className="payment-option__icon">
                    <CreditCard size={22} />
                  </div>
                  <div className="payment-option__info">
                    <span className="payment-option__title">Pay Online (Razorpay)</span>
                    <span className="payment-option__desc">Credit/Debit Card, UPI, Net Banking</span>
                  </div>
                  {paymentMethod === 'razorpay' && <CheckCircle size={20} className="payment-option__check" />}
                </label>

                <label
                  className={`payment-option ${paymentMethod === 'cod' ? 'payment-option--active' : ''}`}
                  htmlFor="pm-cod"
                >
                  <input
                    type="radio"
                    id="pm-cod"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <div className="payment-option__icon">
                    <Banknote size={22} />
                  </div>
                  <div className="payment-option__info">
                    <span className="payment-option__title">Cash on Delivery</span>
                    <span className="payment-option__desc">Pay when your order arrives</span>
                  </div>
                  {paymentMethod === 'cod' && <CheckCircle size={20} className="payment-option__check" />}
                </label>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="checkout-summary animate-fade-in-up delay-2">
            <div className="checkout-summary__card">
              <h3>Order Summary</h3>
              <div className="divider" />

              <div className="checkout-summary__items">
                {cartItems.map(({ product, quantity }) => {
                  const imageUrl = product.images && product.images.length > 0
                    ? getImageUrl(product.images[0])
                    : product.image ? getImageUrl(product.image) : null;

                  return (
                    <div key={product.id || product._id} className="checkout-summary__item">
                      <div className="checkout-summary__item-img">
                        {imageUrl
                          ? <img src={imageUrl} alt={product.name} />
                          : <span>🌿</span>
                        }
                      </div>
                      <div className="checkout-summary__item-info">
                        <span className="checkout-summary__item-name">{product.name}</span>
                        <span className="checkout-summary__item-qty">Qty: {quantity}</span>
                      </div>
                      <span className="price">₹{product.price * quantity}</span>
                    </div>
                  );
                })}
              </div>

              <div className="divider" />

              <div className="cart-summary__row">
                <span>Subtotal</span>
                <span className="price">₹{cartTotal}</span>
              </div>
              <div className="cart-summary__row">
                <span>Shipping</span>
                <span className="cart-summary__free">Free</span>
              </div>
              <div className="divider" />
              <div className="cart-summary__row cart-summary__total">
                <span>Total</span>
                <span className="price price-large">₹{cartTotal}</span>
              </div>

              <button
                className="btn btn-primary btn-lg checkout-summary__pay"
                onClick={handleSubmit}
                disabled={processing}
              >
                {processing ? (
                  <><Loader2 size={20} className="spinning" /> Processing...</>
                ) : paymentMethod === 'cod' ? (
                  <><Banknote size={20} /> Place Order (COD)</>
                ) : (
                  <><CreditCard size={20} /> Pay ₹{cartTotal} with Razorpay</>
                )}
              </button>

              {paymentMethod === 'cod' && (
                <p className="checkout-summary__cod-note">
                  💰 You will pay ₹{cartTotal} in cash when your order is delivered.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
