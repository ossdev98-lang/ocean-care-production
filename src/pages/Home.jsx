import { ArrowRight, ArrowUpRight, MapPin, Phone, Mail, Activity, Syringe, Shield, Bandage, Heart, Bone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProducts, useCategories, useCertificates, useSettings } from '../hooks/useApi';
import { assetUrl } from '../utils/api';
import { companyInfo } from '../data/certificates';
import WhatsAppButton from '../components/common/WhatsAppButton';

const categoryIcons = [Activity, Syringe, Shield, Bandage, Heart, Bone];

export default function Home() {
  const { data: productsData, loading: productsLoading } = useProducts({ limit: 8, status: 'published' });
  const { data: categoriesData } = useCategories({ is_active: 'true' });
  const { data: certificatesData } = useCertificates({ display_status: 'true' });
  const { data: settings } = useSettings({ group_name: 'contact' });

  const categories = categoriesData || [];
  const products = productsData?.products || [];
  const certificates = certificatesData || [];
  const featured = products.slice(0, 4);

  const getSetting = (key, fallback) => {
    if (!settings) return fallback;
    return settings[key] || fallback;
  };

  const phone = getSetting('contact_phone', getSetting('phone', companyInfo.phone));
  const email = getSetting('contact_email', getSetting('email', companyInfo.email));
  const address = getSetting('contact_address', getSetting('address', companyInfo.address));

  if (productsLoading) {
    return (
      <main className="site-home">
        <WhatsAppButton />
        <div className="flex flex-col items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-primary"></div>
          <p className="text-text-secondary mt-4">Loading...</p>
        </div>
      </main>
    );
  }

  return <main className="site-home">
    <WhatsAppButton />
    <section className="hero-stage">
      <div className="container-max hero-stage-inner">
        <span className="hero-stage-label"><span className="eyebrow-mark"/> A &amp; H MEDICARE <i>/</i> OCEAN CARE</span>
        <div className="hero-backdrop-word" aria-hidden="true">HEALTHCARE</div>
        <img className="hero-team-image" src="/assets/banners/Smiling%20Business%20Team%20Cutout.png" alt="Smiling business team" fetchPriority="high"/>
        <div className="hero-copy">
          <span className="hero-copy-label">OCEAN CARE · MEDICAL &amp; SURGICAL</span>
          <h1>Every breath<br/><em>matters.</em></h1>
          <p className="hero-description">Medical, surgical and healthcare essentials, thoughtfully presented by A &amp; H MEDICARE under the Ocean Care brand.</p>
          <div className="hero-actions"><Link className="button button-primary" to="/products">Explore catalogue <ArrowRight size={17}/></Link><Link className="button button-quiet" to="/contact">Contact us <ArrowUpRight size={17}/></Link></div>
        </div>
        <div className="hero-facts">
          <aside className="hero-fact"><span>THE CATALOGUE</span><strong>{productsData?.pagination?.total || products.length}</strong><small>Product listings</small></aside>
          <aside className="hero-fact"><span>PRODUCT RANGE</span><strong>{String(categories.length).padStart(2,'0')}</strong><small>Categories to explore</small></aside>
        </div>
        <div className="hero-stage-footer"><span>Every breath matters. Every life deserves care.</span><span>INDORE, INDIA</span></div>
      </div>
    </section>

    <section id="catalogue-categories" className="category-section section-block">
      <div className="container-max"><div className="section-heading-row"><div><p className="eyebrow">THE CATALOGUE</p><h2>Care across every category.</h2></div><Link className="text-link" to="/products">View all products <ArrowRight size={16}/></Link></div>
        <div className="category-grid">{categories.map((cat, index) => { const Icon = categoryIcons[index] || Shield; return <Link to={`/products?category=${cat.slug || cat.id}`} className="category-card" key={cat.id}><div className="category-card-top"><span>0{index+1} <i>/ 0{categories.length}</i></span><span className="category-icon"><Icon size={19} strokeWidth={1.7}/></span></div><h3>{cat.name}</h3><p>{cat.description}</p><span className="category-card-link">Explore category <ArrowUpRight size={15}/></span></Link>; })}</div>
      </div>
    </section>

    <section className="featured-section section-block">
      <div className="container-max"><div className="section-heading-row"><div><p className="eyebrow">SELECTED PRODUCTS</p><h2>Made to be understood.</h2><p className="section-lede">Explore selected products from the Ocean Care catalogue.</p></div><Link className="text-link" to="/products">Browse the catalogue <ArrowRight size={16}/></Link></div>
        <div className="featured-grid">{featured.map((p, i) => {
          const catName = p.category_name || p.category || '';
          const imgUrl = p.images && p.images.length > 0
            ? (p.images.find((img) => img.is_main)?.image_url || p.images[0].image_url)
            : p.main_image || '/assets/products/placeholder.webp';
          return <Link className="featured-product" to={`/products/${p.slug}`} key={p.id}>
            <div className="featured-image"><img src={assetUrl(imgUrl)} alt={p.name} loading="lazy"/><span className="product-index">0{i+1}</span></div>
            <div className="featured-meta"><span>{catName}</span><ArrowUpRight size={16}/></div>
            <h3>{p.name}</h3>
            <span className="view-details">View details <ArrowRight size={14}/></span>
          </Link>;
        })}</div>
      </div>
    </section>

    <section className="company-section section-block"><div className="container-max company-grid"><div className="company-visual"><img src="/assets/logo/logo.png" alt="Ocean Care brand logo"/><span>INDORE, INDIA</span></div><div className="company-copy"><p className="eyebrow">ABOUT THE COMPANY</p><h2>A healthcare products company rooted in care.</h2><p>A &amp; H MEDICARE is based in Indore, Madhya Pradesh. The supplied company documents list manufacturing, import, export and marketing activities. Ocean Care is the product brand presented in the catalogue.</p><Link to="/about" className="text-link">Learn about A &amp; H MEDICARE <ArrowRight size={16}/></Link><div className="company-facts"><div><span>PRODUCT BRAND</span><strong>Ocean Care</strong></div><div><span>BUSINESS ACTIVITIES</span><strong>{companyInfo.businessActivities}</strong></div></div></div></div></section>

    <section className="quality-section section-block"><div className="container-max quality-grid"><div><p className="eyebrow">QUALITY &amp; DOCUMENTATION</p><h2>Clear information.<br/><em>Documented standards.</em></h2><p className="section-lede">Review the certificates provided by A &amp; H MEDICARE, including their recorded dates, scopes and issuing organizations.</p><Link className="button button-outline" to="/certifications">View certificates <ArrowRight size={16}/></Link></div><div className="quality-docs">{certificates.slice(0,3).map((cert)=><Link className="quality-doc" to="/certifications" key={cert.id}><span className="doc-icon"><Shield size={19}/></span><span><strong>{cert.name}</strong><small>{cert.issuing_organization}</small></span><ArrowUpRight size={17}/></Link>)}</div></div></section>

    <section className="enquiry-section"><div className="container-max enquiry-inner"><div><p className="eyebrow">BUSINESS ENQUIRIES</p><h2>Let’s talk about<br/>what you need.</h2></div><div><p>For product information, availability, quotations or business enquiries, contact the A &amp; H MEDICARE team.</p><Link className="button button-light" to="/contact">Make an enquiry <ArrowRight size={17}/></Link></div></div></section>

    <section className="home-contact"><div className="container-max"><div className="section-heading-row"><div><p className="eyebrow">CONTACT A &amp; H MEDICARE</p><h2>We’re here to help.</h2></div><Link className="text-link" to="/contact">Full contact details <ArrowRight size={16}/></Link></div><div className="home-contact-grid"><div><MapPin/><span>VISIT</span><p>{address}</p></div><div><Phone/><span>CALL</span><a href={`tel:${phone.replace(/\D/g, '')}`}>{phone}</a></div><div><Mail/><span>EMAIL</span><a href={`mailto:${email}`}>{email}</a></div></div></div></section>
  </main>;
}
