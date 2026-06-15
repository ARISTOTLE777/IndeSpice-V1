import { Link } from 'react-router-dom';
import { ArrowRight, Leaf } from 'lucide-react';
import './Hero.css';

export default function Hero() {
  return (
    <section className="hero">
      {/* Background decorations */}
      <div className="hero__bg-gradient" />
      <div className="hero__particles">
        {[...Array(6)].map((_, i) => (
          <span key={i} className={`hero__particle hero__particle--${i + 1}`} />
        ))}
      </div>

      <div className="hero__inner container">
        <div className="hero__content animate-fade-in-up">
          <div className="hero__label">
            <Leaf size={16} />
            <span>Premium Quality Since 2020</span>
          </div>

          <h1 className="hero__title">
            Premium Quality
            <br />
            <span className="hero__title-accent">Spices & Dry Fruits</span>
          </h1>

          <p className="hero__subtitle">
            Discover the finest hand-picked spices and dry fruits sourced directly
            from the heartlands of India. Bringing authentic flavors and
            unmatched freshness to your kitchen.
          </p>

          <div className="hero__actions">
            <Link to="/products" className="btn btn-primary btn-lg hero__cta">
              Shop Now <ArrowRight size={18} />
            </Link>
            <Link to="/about" className="btn btn-outline btn-lg hero__cta">
              Learn More
            </Link>
          </div>

          <div className="hero__stats">
            <div className="hero__stat">
              <strong>5000+</strong>
              <span>Happy Customers</span>
            </div>
            <div className="hero__stat-divider" />
            <div className="hero__stat">
              <strong>100+</strong>
              <span>Products</span>
            </div>
            <div className="hero__stat-divider" />
            <div className="hero__stat">
              <strong>100%</strong>
              <span>Authentic</span>
            </div>
          </div>
        </div>

        <div className="hero__visual animate-fade-in-right">
          <div className="hero__blob">
            <div className="hero__blob-ring hero__blob-ring--1" />
            <div className="hero__blob-ring hero__blob-ring--2" />
            <div className="hero__blob-ring hero__blob-ring--3" />
            <div className="hero__blob-emoji">🌶️</div>
          </div>
          <div className="hero__floating-icons">
            <span className="hero__float-item hero__float-item--1">🫚</span>
            <span className="hero__float-item hero__float-item--2">🌰</span>
            <span className="hero__float-item hero__float-item--3">🍂</span>
            <span className="hero__float-item hero__float-item--4">✨</span>
          </div>
        </div>
      </div>

      <div className="hero__scroll-hint">
        <div className="hero__scroll-line" />
      </div>
    </section>
  );
}
