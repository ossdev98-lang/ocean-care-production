import { useParams, Link } from 'react-router-dom';
import {
  Mail, FileText, Clock, Info, AlertTriangle, Shield, ArrowRight, ArrowLeft,
} from 'lucide-react';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import { categories } from '../data/categories';
import { companyInfo } from '../data/certificates';
import GlassCard from '../components/common/GlassCard';
import SectionReveal from '../components/common/SectionReveal';
import WhatsAppButton from '../components/common/WhatsAppButton';
import { useProductBySlug, useProducts } from '../hooks/useApi';
import { assetUrl } from '../utils/api';

export default function ProductDetails() {
  const { id } = useParams();
  const { data: product, loading, error } = useProductBySlug(id);
  const { data: productsData, error: relatedProductsError } = useProducts({ limit: 100, status: 'published' });
  const categoryObj = categories.find(
    (c) => c.id === product?.category || c.slug === product?.category
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-bg">
        <WhatsAppButton />
        <div className="container-max py-20 px-4 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-primary mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading product...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-bg">
        <WhatsAppButton />
        <div className="container-max py-20 px-4 text-center">
          <h1 className="text-3xl font-bold text-navy-deep mb-4">Product Not Found</h1>
          <p className="text-text-secondary mb-8">
            {error || 'The product you are looking for does not exist.'}
          </p>
          <Link to="/products" className="bg-navy-primary text-white px-6 py-3 rounded-xl font-medium smooth-transition hover:bg-navy-deep">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const whatsappMsg = encodeURIComponent(
    `Hello A & H MEDICARE, I am interested in ${product.name}. Please share product details, availability and quotation.`
  );

  const categoryLabel = categoryObj?.name || product.category_name || product.category || '';
  const relatedProducts = (productsData?.products || [])
    .filter((item) => {
      if (String(item.id) === String(product.id)) return false;
      if (product.category_id && item.category_id) {
        return String(item.category_id) === String(product.category_id);
      }
      const currentCategory = product.category_slug || product.category;
      const itemCategory = item.category_slug || item.category;
      return currentCategory && itemCategory === currentCategory;
    })
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-bg">
      <WhatsAppButton productName={product.name} />

      <section className="bg-white/50 border-b border-white/60">
        <div className="container-max px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm" aria-label="Breadcrumb">
            <Link to="/" className="text-text-secondary hover:text-cyan-primary smooth-transition">Home</Link>
            <span className="text-text-secondary/50">/</span>
            <Link to="/products" className="text-text-secondary hover:text-cyan-primary smooth-transition">Products</Link>
            <span className="text-text-secondary/50">/</span>
            <span className="text-navy-primary font-medium">{product.name}</span>
          </nav>
        </div>
      </section>

      <section className="py-12 lg:py-20">
        <div className="container-max px-4 sm:px-6 lg:px-8">
          <Link
            to="/products"
            className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-navy-primary shadow-sm transition-colors hover:bg-slate-50 lg:hidden"
          >
            <ArrowLeft size={17} strokeWidth={2} />
            Back to Products
          </Link>
          <div className="product-detail-content">
            <div className="product-detail-column">
              <SectionReveal className="product-detail-section product-detail-section--image">
                <div className="product-detail-image-frame relative mx-auto w-full max-w-[600px] aspect-square rounded-3xl overflow-hidden border border-white/60 shadow-soft bg-white">
                  <img
                    src={assetUrl(
                      product.images && product.images.length > 0
                        ? product.images.find((img) => img.is_main)?.image_url ||
                          product.images[0].image_url
                        : product.main_image || '/assets/products/placeholder.webp'
                    )}
                    alt={product.name}
                    className="product-detail-main-image"
                    loading="lazy"
                  />
                </div>
              </SectionReveal>

              {product.specifications && product.specifications.length > 0 && (
                <SectionReveal className="product-detail-section product-detail-section--specifications" delay={0.2}>
                  <GlassCard padding="p-6">
                    <h3 className="text-lg font-bold text-navy-deep mb-4 flex items-center gap-2">
                      <Info size={20} strokeWidth={2} />
                      Technical Specifications
                    </h3>
                    <div className="space-y-3">
                      {product.specifications.map((spec, i) => (
                        <div key={i} className="flex justify-between items-center py-2 border-b border-white/50 last:border-0">
                          <span className="text-text-secondary text-sm">{spec.label}</span>
                          <span className="text-navy-primary font-medium text-sm">{spec.value}</span>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </SectionReveal>
              )}

              {product.precautions && product.precautions.length > 0 && (
                <SectionReveal className="product-detail-section product-detail-section--precautions" delay={0.2}>
                  <GlassCard padding="p-6" className="border-amber-100/50 bg-amber-50/30">
                    <h3 className="text-lg font-bold text-navy-deep mb-4 flex items-center gap-2">
                      <AlertTriangle size={20} strokeWidth={2} className="text-amber-600" />
                      Precautions
                    </h3>
                    <ul className="space-y-3">
                      {product.precautions.map((prec, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className="w-2.5 h-2.5 rounded-full bg-amber-600 mt-1 shrink-0" />
                          <span className="text-text-secondary text-sm leading-relaxed">{prec}</span>
                        </li>
                      ))}
                    </ul>
                  </GlassCard>
                </SectionReveal>
              )}
            </div>

            <div className="product-detail-column">
              <SectionReveal className="product-detail-section product-detail-section--intro" delay={0.1}>
                <div>
                  <span className="text-[11px] font-bold text-cyan-primary uppercase tracking-widest mb-2 block">
                    {categoryLabel}
                  </span>
                  <h1 className="text-3xl md:text-4xl font-bold text-navy-deep mb-4 leading-tight">
                    {product.name}
                  </h1>
                  <p className="text-text-secondary leading-relaxed text-lg mb-6">
                    {product.short_description || ''}
                  </p>
                  <div className="flex gap-3">
                    <a
                      href={`https://wa.me/${companyInfo.whatsappNumber}?text=${whatsappMsg}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="product-detail-whatsapp flex-1 py-4 px-6 rounded-2xl font-semibold flex items-center justify-center gap-2 smooth-transition hover:shadow-cyan-glow"
                    >
                      <WhatsAppIcon size={20} strokeWidth={2} />
                      WhatsApp Enquiry
                    </a>
                    <Link
                      to="/contact"
                      className="flex-1 bg-white text-navy-primary py-4 px-6 rounded-2xl font-semibold border border-navy-primary/20 flex items-center justify-center gap-2 smooth-transition hover:bg-navy-primary hover:text-white"
                    >
                      <Mail size={20} strokeWidth={2} />
                      Email Us
                    </Link>
                  </div>
                </div>
              </SectionReveal>

              {product.full_description && (
                <SectionReveal className="product-detail-section product-detail-section--description" delay={0.2}>
                  <GlassCard padding="p-6">
                    <h3 className="text-lg font-bold text-navy-deep mb-3 flex items-center gap-2">
                      <FileText size={20} strokeWidth={2} />
                      Product Description
                    </h3>
                    <p className="text-text-secondary leading-relaxed">{product.full_description}</p>
                  </GlassCard>
                </SectionReveal>
              )}

              {product.features && product.features.length > 0 && (
                <SectionReveal className="product-detail-section product-detail-section--features" delay={0.2}>
                  <GlassCard padding="p-6">
                    <h3 className="text-lg font-bold text-navy-deep mb-4 flex items-center gap-2">
                      <Shield size={20} strokeWidth={2} />
                      Key Features
                    </h3>
                    <ul className="space-y-3">
                      {product.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className="w-2.5 h-2.5 rounded-full bg-cyan-primary mt-1 shrink-0" />
                          <span className="text-text-secondary text-sm leading-relaxed">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </GlassCard>
                </SectionReveal>
              )}

              {product.instructions && product.instructions.length > 0 && (
                <SectionReveal className="product-detail-section product-detail-section--instructions" delay={0.2}>
                  <GlassCard padding="p-6">
                    <h3 className="text-lg font-bold text-navy-deep mb-4 flex items-center gap-2">
                      <Clock size={20} strokeWidth={2} />
                      Usage Instructions
                    </h3>
                    <ol className="list-decimal list-inside space-y-2 text-text-secondary text-sm leading-relaxed">
                      {product.instructions.map((inst, i) => (
                        <li key={i}>{inst}</li>
                      ))}
                    </ol>
                  </GlassCard>
                </SectionReveal>
              )}

            </div>
          </div>
        </div>
      </section>
      {relatedProducts.length > 0 && (
        <section className="catalog-section section-block">
          <div className="container-max">
            <div className="section-heading-row">
              <div>
                <p className="eyebrow">YOU MAY ALSO LIKE</p>
                <h2>Related products</h2>
              </div>
              <Link className="text-link" to="/products">
                Browse all products <ArrowRight size={16} />
              </Link>
            </div>
            <div className="catalog-product-grid">
              {relatedProducts.map((item, index) => {
                const imageUrl = item.images?.find((image) => image.is_main)?.image_url
                  || item.images?.[0]?.image_url
                  || item.main_image
                  || '/assets/products/placeholder.webp';
                return (
                  <article className="catalog-product-card" key={item.id} style={{ '--card-index': index }}>
                    <Link to={`/products/${item.slug}`} className="catalog-product-image" aria-label={`View ${item.name}`}>
                      <img src={assetUrl(imageUrl)} alt={item.name} loading="lazy" />
                      <span className="catalog-product-category">{item.category_name || item.category || ''}</span>
                    </Link>
                    <div className="catalog-product-content">
                      <Link to={`/products/${item.slug}`} className="catalog-product-name">
                        {item.name}
                      </Link>
                      <p className="catalog-product-description">{item.short_description || ''}</p>
                      <div className="catalog-product-actions">
                        <Link to={`/products/${item.slug}`} className="catalog-details-link">
                          View details <ArrowRight size={15} strokeWidth={2} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            const message = encodeURIComponent(
                              `Hello A & H MEDICARE, I am interested in ${item.name}. Please share product details, availability and quotation.`
                            );
                            window.open(`https://wa.me/${companyInfo.whatsappNumber}?text=${message}`, '_blank');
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
              })}
            </div>
          </div>
        </section>
      )}
      {relatedProductsError && (
        <p className="container-max py-4 text-sm text-text-secondary" role="status">
          Related products could not be loaded.
        </p>
      )}
    </div>
  );
}
