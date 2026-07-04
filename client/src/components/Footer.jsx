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
              <img src="/logo.png" alt="IndeSpice" style={{ height: '140px', objectFit: 'contain' }} />
            </Link>
          </div>



          {/* Contact */}
          <div className="footer__col">
            <h4 className="footer__col-title">Contact Us</h4>
            <ul className="footer__contact">
              <li>
                <MapPin size={16} />
                <span>Ghaziabad, UP, India</span>
              </li>
              <li>
                <Phone size={16} />
                <span>+91 98115 15650</span>
              </li>
              <li>
                <Mail size={16} />
                <span>indespiceghaziabad@gmail.com</span>
              </li>
              <li>
                <Instagram size={16} />
                <a href="https://www.instagram.com/jharnanitin.garg?igsh=MW52bjVwemtucnluaA==" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>
                  @jharnanitin.garg
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>&copy; {new Date().getFullYear()} IndeSpice. All rights reserved.</p>

        </div>
      </div>
    </footer>
  );
}
