import { useEffect, useState } from 'react';
import { AlertTriangle, CalendarDays, CheckCircle2, ImageIcon, Info, Layers3, Package, ShieldCheck } from 'lucide-react';
import { api, assetUrl } from '../../utils/api';
import { Modal, PageSkeleton, StatusBadge } from '../../components/admin/ui/Common';

function DetailSection({ icon: Icon, title, children }) {
  return (
    <section className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
        <Icon size={17} className="text-blue-600" />
        {title}
      </h3>
      {children}
    </section>
  );
}

function ListItems({ items, icon: Icon = CheckCircle2 }) {
  if (!Array.isArray(items) || items.length === 0) {
    return <p className="text-sm text-slate-500">Not specified</p>;
  }

  return (
    <ul className="space-y-2">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="flex items-start gap-2 text-sm leading-6 text-slate-600">
          <Icon size={15} className="mt-1 shrink-0 text-blue-600" />
          <span>{typeof item === 'string' ? item : JSON.stringify(item)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ProductViewModal({ productId, isOpen, onClose }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (!isOpen || !productId) return;

    let cancelled = false;
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      setProduct(null);
      setActiveImage(0);
      try {
        const data = await api.getAdminProduct(productId);
        if (!cancelled) setProduct(data.product);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load product details');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProduct();
    return () => {
      cancelled = true;
    };
  }, [isOpen, productId]);

  const images = product?.images?.length
    ? product.images
    : product?.main_image
      ? [{ id: 'main', image_url: product.main_image, is_main: true }]
      : [];

  return (
    <Modal
      isOpen={isOpen}
      title="Product Details"
      onClose={onClose}
      className="max-w-6xl"
    >
      {loading ? (
        <PageSkeleton />
      ) : error ? (
        <div className="rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      ) : product ? (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-[minmax(260px,0.75fr)_minmax(0,1.25fr)]">
            <div className="space-y-3">
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                {images.length ? (
                  <img
                    src={assetUrl(images[Math.min(activeImage, images.length - 1)].image_url)}
                    alt={product.name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <ImageIcon size={40} />
                    <span className="text-sm">No image available</span>
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="grid grid-cols-5 gap-2">
                  {images.map((image, index) => (
                    <button
                      type="button"
                      key={image.id || index}
                      onClick={() => setActiveImage(index)}
                      className={`aspect-square overflow-hidden rounded-lg border-2 bg-slate-50 ${activeImage === index ? 'border-blue-600' : 'border-transparent hover:border-slate-300'}`}
                      aria-label={`View image ${index + 1}`}
                    >
                      <img src={assetUrl(image.image_url)} alt="" className="h-full w-full object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <StatusBadge status={product.status} />
                {product.featured && (
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                    Featured
                  </span>
                )}
              </div>

              <h2 className="text-2xl font-bold leading-tight text-slate-900">{product.name}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{product.short_description || 'No short description provided.'}</p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-100 p-3">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Category</span>
                  <span className="mt-1 block text-sm font-semibold text-slate-700">{product.category_name || 'Not assigned'}</span>
                </div>
                <div className="rounded-lg border border-slate-100 p-3">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Catalogue Page</span>
                  <span className="mt-1 block text-sm font-semibold text-slate-700">{product.source_page || 'Not specified'}</span>
                </div>
                <div className="rounded-lg border border-slate-100 p-3">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Sort Order</span>
                  <span className="mt-1 block text-sm font-semibold text-slate-700">{product.sort_order ?? 0}</span>
                </div>
                <div className="rounded-lg border border-slate-100 p-3">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Product ID</span>
                  <span className="mt-1 block text-sm font-semibold text-slate-700">#{product.id}</span>
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2">
                <span className="text-xs font-semibold text-slate-400">URL Slug:</span>
                <span className="ml-2 break-all text-xs text-slate-600">{product.slug}</span>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <DetailSection icon={Info} title="Full Description">
              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                {product.full_description || 'Not specified'}
              </p>
            </DetailSection>

            <DetailSection icon={Package} title="Key Features">
              <ListItems items={product.features} />
            </DetailSection>

            <DetailSection icon={Layers3} title="Technical Specifications">
              {Array.isArray(product.specifications) && product.specifications.length ? (
                <dl className="divide-y divide-slate-100">
                  {product.specifications.map((spec, index) => (
                    <div key={index} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 py-2 first:pt-0 last:pb-0">
                      <dt className="text-sm text-slate-500">{spec?.label || `Specification ${index + 1}`}</dt>
                      <dd className="text-right text-sm font-semibold text-slate-700">{spec?.value ?? '-'}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-sm text-slate-500">Not specified</p>
              )}
            </DetailSection>

            <DetailSection icon={ShieldCheck} title="Usage Instructions">
              <ListItems items={product.instructions} />
            </DetailSection>

            <DetailSection icon={AlertTriangle} title="Precautions">
              <ListItems items={product.precautions} icon={AlertTriangle} />
            </DetailSection>

            <DetailSection icon={CalendarDays} title="SEO & Publishing">
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">SEO Title</dt>
                  <dd className="mt-1 text-slate-600">{product.seo_title || 'Not specified'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">SEO Description</dt>
                  <dd className="mt-1 leading-6 text-slate-600">{product.seo_description || 'Not specified'}</dd>
                </div>
              </dl>
            </DetailSection>
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Close
            </button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
