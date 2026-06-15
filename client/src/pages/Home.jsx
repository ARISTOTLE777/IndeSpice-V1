import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Truck, ShieldCheck, Leaf, Star, ArrowRight } from 'lucide-react';
import Hero from '../components/Hero.jsx';
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard.jsx';
import { getProducts } from '../services/api.js';
import './Home.css';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts()
      .then((data) => {
        const list = Array.isArray(data) ? data : data.products || [];
        setProducts(list.slice(0, 8));
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const features = [
    { icon: <Leaf size={28} />, title: 'Fresh Quality', desc: 'Hand-picked and sourced directly from farms across India, ensuring maximum freshness.' },
    { icon: <Truck size={28} />, title: 'Fast Delivery', desc: 'Quick and reliable delivery right to your doorstep with careful packaging.' },
    { icon: <ShieldCheck size={28} />, title: '100% Authentic', desc: 'Guaranteed pure and authentic products with no artificial additives or preservatives.' },
    { icon: <Star size={28} />, title: 'Best Prices', desc: 'Premium quality at competitive prices. Direct sourcing means better value for you.' },
  ];

  return (
    <div className="home">
      <Hero />

      {/* Featured Products */}
      <section className="page-section home__products">
        <div className="container">
          <div className="section-heading">
            <h2>Featured Products</h2>
            <div className="decorative-line"><span>✦</span></div>
            <p>Discover our hand-picked selection of premium spices and dry fruits</p>
          </div>

          <div className="product-grid">
            {loading
              ? [...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)
              : products.map((p) => <ProductCard key={p._id} product={p} />)
            }
          </div>

          {!loading && products.length > 0 && (
            <div className="home__products-cta">
              <Link to="/products" className="btn btn-outline">
                View All Products <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="page-section home__features">
        <div className="container">
          <div className="section-heading">
            <h2>Why Choose Us</h2>
            <div className="decorative-line"><span>✦</span></div>
            <p>What makes IndeSpice the preferred choice for premium spices</p>
          </div>

          <div className="home__features-grid">
            {features.map((feat, i) => (
              <div key={i} className="home__feature-card" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="home__feature-icon">{feat.icon}</div>
                <h3>{feat.title}</h3>
                <p>{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="home__cta-banner">
        <div className="container">
          <div className="home__cta-content">
            <h2>Ready to Elevate Your Kitchen?</h2>
            <p>
              Explore our collection of premium spices and dry fruits.
              Free delivery on orders above ₹500.
            </p>
            <Link to="/products" className="btn btn-primary btn-lg">
              Shop Now <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
