import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Check, Minus, Plus } from 'lucide-react';
import { getProduct, getImageUrl } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError('');
    getProduct(id)
      .then((data) => {
        const p = data.product || data;
        setProduct(p);
      })
      .catch((err) => setError(err.message || 'Failed to load product'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = () => {
    if (!product) return;
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return <DetailSkeleton />;

  if (error || !product) {
    return (
      <div className="pd-page">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon">😕</div>
            <h3>{error || 'Product not found'}</h3>
            <Link to="/products" className="btn btn-outline">Back to Products</Link>
          </div>
        </div>
      </div>
    );
  }

  const images = product.images && product.images.length > 0
    ? product.images
    : product.image
      ? [product.image]
      : [];

  const unit = product.unit || product.weight || '';

  return (
    <div className="pd-page">
      <div className="container">
        <Link to="/products" className="pd-back animate-fade-in">
          <ArrowLeft size={18} /> Back to Products
        </Link>

        <div className="pd-layout">
          {/* Image side */}
          <div className="pd-images animate-fade-in-left">
            <div className="pd-main-image-wrap">
              {images.length > 0 ? (
                <img
                  src={getImageUrl(images[activeImage])}
                  alt={product.name}
                  className="pd-main-image"
                />
              ) : (
                <div className="pd-image-placeholder">🌿</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="pd-thumbs">
                {images.map((img, i) => (
                  <button
                    key={i}
                    className={`pd-thumb${i === activeImage ? ' pd-thumb--active' : ''}`}
                    onClick={() => setActiveImage(i)}
                  >
                    <img src={getImageUrl(img)} alt={`${product.name} ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details side */}
          <div className="pd-details animate-fade-in-right">
            {product.category && <span className="badge">{product.category}</span>}
            <h1 className="pd-name">{product.name}</h1>

            <div className="pd-price-row">
              <span className="price price-large">₹{product.price}</span>
              {unit && <span className="pd-unit">/ {unit}</span>}
            </div>

            {product.description && (
              <div className="pd-description">
                <p>{product.description}</p>
              </div>
            )}

            <div className="pd-actions">
              <div className="qty-selector">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1}>
                  <Minus size={16} />
                </button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => q + 1)}>
                  <Plus size={16} />
                </button>
              </div>

              <button
                className={`btn btn-primary btn-lg pd-add-btn${added ? ' pd-add-btn--added' : ''}`}
                onClick={handleAdd}
                disabled={added}
              >
                {added ? (
                  <><Check size={20} /> Added to Cart!</>
                ) : (
                  <><ShoppingCart size={20} /> Add to Cart</>
                )}
              </button>
            </div>

            {product.stock !== undefined && (
              <p className="pd-stock">
                {product.stock > 0
                  ? <span className="pd-stock--in">✓ In Stock</span>
                  : <span className="pd-stock--out">✗ Out of Stock</span>
                }
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="pd-page">
      <div className="container">
        <div className="pd-layout">
          <div className="pd-images">
            <div className="skeleton" style={{ width: '100%', aspectRatio: '1', borderRadius: 'var(--radius-md)' }} />
          </div>
          <div className="pd-details">
            <div className="skeleton" style={{ width: '80px', height: '24px', borderRadius: 'var(--radius-full)', marginBottom: '16px' }} />
            <div className="skeleton skeleton-title" style={{ width: '70%', height: '36px' }} />
            <div className="skeleton" style={{ width: '120px', height: '32px', marginBottom: '24px' }} />
            <div className="skeleton skeleton-text" style={{ width: '100%' }} />
            <div className="skeleton skeleton-text" style={{ width: '90%' }} />
            <div className="skeleton skeleton-text" style={{ width: '75%' }} />
            <div className="skeleton skeleton-button" style={{ marginTop: '32px', maxWidth: '280px' }} />
          </div>
        </div>
      </div>
    </div>
  );
}
