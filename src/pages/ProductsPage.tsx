import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, Search, ShoppingCart, Star, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { ProductIcon } from '../components/ProductIcon';

const CATEGORIES = ['All', 'Audio', 'Wearables', 'Workstation', 'Accessories', 'Apparel'] as const;

export const ProductsPage: React.FC = () => {
  const { products, addToCart, cartCount } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState<string>(searchParams.get('category') || 'All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(600);
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({});
  const [quickView, setQuickView] = useState<Product | null>(null);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null && q !== query) setQuery(q);
    const cat = searchParams.get('category');
    if (cat && cat !== category) setCategory(cat);
  }, [searchParams]);

  const handleCategoryChange = (nextCat: string) => {
    setCategory(nextCat);
    const next = new URLSearchParams(searchParams);
    if (nextCat === 'All') next.delete('category');
    else next.set('category', nextCat);
    setSearchParams(next);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (p.price > maxPrice) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, query, category, sortBy, maxPrice]);

  const getSelectedColor = (product: Product) =>
    selectedColors[product.id] || product.colors[0];

  return (
    <div className="animate-fade-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">
            Browse curated hardware, workstation gear, and workspace essentials ({filtered.length} items).
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/cart')}
        >
          <ShoppingCart size={16} /> View Cart ({cartCount})
        </button>
      </div>

      {/* Filters & Search Bar */}
      <section className="card" style={{ marginBottom: 22 }} aria-label="Product filters">
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 380 }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="search"
                className="form-input"
                style={{ paddingLeft: 36 }}
                placeholder="Search products..."
                aria-label="Search products"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label htmlFor="product-sort" className="form-label" style={{ whiteSpace: 'nowrap' }}>
                Sort by
              </label>
              <select
                id="product-sort"
                className="form-select"
                style={{ width: 190 }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: 'auto' }}>
              <label htmlFor="max-price-slider" className="form-label" style={{ whiteSpace: 'nowrap' }}>
                Max Price: <strong>${maxPrice}</strong>
              </label>
              <input
                id="max-price-slider"
                type="range"
                min={50}
                max={600}
                step={10}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                style={{ accentColor: 'var(--primary)', width: 140 }}
              />
            </div>
          </div>

          <div
            role="group"
            aria-label="Category filter"
            style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => handleCategoryChange(cat)}
                className={`btn btn-sm ${category === cat ? 'btn-primary' : 'btn-secondary'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="card card-body" style={{ textAlign: 'center', padding: 48 }}>
          <h2 style={{ margin: '0 0 8px', fontSize: '1.15rem' }}>No matching products</h2>
          <p style={{ margin: '0 0 16px', color: 'var(--text-muted)' }}>
            Try adjusting your search term, category, or maximum price filter.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setQuery('');
              handleCategoryChange('All');
              setMaxPrice(600);
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <section className="product-grid" aria-label="Product catalog">
          {filtered.map((product) => {
            const activeColor = getSelectedColor(product);
            return (
              <article
                key={product.id}
                className="card card-hover"
                data-testid={`product-card-${product.id}`}
                style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
              >
                <div style={{ padding: 14, paddingBottom: 0 }}>
                  <div className="product-thumb" style={{ background: product.accentBg }}>
                    {product.badge && (
                      <span
                        className="badge badge-primary"
                        style={{
                          position: 'absolute',
                          top: 10,
                          left: 10,
                          background: '#0f172a',
                          color: '#ffffff',
                        }}
                      >
                        {product.badge}
                      </span>
                    )}
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Quick view ${product.name}`}
                      onClick={() => setQuickView(product)}
                      style={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        width: 32,
                        height: 32,
                        background: 'rgba(255,255,255,0.88)',
                        color: '#0f172a',
                      }}
                    >
                      <Eye size={15} />
                    </button>
                    <ProductIcon name={product.iconName} size={58} />
                  </div>
                </div>

                <div
                  className="card-body"
                  style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                      {product.category}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: '0.78rem',
                        fontWeight: 600,
                      }}
                    >
                      <Star size={13} fill="#f59e0b" color="#f59e0b" />
                      {product.rating.toFixed(1)}
                      <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                        ({product.reviewsCount})
                      </span>
                    </span>
                  </div>

                  <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{product.name}</h2>

                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.82rem',
                      color: 'var(--text-muted)',
                      lineHeight: 1.45,
                      flex: 1,
                    }}
                  >
                    {product.description}
                  </p>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() =>
                          setSelectedColors((prev) => ({ ...prev, [product.id]: color }))
                        }
                        aria-pressed={activeColor === color}
                        style={{
                          padding: '3px 8px',
                          fontSize: '0.72rem',
                          borderRadius: 6,
                          border:
                            activeColor === color
                              ? '1px solid var(--primary)'
                              : '1px solid var(--border)',
                          background:
                            activeColor === color ? 'var(--primary-soft)' : 'transparent',
                          color:
                            activeColor === color ? 'var(--primary)' : 'var(--text-secondary)',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {color}
                      </button>
                    ))}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: 8,
                      borderTop: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                      <span style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                        ${product.price.toFixed(2)}
                      </span>
                      {product.originalPrice && (
                        <span
                          style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-muted)',
                            textDecoration: 'line-through',
                          }}
                        >
                          ${product.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => addToCart(product.id, activeColor)}
                      aria-label={`Add ${product.name} to cart`}
                    >
                      <ShoppingCart size={14} /> Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Quick View Modal */}
      {quickView && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
        >
          <div className="modal-dialog">
            <div className="modal-header">
              <h2 id="quick-view-title" style={{ margin: 0, fontSize: '1.1rem' }}>
                {quickView.name}
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close product details"
                onClick={() => setQuickView(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div
                className="product-thumb"
                style={{ background: quickView.accentBg, height: 180, marginBottom: 16 }}
              >
                <ProductIcon name={quickView.iconName} size={68} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span className="badge badge-neutral">{quickView.category}</span>
                <span className="badge badge-success">{quickView.stock} in stock</span>
              </div>
              <p style={{ margin: '0 0 16px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {quickView.description}
              </p>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: 12 }}>
                ${quickView.price.toFixed(2)}
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setQuickView(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  addToCart(quickView.id, getSelectedColor(quickView));
                  setQuickView(null);
                }}
              >
                <ShoppingCart size={15} /> Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
