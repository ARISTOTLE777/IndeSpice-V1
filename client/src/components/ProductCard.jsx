import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Check } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { getImageUrl } from '../services/api.js';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const imageUrl = product.images && product.images.length > 0
    ? getImageUrl(product.images[0])
    : product.image
      ? getImageUrl(product.image)
      : null;

  const unit = product.unit || product.weight || '';

  return (
    <div className="product-card">
      <Link to={`/products/${product.id || product._id}`} className="product-card__link">
        <div className="product-card__image-wrapper">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.name}
              className="product-card__image"
              loading="lazy"
            />
          ) : (
            <div className="product-card__image-placeholder">🌿</div>
          )}
          {product.category && (
            <span className="product-card__category badge">{product.category}</span>
          )}
        </div>

        <div className="product-card__body">
          <h3 className="product-card__name">{product.name}</h3>
          {product.description && (
            <p className="product-card__desc">{product.description}</p>
          )}
          <div className="product-card__footer">
            <div className="product-card__price">
              <span className="price">₹{product.price}</span>
              {unit && <span className="product-card__unit">/ {unit}</span>}
            </div>
            <button
              className={`product-card__add-btn${added ? ' product-card__add-btn--added' : ''}`}
              onClick={handleAdd}
              disabled={added}
              aria-label="Add to cart"
            >
              {added ? <Check size={18} /> : <ShoppingCart size={18} />}
              <span>{added ? 'Added!' : 'Add'}</span>
            </button>
          </div>
        </div>
      </Link>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="product-card product-card--skeleton">
      <div className="skeleton skeleton-image" />
      <div className="product-card__body">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-text md" />
        <div className="skeleton skeleton-text sm" />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px' }}>
          <div className="skeleton" style={{ width: '60px', height: '24px' }} />
          <div className="skeleton" style={{ width: '80px', height: '36px', borderRadius: 'var(--radius-sm)' }} />
        </div>
      </div>
    </div>
  );
}
