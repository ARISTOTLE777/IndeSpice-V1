import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard.jsx';
import { getProducts } from '../services/api.js';
import './Products.css';

const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'spices', label: 'Spices' },
  { key: 'dry-fruits', label: 'Dry Fruits' },
  { key: 'seeds', label: 'Seeds' },
  { key: 'herbs', label: 'Herbs' },
];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    setLoading(true);
    getProducts(category, search)
      .then((data) => {
        const list = Array.isArray(data) ? data : data.products || [];
        setProducts(list);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, search]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  const clearSearch = () => {
    setSearch('');
    setSearchInput('');
  };

  return (
    <div className="products-page">
      <div className="container">
        {/* Header */}
        <div className="products-page__header animate-fade-in-up">
          <h1>Our Products</h1>
          <p>Explore our premium collection of spices, dry fruits, and seeds</p>
        </div>

        {/* Filters */}
        <div className="products-page__filters animate-fade-in-up delay-1">
          <div className="products-page__categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                className={`products-page__cat-pill${category === cat.key ? ' products-page__cat-pill--active' : ''}`}
                onClick={() => setCategory(cat.key)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <form className="products-page__search" onSubmit={handleSearch}>
            <Search size={18} className="products-page__search-icon" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="products-page__search-input"
            />
            {searchInput && (
              <button type="button" className="products-page__search-clear" onClick={clearSearch}>
                <X size={16} />
              </button>
            )}
          </form>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="product-grid">
            {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state animate-fade-in">
            <div className="empty-icon">🔍</div>
            <h3>No Products Found</h3>
            <p>Try adjusting your search or filter to find what you&rsquo;re looking for.</p>
            <button className="btn btn-outline" onClick={() => { setCategory('all'); clearSearch(); }}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="product-grid animate-fade-in">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
