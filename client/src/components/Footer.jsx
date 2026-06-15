import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Instagram, Facebook, Twitter } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__top container">
        <div className="footer__grid">
          {/* Brand */}
          <div className="footer__col footer__brand">
            <Link to="/" className="footer__logo">
              <span className="footer__logo-icon">🌿</span>
              <span className="footer__logo-text">IndeSpice</span>
            </Link>
            <p className="footer__desc">
              Bringing the finest hand-picked Indian spices and dry fruits to
              your doorstep. Quality, authenticity, and freshness guaranteed.
            </p>
            <div className="footer__social">
              <a href="#" className="footer__social-link" aria-label="Instagram"><Instagram size={18} /></a>
              <a href="#" className="footer__social-link" aria-label="Facebook"><Facebook size={18} /></a>
              <a href="#" className="footer__social-link" aria-label="Twitter"><Twitter size={18} /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer__col">
            <h4 className="footer__col-title">Quick Links</h4>
            <ul className="footer__links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/location">Our Store</Link></li>
              <li><Link to="/cart">Cart</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="footer__col">
            <h4 className="footer__col-title">Categories</h4>
            <ul className="footer__links">
              <li><Link to="/products?category=spices">Spices</Link></li>
              <li><Link to="/products?category=dry-fruits">Dry Fruits</Link></li>
              <li><Link to="/products?category=seeds">Seeds</Link></li>
              <li><Link to="/products?category=herbs">Herbs</Link></li>
              <li><Link to="/products">All Products</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="footer__col">
            <h4 className="footer__col-title">Contact Us</h4>
            <ul className="footer__contact">
              <li>
                <MapPin size={16} />
                <span>New Delhi, India</span>
              </li>
              <li>
                <Phone size={16} />
                <span>+91 98765 43210</span>
              </li>
              <li>
                <Mail size={16} />
                <span>hello@indespice.com</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>&copy; {new Date().getFullYear()} IndeSpice. All rights reserved.</p>
          <div className="footer__payment">
            <span>💳</span>
            <span>🏦</span>
            <span>📱</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
