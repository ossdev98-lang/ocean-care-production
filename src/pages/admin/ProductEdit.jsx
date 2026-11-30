import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, assetUrl } from '../../utils/api';
import { PageSkeleton, ErrorState, FileUpload, FormInput, FormTextarea, FormSelect, FormCheckbox, Toast } from '../../components/admin/ui/Common';
import { ArrowLeft, ChevronRight, Trash2 } from 'lucide-react';

export default function AdminProductEdit({ id: productId, isDialog = false, onClose, onSaved }) {
  const params = useParams();
  const id = productId || params.id;
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '', slug: '', category_id: '', short_description: '', full_description: '',
    features: [], specifications: [], instructions: [], precautions: [],
    source_page: '', main_image: '', featured: false, sort_order: 0, status: 'draft',
    seo_title: '', seo_description: '',
  });
  const [images, setImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [productLoaded, setProductLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({ open: false, type: 'success', title: '', description: '' });
  const navigate = useNavigate();

  const loadProduct = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getAdminProduct(id);
      const p = data.product;
      setForm({
        name: p.name || '',
        slug: p.slug || '',
        category_id: String(p.category_id || ''),
        short_description: p.short_description || '',
        full_description: p.full_description || '',
        features: Array.isArray(p.features) ? p.features : [],
        specifications: Array.isArray(p.specifications) ? p.specifications : [],
        instructions: Array.isArray(p.instructions) ? p.instructions : [],
        precautions: Array.isArray(p.precautions) ? p.precautions : [],
        source_page: p.source_page || '',
        main_image: p.main_image || '',
        featured: p.featured === true,
        sort_order: p.sort_order || 0,
        status: p.status || 'draft',
        seo_title: p.seo_title || '',
        seo_description: p.seo_description || '',
      });
      setImages(p.images || []);
      setProductLoaded(true);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load product');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const loadCategories = useCallback(async () => {
    try {
      const data = await api.getAdminCategories();
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message || 'Failed to load categories');
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleArrayChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaveLoading(true);
    try {
      if (newImages.length > 10) {
        throw new Error('You can upload a maximum of 10 product images at a time.');
      }
      const payload = {
        ...form,
        category_id: Number.parseInt(form.category_id, 10),
        features: Array.isArray(form.features) ? form.features : (form.features ? form.features.split('\n').filter(Boolean) : []),
        specifications: Array.isArray(form.specifications) ? form.specifications : (form.specifications ? JSON.parse(form.specifications || '[]') : []),
        instructions: Array.isArray(form.instructions) ? form.instructions : (form.instructions ? form.instructions.split('\n').filter(Boolean) : []),
        precautions: Array.isArray(form.precautions) ? form.precautions : (form.precautions ? form.precautions.split('\n').filter(Boolean) : []),
        source_page: form.source_page ? Number.parseInt(form.source_page, 10) : undefined,
        featured: form.featured === true,
        sort_order: parseInt(form.sort_order, 10) || 0,
        status: form.status || 'draft',
      };
      await api.updateAdminProduct(id, payload);
      if (newImages.length > 0) {
        const formData = new FormData();
        newImages.forEach((file) => formData.append('images', file));
        await api.addProductImage(id, formData);
        setNewImages([]);
      }
      if (onSaved) {
        await onSaved();
        return;
      }
      await loadProduct();
      setToast({ open: true, type: 'success', title: 'Product Updated', description: 'Changes have been saved successfully.' });
      setTimeout(() => navigate('/admin/products'), 1500);
    } catch (err) {
      setError(err.message || 'Failed to update product');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleArchive = async () => {
    if (!window.confirm('Archive this product?')) return;
    try {
      await api.deleteAdminProduct(id);
      setToast({ open: true, type: 'success', title: 'Product Archived', description: 'Product removed from catalogue.' });
      if (onSaved) {
        await onSaved();
      } else {
        setTimeout(() => navigate('/admin/products'), 1500);
      }
    } catch (err) {
      setError(err.message || 'Failed to archive product');
    }
  };

  const handleRemoveImage = async (imageId) => {
    try {
      await api.removeProductImage(imageId);
      await loadProduct();
    } catch (err) {
      setError(err.message || 'Failed to remove product image');
    }
  };

  if (loading) {
    return <PageSkeleton />;
  }

  if (error && !productLoaded) {
    return <ErrorState title="Unable to load product" message={error} onRetry={loadProduct} />;
  }

  return (
    <div className="space-y-6">
      {!isDialog && <div className="flex items-center gap-3">
        <button onClick={() => navigate('/admin/products')} className="p-2 text-muted-foreground hover:text-blue-600">
          <ArrowLeft size={18} strokeWidth={2} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Edit Product</h1>
          <p className="text-sm text-muted-foreground">Update product details for Ocean Care catalogue</p>
        </div>
      </div>}

      {error && (
        <div className="rounded-lg border border-red-100 bg-red-50/30 p-4 text-red-700 text-sm">{error}</div>
      )}

      {toast.open && (
        <Toast isOpen={toast.open} type={toast.type} title={toast.title} description={toast.description} onClose={() => setToast({ open: false, type: 'success', title: '', description: '' })} autoHide />
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="rounded-xl border border-white/60 bg-white shadow-sm p-6">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-6">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="Product Name *"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
            <FormInput
              label="URL Slug *"
              name="slug"
              value={form.slug}
              onChange={handleChange}
              required
            />
            <FormSelect
              label="Category *"
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              required
              placeholder="Select category"
              options={categories.map((category) => ({ value: category.id, label: category.name }))}
            />
            <FormSelect
              label="Status"
              name="status"
              value={form.status}
              onChange={handleChange}
              options={[
                { value: 'draft', label: 'Draft' },
                { value: 'published', label: 'Published' },
                { value: 'archived', label: 'Archived' },
              ]}
            />
            <FormInput
              label="Source Page"
              name="source_page"
              type="number"
              value={form.source_page}
              onChange={handleChange}
              placeholder="Catalogue page number"
            />
            <FormInput
              label="Main Image URL"
              name="main_image"
              value={form.main_image}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
            <FormInput
              label="SEO Title"
              name="seo_title"
              value={form.seo_title}
              onChange={handleChange}
            />
            <FormInput
              label="SEO Description"
              name="seo_description"
              value={form.seo_description}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="rounded-xl border border-white/60 bg-white shadow-sm p-6">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-6">Product Images</h2>
          <div className="space-y-4">
            <FileUpload
              label="Upload Additional Images"
              helperText="Upload product images."
              accept="image/*"
              multiple
              onChange={setNewImages}
              className="w-full"
            />
            {images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {images.map((img, i) => (
                  <div key={img.id || i} className="relative group">
                    <img src={assetUrl(img.image_url)} alt={`Product image ${i + 1}`} className="h-24 w-24 rounded-lg object-cover border border-white/60" />
                    <button type="button" onClick={() => handleRemoveImage(img.id)} className="absolute top-1 right-1 rounded-full bg-red-600 p-1 text-white opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Remove image">
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-white/60 bg-white shadow-sm p-6">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-6">Descriptions & Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormTextarea
              label="Short Description"
              name="short_description"
              value={form.short_description}
              onChange={handleChange}
              rows={3}
            />
            <FormTextarea
              label="Full Description"
              name="full_description"
              value={form.full_description}
              onChange={handleChange}
              rows={4}
            />
            <FormTextarea
              label="Features (one per line)"
              name="features"
              value={Array.isArray(form.features) ? form.features.join('\n') : form.features || ''}
              onChange={(e) => handleArrayChange('features', e.target.value.split('\n').filter(Boolean))}
              rows={4}
            />
            <FormTextarea
              label="Specifications (JSON array)"
              name="specifications"
              value={Array.isArray(form.specifications) ? JSON.stringify(form.specifications, null, 2) : form.specifications || '[]'}
              onChange={(e) => handleArrayChange('specifications', e.target.value)}
              rows={4}
              className="font-mono text-xs"
            />
            <FormTextarea
              label="Usage Instructions (one per line)"
              name="instructions"
              value={Array.isArray(form.instructions) ? form.instructions.join('\n') : form.instructions || ''}
              onChange={(e) => handleArrayChange('instructions', e.target.value.split('\n').filter(Boolean))}
              rows={4}
            />
            <FormTextarea
              label="Precautions (one per line)"
              name="precautions"
              value={Array.isArray(form.precautions) ? form.precautions.join('\n') : form.precautions || ''}
              onChange={(e) => handleArrayChange('precautions', e.target.value.split('\n').filter(Boolean))}
              rows={4}
            />
          </div>
        </div>

        <div className="rounded-xl border border-white/60 bg-white shadow-sm p-6">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-6">Publishing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <FormCheckbox
                label="Featured Product"
                name="featured"
                checked={form.featured === true}
                onChange={handleChange}
              />
            </div>
            <FormInput
              label="Sort Order"
              name="sort_order"
              type="number"
              value={form.sort_order}
              onChange={handleChange}
              placeholder="0"
            />
          </div>
        </div>

        <div className="flex gap-3">
          {isDialog && (
            <button type="button" onClick={onClose} disabled={saveLoading} className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-foreground">
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={handleArchive}
            disabled={saveLoading}
            className="flex-1 py-4 rounded-lg border border-red-100 bg-red-50/30 text-red-700 font-semibold hover:bg-red-100 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
          >
            <Trash2 size={20} strokeWidth={2} />
            Archive Product
          </button>
          <button
            type="submit"
            disabled={saveLoading}
            className="flex-1 py-4 rounded-lg border border-white/60 bg-blue-600 text-white font-semibold shadow-sm hover:bg-blue-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
          >
            {saveLoading ? (
              <>
                <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <ChevronRight size={20} strokeWidth={2} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
