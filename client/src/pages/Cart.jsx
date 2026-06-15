import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { getImageUrl } from '../services/api.js';
import './Cart.css';

export default function Cart() {
  const { cartItems, updateQuantity, removeFromCart, cartTotal } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="empty-state animate-fade-in-up">
            <div className="empty-icon">🛒</div>
            <h3>Your Cart is Empty</h3>
            <p>Looks like you haven&rsquo;t added any products yet.</p>
            <Link to="/products" className="btn btn-primary">
              Browse Products <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1 className="cart-page__title animate-fade-in-up">Shopping Cart</h1>

        <div className="cart-layout">
          {/* Items */}
          <div className="cart-items animate-fade-in-up delay-1">
            {cartItems.map(({ product, quantity }) => {
              const imageUrl = product.images && product.images.length > 0
                ? getImageUrl(product.images[0])
                : product.image
                  ? getImageUrl(product.image)
                  : null;
              const unit = product.unit || product.weight || '';

              return (
                <div key={product.id || product._id} className="cart-item">
                  <div className="cart-item__image-wrap">
                    {imageUrl ? (
                      <img src={imageUrl} alt={product.name} className="cart-item__image" />
                    ) : (
                      <div className="cart-item__image-ph">🌿</div>
                    )}
                  </div>

                  <div className="cart-item__info">
                    <Link to={`/products/${product.id || product._id}`} className="cart-item__name">
                      {product.name}
                    </Link>
                    <p className="cart-item__price">
                      <span className="price">₹{product.price}</span>
                      {unit && <span className="cart-item__unit">/ {unit}</span>}
                    </p>
                  </div>

                  <div className="cart-item__controls">
                    <div className="qty-selector">
                      <button onClick={() => updateQuantity(product.id || product._id, quantity - 1)} disabled={quantity <= 1}>
                        <Minus size={14} />
                      </button>
                      <span>{quantity}</span>
                      <button onClick={() => updateQuantity(product.id || product._id, quantity + 1)}>
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="cart-item__subtotal">
                    <span className="price">₹{product.price * quantity}</span>
                  </div>

                  <button
                    className="cart-item__remove"
                    onClick={() => removeFromCart(product.id || product._id)}
                    aria-label="Remove item"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="cart-summary animate-fade-in-up delay-2">
            <div className="cart-summary__card">
              <h3>Order Summary</h3>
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

              <Link to="/checkout" className="btn btn-primary btn-lg cart-summary__checkout">
                <ShoppingBag size={20} /> Proceed to Checkout
              </Link>

              <Link to="/products" className="cart-summary__continue">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
