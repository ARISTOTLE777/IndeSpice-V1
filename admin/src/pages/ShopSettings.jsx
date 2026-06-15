import { useState, useEffect } from 'react';
import { getShopInfo, updateShopInfo } from '../services/api';
import {
  Save,
  MapPin,
  Clock,
  Globe,
  Instagram,
  Facebook,
  Twitter,
  Loader,
} from 'lucide-react';
import './ShopSettings.css';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const defaultHours = DAYS.map((day) => ({
  day,
  open: '09:00',
  close: '21:00',
}));

export default function ShopSettings() {
  const [form, setForm] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    mapsUrl: '',
    latitude: '',
    longitude: '',
    openingHours: defaultHours,
    socialLinks: {
      instagram: '',
      facebook: '',
      twitter: '',
    },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchShopInfo();
  }, []);

  const fetchShopInfo = async () => {
    try {
      const data = await getShopInfo();
      const shop = data.shop || data;
      setForm({
        name: shop.name || '',
        address: shop.address || '',
        phone: shop.phone || '',
        email: shop.email || '',
        mapsUrl: shop.mapsUrl || shop.maps_url || shop.googleMapsUrl || '',
        latitude: shop.latitude || shop.lat || '',
        longitude: shop.longitude || shop.lng || '',
        openingHours: shop.openingHours || shop.opening_hours || defaultHours,
        socialLinks: {
          instagram: shop.socialLinks?.instagram || shop.social_links?.instagram || '',
          facebook: shop.socialLinks?.facebook || shop.social_links?.facebook || '',
          twitter: shop.socialLinks?.twitter || shop.social_links?.twitter || '',
        },
      });
    } catch (err) {
      // Use defaults if fetch fails
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSocialChange = (platform, value) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [platform]: value },
    }));
  };

  const handleHoursChange = (index, field, value) => {
    setForm((prev) => {
      const hours = [...prev.openingHours];
      hours[index] = { ...hours[index], [field]: value };
      return { ...prev, openingHours: hours };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateShopInfo(form);
      showToast('Shop settings saved successfully', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="shop-settings">
        <div className="card">
          <div style={{ padding: '20px' }}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton skeleton-row" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="shop-settings">
      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <div className="card mb-3">
          <div className="card-header">
            <h3>Basic Information</h3>
          </div>
          <div className="form-group">
            <label>Shop Name</label>
            <input
              type="text"
              placeholder="Your shop name"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Address</label>
            <textarea
              placeholder="Full shop address"
              value={form.address}
              onChange={(e) => handleChange('address', e.target.value)}
              rows={3}
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                placeholder="+91 XXXXX XXXXX"
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="shop@example.com"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="card mb-3">
          <div className="card-header">
            <h3>
              <MapPin size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8 }} />
              Location
            </h3>
          </div>
          <div className="form-group">
            <label>Google Maps Embed URL</label>
            <input
              type="text"
              placeholder="https://www.google.com/maps/embed?pb=..."
              value={form.mapsUrl}
              onChange={(e) => handleChange('mapsUrl', e.target.value)}
            />
          </div>
          {form.mapsUrl && (
            <div className="maps-preview mb-2">
              <iframe
                src={form.mapsUrl}
                width="100%"
                height="250"
                style={{ border: 0, borderRadius: '8px' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Shop Location"
              />
            </div>
          )}
          <div className="form-row">
            <div className="form-group">
              <label>Latitude</label>
              <input
                type="number"
                step="any"
                placeholder="e.g. 19.0760"
                value={form.latitude}
                onChange={(e) => handleChange('latitude', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Longitude</label>
              <input
                type="number"
                step="any"
                placeholder="e.g. 72.8777"
                value={form.longitude}
                onChange={(e) => handleChange('longitude', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Opening Hours */}
        <div className="card mb-3">
          <div className="card-header">
            <h3>
              <Clock size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8 }} />
              Opening Hours
            </h3>
          </div>
          <div className="hours-grid">
            {form.openingHours.map((item, idx) => (
              <div key={item.day} className="hours-row">
                <span className="hours-day">{item.day}</span>
                <div className="hours-inputs">
                  <input
                    type="time"
                    value={item.open}
                    onChange={(e) => handleHoursChange(idx, 'open', e.target.value)}
                  />
                  <span className="hours-separator">to</span>
                  <input
                    type="time"
                    value={item.close}
                    onChange={(e) => handleHoursChange(idx, 'close', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Social Links */}
        <div className="card mb-3">
          <div className="card-header">
            <h3>
              <Globe size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8 }} />
              Social Links
            </h3>
          </div>
          <div className="form-group">
            <label className="social-label">
              <Instagram size={16} /> Instagram
            </label>
            <input
              type="url"
              placeholder="https://instagram.com/yourshop"
              value={form.socialLinks.instagram}
              onChange={(e) => handleSocialChange('instagram', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="social-label">
              <Facebook size={16} /> Facebook
            </label>
            <input
              type="url"
              placeholder="https://facebook.com/yourshop"
              value={form.socialLinks.facebook}
              onChange={(e) => handleSocialChange('facebook', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="social-label">
              <Twitter size={16} /> Twitter
            </label>
            <input
              type="url"
              placeholder="https://twitter.com/yourshop"
              value={form.socialLinks.twitter}
              onChange={(e) => handleSocialChange('twitter', e.target.value)}
            />
          </div>
        </div>

        {/* Save Button */}
        <div className="save-bar">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? (
              <>
                <Loader size={18} className="spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Settings
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
