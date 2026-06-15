import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Award, Truck, Heart, Shield, Star } from 'lucide-react';
import { getImageUrl } from '../services/api.js';
import './About.css';

const stats = [
  { number: '5000+', label: 'Happy Customers' },
  { number: '100+', label: 'Premium Products' },
  { number: '10+', label: 'Years Experience' },
  { number: '50+', label: 'Sourcing Partners' },
];

const values = [
  {
    icon: <Leaf size={32} />,
    title: 'Pure & Natural',
    description: 'We source only the finest, unadulterated spices directly from farms across India, ensuring every product is 100% pure and natural.',
  },
  {
    icon: <Award size={32} />,
    title: 'Premium Quality',
    description: 'Every batch undergoes rigorous quality testing. We never compromise on quality, bringing you only the best grade spices and dry fruits.',
  },
  {
    icon: <Truck size={32} />,
    title: 'Farm to Table',
    description: 'Our direct sourcing model eliminates middlemen, ensuring freshness and fair prices for both farmers and customers.',
  },
  {
    icon: <Heart size={32} />,
    title: 'Crafted with Love',
    description: 'Each product is carefully cleaned, processed, and packed with love, preserving the authentic aroma and flavor.',
  },
  {
    icon: <Shield size={32} />,
    title: 'Trust & Transparency',
    description: 'We believe in complete transparency — from sourcing to packaging. What you see is what you get, always.',
  },
  {
    icon: <Star size={32} />,
    title: 'Customer First',
    description: 'Your satisfaction is our priority. We go above and beyond to ensure every order meets your expectations.',
  },
];

export default function About() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
  }, []);

  return (
    <div className={`about-page ${visible ? 'visible' : ''}`}>
      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-overlay"></div>
        <div className="about-hero-content">
          <span className="about-badge">🌿 Our Story</span>
          <h1>The IndeSpice Journey</h1>
          <p>
            From the lush farms of Kerala to the saffron fields of Kashmir, 
            we bring India's finest spices and dry fruits to your doorstep.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="about-story">
        <div className="container">
          <div className="story-grid">
            <div className="story-image">
              <img 
                src={getImageUrl('hero-spices.jpg')}
                alt="IndeSpice Premium Spices Collection" 
              />
              <div className="story-image-accent"></div>
            </div>
            <div className="story-content">
              <h2>A Legacy of <span className="gold">Flavor</span></h2>
              <p>
                IndeSpice was born from a simple belief — that every kitchen deserves 
                access to the finest, most authentic spices. What started as a small 
                family-run spice shop in the heart of Old Delhi has grown into a 
                trusted name for premium quality spices and dry fruits.
              </p>
              <p>
                Our founder's passion for pure, unadulterated spices led him to 
                travel across India — from the cardamom hills of Kerala to the 
                chilli fields of Guntur, from the saffron meadows of Kashmir to the 
                pepper gardens of Coorg. Every relationship with every farmer was 
                built on trust, fair trade, and a shared love for quality.
              </p>
              <p>
                Today, IndeSpice continues that legacy. We work directly with over 
                50 farming partners across 12 Indian states to bring you spices that 
                are fresh, pure, and bursting with flavor. No additives. No 
                preservatives. Just nature's best, delivered to your door.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="about-stats">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card" style={{ animationDelay: `${index * 0.1}s` }}>
                <span className="stat-number">{stat.number}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="about-values">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Our Values</span>
            <h2>What Sets Us <span className="gold">Apart</span></h2>
            <p>We're not just selling spices — we're preserving a tradition of excellence.</p>
          </div>
          <div className="values-grid">
            {values.map((value, index) => (
              <div key={index} className="value-card" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="value-icon">{value.icon}</div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="about-cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Experience the <span className="gold">Difference</span>?</h2>
            <p>Explore our collection of premium spices and dry fruits.</p>
            <Link to="/products" className="cta-button">
              Shop Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
