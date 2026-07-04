import { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { ShoppingCart, Menu, X, User, Package, Shield } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useCustomer } from '../context/CustomerContext.jsx';
import { useAdminAuth } from '../admin/context/AdminAuthContext.jsx';
import './Navbar.css';

export default function Navbar() {
  const { cartCount } = useCart();
  const { customer, isLoggedIn } = useCustomer();
  const { isAuthenticated: isAdmin } = useAdminAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Products' },
    { to: '/about', label: 'About' },
    { to: '/location', label: 'Location' },
  ];

  const closeMobileMenu = () => setMenuOpen(false);

  return (
    <nav className={`navbar${scrolled ? ' navbar--scrolled' : ''}`}>
      <div className="navbar__inner container">
        <Link to="/" className="navbar__logo" onClick={closeMobileMenu}>
          <img src="/logo.png" alt="IndeSpice" className="navbar__logo-img" style={{ height: '60px', objectFit: 'contain' }} />
        </Link>

        <ul className="navbar__links hide-mobile">
          {navLinks.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `navbar__link${isActive ? ' navbar__link--active' : ''}`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="navbar__actions">
          {/* My Orders / Login link */}
          <Link to="/my-orders" className="navbar__user-link hide-mobile" onClick={closeMobileMenu}>
            {isLoggedIn ? (
              <>
                <User size={18} />
                <span className="navbar__user-name">{customer?.name || 'My Orders'}</span>
              </>
            ) : (
              <>
                <Package size={18} />
                <span className="navbar__user-name">Track Order</span>
              </>
            )}
          </Link>

          {/* Admin Panel link */}
          <Link to="/admin" className="navbar__admin-link hide-mobile" onClick={closeMobileMenu}>
            <Shield size={16} />
            <span>Admin</span>
          </Link>

          <Link to="/cart" className="navbar__cart" onClick={closeMobileMenu}>
            <ShoppingCart size={22} />
            {cartCount > 0 && <span className="navbar__cart-badge">{cartCount}</span>}
          </Link>

          <button
            className="navbar__hamburger show-mobile-only"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`navbar__mobile-menu${menuOpen ? ' navbar__mobile-menu--open' : ''}`}>
        <ul>
          {navLinks.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `navbar__mobile-link${isActive ? ' navbar__mobile-link--active' : ''}`
                }
                onClick={closeMobileMenu}
              >
                {link.label}
              </NavLink>
            </li>
          ))}
          <li>
            <NavLink
              to="/my-orders"
              className={({ isActive }) =>
                `navbar__mobile-link${isActive ? ' navbar__mobile-link--active' : ''}`
              }
              onClick={closeMobileMenu}
            >
              {isLoggedIn ? '📦 My Orders' : '📦 Track Order'}
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `navbar__mobile-link navbar__mobile-link--admin${isActive ? ' navbar__mobile-link--active' : ''}`
              }
              onClick={closeMobileMenu}
            >
              🛡️ Admin Panel
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `navbar__mobile-link${isActive ? ' navbar__mobile-link--active' : ''}`
              }
              onClick={closeMobileMenu}
            >
              Cart {cartCount > 0 && `(${cartCount})`}
            </NavLink>
          </li>
        </ul>
      </div>

      {menuOpen && <div className="navbar__overlay" onClick={closeMobileMenu} />}
    </nav>
  );
}
