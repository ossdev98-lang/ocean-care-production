import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ArrowRight, X, PackageSearch } from 'lucide-react';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import { categories } from '../data/categories';
import { companyInfo } from '../data/certificates';
import WhatsAppButton from '../components/common/WhatsAppButton';
import { useProducts, useCategories } from '../hooks/useApi';
import { assetUrl } from '../utils/api';

const categoryMap = {
  'respiratory-medical-equipment': 'Respiratory & Medical Equipment',
  'surgical-infusion-products': 'Surgical & Infusion Products',
  'gloves-protective-products': 'Gloves & Protective Products',
  'bandages-dressings': 'Bandages & Dressings',
  'personal-healthcare-products': 'Personal & Healthcare Products',
  'orthopaedic-care': 'Orthopaedic Care',
};

export default function Products() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchParams] = useSearchParams();
  const { data: productsData, loading, error } = useProducts({ limit: 100, status: 'published' });
  const { data: apiCategories } = useCategories({ is_active: 'true' });

  const allCategories = apiCategories || categories;
  const products = productsData?.products || [];
  const total = productsData?.pagination?.total || 0;

  useEffect(() => {
    const category = searchParams.get('category');
    if (category && allCategories.some((item) => String(item.id) === category || item.slug === category)) {
      setActiveCategory(category);
    }
  }, [searchParams, allCategories]);

  const categoryObj = allCategories.find(
    (c) => String(c.id) === activeCategory || c.slug === activeCategory || c.name === activeCategory
  );

  const filteredProducts = products.filter((p) => {
      const productCategory = p.category_slug || p.category || '';
      const catName = p.category_name || categoryMap[productCategory] || productCategory;
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.short_description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        catName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'all'
        || String(p.category_id) === activeCategory
        || productCategory === activeCategory;
      return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-bg">
      <WhatsAppButton />

      <section className="catalog-hero">
        <div className="catalog-hero-inner container-max">
          <div className="catalog-hero-copy">
            <p className="catalog-eyebrow"><span />OCEAN CARE <i>/</i> PRODUCT RANGE</p>
            <h1>Healthcare essentials,<br /><em>chosen with care.</em></h1>
            <p className="catalog-hero-description">
              Explore our complete collection of medical, surgical and personal healthcare products.
            </p>
            <label className="catalog-search">
              <Search size={19} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search products or categories"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products or categories"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search">
                  <X size={17} />
                </button>
              )}
            </label>
          </div>
          <div className="catalog-hero-stats" aria-label="Catalogue overview">
            <div className="catalog-stat-icon"><PackageSearch size={23} /></div>
            <span>THE OCEAN CARE RANGE</span>
            <strong>{total || products.length || '—'}</strong>
            <p>products across {allCategories.length} care categories</p>
          </div>
        </div>
      </section>

      <section className="catalog-section">
        <div className="container-max">
          {loading ? (
            <div className="catalog-loading" role="status">
              <span className="catalog-spinner" />
              <p>Loading the Ocean Care range...</p>
            </div>
          ) : error ? (
            <div className="catalog-empty">
              <h2>Products could not be loaded</h2>
              <p>{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="catalog-reset"
              >
                Try again
              </button>
            </div>
          ) : (
            <div>
              <div className="catalog-toolbar">
                <div>
                  <p className="catalog-overline">BROWSE THE RANGE</p>
                  <h2>{activeCategory === 'all' ? 'All products' : categoryObj?.name || activeCategory}</h2>
                </div>
                <span className="catalog-result-count">
                  <strong>{filteredProducts.length}</strong> {filteredProducts.length === 1 ? 'product' : 'products'}
                </span>
              </div>

              <nav className="catalog-categories" aria-label="Filter products by category">
                <button
                  type="button"
                  className={activeCategory === 'all' ? 'is-active' : ''}
                  onClick={() => setActiveCategory('all')}
                  aria-pressed={activeCategory === 'all'}
                >
                  All products <span>{products.length}</span>
                </button>
                {allCategories.map((cat) => {
                  const count = products.filter((p) => (
                    p.category_name === cat.name
                    || p.category_slug === cat.slug
                    || String(p.category_id) === String(cat.id)
                    || p.category === cat.slug
                    || p.category === cat.id
                  )).length;
                  const isActive = activeCategory === cat.slug || activeCategory === String(cat.id);
                  return (
                    <button
                      type="button"
                      key={cat.id}
                      className={isActive ? 'is-active' : ''}
                      onClick={() => setActiveCategory(cat.slug || String(cat.id))}
                      aria-pressed={isActive}
                    >
                      {cat.name} <span>{count}</span>
                    </button>
                  );
                })}
              </nav>

              {filteredProducts.length ? (
                <div className="catalog-product-grid">
                  {filteredProducts.map((product, index) => (
                    <ProductCard key={product.id} product={product} index={index} />
                  ))}
                </div>
              ) : (
                <div className="catalog-empty">
                  <div className="catalog-empty-icon"><Search size={23} /></div>
                  <h3>No products found</h3>
                  <p>Try a different search term or category.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('all');
                    }}
                    className="catalog-reset"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function ProductCard({ product, index }) {
  const catName = product.category_name || product.category || '';
  const imageUrl = getProductImageHelper(product);

  return (
    <article className="catalog-product-card" style={{ '--card-index': index }}>
      <Link to={`/products/${product.slug}`} className="catalog-product-image" aria-label={`View ${product.name}`}>
        <img
          src={assetUrl(imageUrl)}
          alt={product.name}
          loading="lazy"
        />
        <span className="catalog-product-category">{catName}</span>
      </Link>
      <div className="catalog-product-content">
        <Link
          to={`/products/${product.slug}`}
          className="catalog-product-name"
        >
          {product.name}
        </Link>
        <p className="catalog-product-description">
          {product.short_description || ''}
        </p>
        <div className="catalog-product-actions">
          <Link
            to={`/products/${product.slug}`}
            className="catalog-details-link"
          >
            View details <ArrowRight size={15} strokeWidth={2} />
          </Link>
          <button
            onClick={(e) => {
              e.preventDefault();
              const msg = encodeURIComponent(
                `Hello A & H MEDICARE, I am interested in ${product.name}. Please share product details, availability and quotation.`
              );
              window.open(`https://wa.me/${companyInfo.whatsappNumber}?text=${msg}`, '_blank');
            }}
            className="catalog-enquire-button"
          >
            <WhatsAppIcon size={14} strokeWidth={2} />
            Enquire
          </button>
        </div>
      </div>
    </article>
  );
}

function getProductImageHelper(product) {
  if (product.images && product.images.length > 0) {
    const main = product.images.find((img) => img.is_main);
    return main ? main.image_url : product.images[0].image_url;
  }
  return product.main_image || '/assets/products/placeholder.webp';
}
