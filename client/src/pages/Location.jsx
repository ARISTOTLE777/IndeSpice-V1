import { useEffect, useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { getShopInfo } from '../services/api';
import './Location.css';

export default function Location() {
  const [shopInfo, setShopInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    fetchShopInfo();
  }, []);

  const fetchShopInfo = async () => {
    try {
      const data = await getShopInfo();
      setShopInfo(data);
    } catch (err) {
      console.error('Failed to load shop info:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => setFormSubmitted(false), 3000);
    setFormData({ name: '', email: '', message: '' });
  };

  const openingHours = shopInfo?.opening_hours
    ? (typeof shopInfo.opening_hours === 'string' 
      ? JSON.parse(shopInfo.opening_hours) 
      : shopInfo.opening_hours)
    : null;

  const mapSrc = shopInfo?.map_embed 
    || `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3501.5!2d${shopInfo?.longitude || 77.2334}!3d${shopInfo?.latitude || 28.6506}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjjCsDM5JzAyLjIiTiA3N8KwMTQnMDAuMiJF!5e0!3m2!1sen!2sin!4v1234567890`;

  return (
    <div className={`location-page ${visible ? 'visible' : ''}`}>
      {/* Header */}
      <section className="location-hero">
        <div className="location-hero-content">
          <span className="location-badge">📍 Find Us</span>
          <h1>Visit Our <span className="gold">Store</span></h1>
          <p>Come experience the aroma and quality of our spices in person.</p>
        </div>
      </section>

      {/* Map Section */}
      <section className="location-map-section">
        <div className="container">
          <div className="map-wrapper">
            <iframe
              src={mapSrc}
              width="100%"
              height="450"
              style={{ border: 0, borderRadius: '16px' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="IndeSpice Store Location"
            ></iframe>
          </div>
        </div>
      </section>

      {/* Info + Contact Grid */}
      <section className="location-info-section">
        <div className="container">
          <div className="info-grid">
            {/* Shop Details */}
            <div className="shop-details-card">
              <h2>Store <span className="gold">Details</span></h2>
              
              {loading ? (
                <div className="info-skeleton">
                  <div className="skeleton-line"></div>
                  <div className="skeleton-line"></div>
                  <div className="skeleton-line"></div>
                </div>
              ) : (
                <>
                  <div className="info-item">
                    <div className="info-icon"><MapPin size={20} /></div>
                    <div>
                      <h4>Address</h4>
                      <p>{shopInfo?.address || 'Shop No. 42, Chandni Chowk, Old Delhi, Delhi 110006'}</p>
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-icon"><Phone size={20} /></div>
                    <div>
                      <h4>Phone</h4>
                      <p>{shopInfo?.phone || '+91 98765 43210'}</p>
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-icon"><Mail size={20} /></div>
                    <div>
                      <h4>Email</h4>
                      <p>{shopInfo?.email || 'contact@indespice.com'}</p>
                    </div>
                  </div>

                  {/* Opening Hours */}
                  <div className="opening-hours">
                    <div className="info-icon"><Clock size={20} /></div>
                    <div>
                      <h4>Opening Hours</h4>
                      {openingHours ? (
                        <div className="hours-table">
                          {Object.entries(openingHours).map(([day, hours]) => (
                            <div key={day} className="hours-row">
                              <span className="hours-day">{day}</span>
                              <span className="hours-time">{hours}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="hours-table">
                          <div className="hours-row">
                            <span className="hours-day">Monday - Saturday</span>
                            <span className="hours-time">9:00 AM - 8:00 PM</span>
                          </div>
                          <div className="hours-row">
                            <span className="hours-day">Sunday</span>
                            <span className="hours-time">10:00 AM - 6:00 PM</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Contact Form */}
            <div className="contact-form-card">
              <h2>Send Us a <span className="gold">Message</span></h2>
              <p className="form-subtitle">Have a question? We'd love to hear from you.</p>
              
              {formSubmitted ? (
                <div className="form-success">
                  <div className="success-icon">✓</div>
                  <h3>Message Sent!</h3>
                  <p>Thank you for reaching out. We'll get back to you soon.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="contact-form">
                  <div className="form-group">
                    <label htmlFor="contact-name">Your Name</label>
                    <input
                      id="contact-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-email">Email Address</label>
                    <input
                      id="contact-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john@example.com"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-message">Message</label>
                    <textarea
                      id="contact-message"
                      rows="5"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us what you need..."
                      required
                    ></textarea>
                  </div>
                  <button type="submit" className="submit-btn">
                    <Send size={18} />
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
