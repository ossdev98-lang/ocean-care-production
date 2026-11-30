import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, ArrowRight } from 'lucide-react';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import { categories } from '../data/categories';
import { companyInfo } from '../data/certificates';
import GlassCard from '../components/common/GlassCard';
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
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const { data: productsData, loading, error } = useProducts();
  const { data: apiCategories } = useCategories({ is_active: 'true' });

  const allCategories = apiCategories || categories;
  const products = productsData?.products || [];
  const total = productsData?.pagination?.total || 0;

  useEffect(() => {
    const category = searchParams.get('category');
    if (category && allCategories.some((item) => String(item.id) === category || item.slug === category)) {
      setActiveCategory(category);
      setIsFilterOpen(true);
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

      <section className="bg-navy-deep py-20 lg:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-navy-deep to-navy-primary/80" />
        <div className="absolute top-0 left-1/4 w-full h-full bg-navy-primary/30 pointer-events-none" />
        <div className="relative z-10 container-max px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-extrabold text-white mb-6"
          >
            Product Catalogue
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-cyan-secondary/90 text-lg md:text-xl max-w-2xl mx-auto mb-10"
          >
            Explore the complete Ocean Care range of medical, surgical and healthcare products.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-80 px-5 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-cyan-primary smooth-transition"
            />
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="px-6 py-3 bg-white/10 border border-white/20 text-white rounded-xl font-medium smooth-transition hover:bg-white/20 flex items-center gap-2"
            >
              <Filter size={18} strokeWidth={2} />
              Filter by Category
            </button>
          </motion.div>
        </div>
      </section>

      <section className="py-16">
        <div className="container-max px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-primary"></div>
              <p className="text-text-secondary mt-4">Loading products...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-red-500 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="text-cyan-primary hover:underline font-medium"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row gap-6 lg:gap-0">
              {isFilterOpen && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="hidden lg:block w-64 order-2"
                >
                  <GlassCard padding="p-6">
                    <h3 className="text-sm font-bold text-navy-deep uppercase tracking-wider mb-6">Categories</h3>
                    <div className="space-y-3">
                      <button
                        onClick={() => setActiveCategory('all')}
                        className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          activeCategory === 'all'
                            ? 'bg-cyan-primary text-white shadow-sm'
                            : 'text-text-secondary hover:text-cyan-primary hover:bg-soft-blue/50'
                        }`}
                      >
                        All Categories ({total})
                      </button>
                      {allCategories.map((cat) => {
                        const count = products.filter(
                          (p) => p.category_name === cat.name || p.category === cat.slug || p.category === cat.id
                        ).length;
                        return (
                          <button
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.slug || cat.id)}
                            className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                              activeCategory === cat.slug || activeCategory === String(cat.id)
                                ? 'bg-cyan-primary text-white shadow-sm'
                                : 'text-text-secondary hover:text-cyan-primary hover:bg-soft-blue/50'
                            }`}
                          >
                            {cat.name} ({count})
                          </button>
                        );
                      })}
                    </div>
                  </GlassCard>
                </motion.div>
              )}

              <div className="flex-1 order-1 lg:order-1">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold text-navy-deep">
                    {activeCategory === 'all' ? 'All Products' : categoryObj?.name || activeCategory}
                  </h2>
                  <span className="text-sm text-text-secondary bg-soft-blue/50 px-3 py-1 rounded-full border border-soft-blue/30">
                    {filteredProducts.length} products found
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => (
                      <div key={product.id} className="flex flex-col">
                        <ProductCard product={product} />
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                      <Search size={48} className="text-text-secondary/30 mb-4" />
                      <h3 className="text-xl font-bold text-navy-deep mb-2">No products found</h3>
                      <p className="text-text-secondary">Try adjusting your search or filter criteria.</p>
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setActiveCategory('all');
                        }}
                        className="mt-6 text-sm font-semibold text-cyan-primary hover:underline"
                      >
                        Clear filters
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function ProductCard({ product }) {
  const catName = product.category_name || product.category || '';
  const imageUrl = getProductImageHelper(product);

  return (
    <GlassCard className="group cursor-pointer overflow-hidden" padding="p-0">
      <div className="relative h-48 overflow-hidden">
        <img
          src={assetUrl(imageUrl)}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          loading="lazy"
        />
        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-[10px] font-semibold text-cyan-primary uppercase border border-cyan-primary/30">
          {catName}
        </div>
      </div>
      <div className="p-5">
        <Link
          to={`/products/${product.slug}`}
          className="text-navy-primary font-semibold text-sm mb-1 block hover:text-cyan-primary smooth-transition"
        >
          {product.name}
        </Link>
        <p className="text-[11px] text-text-secondary line-clamp-2">
          {product.short_description || ''}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <Link
            to={`/products/${product.slug}`}
            className="flex-1 py-3 bg-navy-primary text-white text-sm font-semibold rounded-xl text-center smooth-transition hover:bg-navy-deep hover:shadow-cyan-glow flex items-center justify-center gap-1"
          >
            View Details <ArrowRight size={14} strokeWidth={2} />
          </Link>
          <button
            onClick={(e) => {
              e.preventDefault();
              const msg = encodeURIComponent(
                `Hello A & H MEDICARE, I am interested in ${product.name}. Please share product details, availability and quotation.`
              );
              window.open(`https://wa.me/${companyInfo.whatsappNumber}?text=${msg}`, '_blank');
            }}
            className="flex-1 py-3 bg-white text-navy-primary text-sm font-semibold rounded-xl border border-navy-primary/20 text-center smooth-transition hover:bg-navy-primary hover:text-white flex items-center justify-center gap-1"
          >
            <WhatsAppIcon size={14} strokeWidth={2} />
            Enquire
          </button>
        </div>
      </div>
    </GlassCard>
  );
}

function getProductImageHelper(product) {
  if (product.images && product.images.length > 0) {
    const main = product.images.find((img) => img.is_main);
    return main ? main.image_url : product.images[0].image_url;
  }
  return product.main_image || '/assets/products/placeholder.webp';
}
