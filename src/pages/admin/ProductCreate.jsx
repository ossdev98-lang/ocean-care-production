import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api';
import { FileUpload, FormInput, FormTextarea, FormSelect, FormSwitch, Toast } from '../../components/admin/ui/Common';
import { Plus, ArrowLeft } from 'lucide-react';

const slugify = (value) => value
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

export default function AdminProductCreate({ isDialog = false, onClose, onSaved }) {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '', slug: '', category_id: '', short_description: '', full_description: '',
    features: [], specifications: [], instructions: [], precautions: [],
    featured: false, sort_order: 0,
  });
  const [images, setImages] = useState([]);
  const [createdProductId, setCreatedProductId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({ open: false, type: 'success', title: '', description: '' });
  const navigate = useNavigate();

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
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'name' ? { slug: slugify(value) } : {}),
    }));
  };

  const handleArrayChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (files) => {
    setImages(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (images.length > 10) {
        throw new Error('You can upload a maximum of 10 product images.');
      }
      const productName = form.name.trim();
      const productDescription = form.short_description.trim();
      const payload = {
        ...form,
        slug: form.slug || slugify(form.name),
        category_id: Number.parseInt(form.category_id, 10),
        features: Array.isArray(form.features) ? form.features : (form.features ? form.features.split('\n').filter(Boolean) : []),
        specifications: Array.isArray(form.specifications) ? form.specifications : (form.specifications ? JSON.parse(form.specifications || '[]') : []),
        instructions: Array.isArray(form.instructions) ? form.instructions : (form.instructions ? form.instructions.split('\n').filter(Boolean) : []),
        precautions: Array.isArray(form.precautions) ? form.precautions : (form.precautions ? form.precautions.split('\n').filter(Boolean) : []),
        seo_title: productName,
        seo_description: productName
          ? `${productName}${productDescription ? ` - ${productDescription}` : ' - Quality healthcare products from Ocean Care.'}`
          : '',
        featured: form.featured === true,
        sort_order: parseInt(form.sort_order, 10) || 0,
        status: 'published',
      };
      let product;
      if (createdProductId) {
        const result = await api.updateAdminProduct(createdProductId, payload);
        product = result.product;
      } else {
        const result = await api.createAdminProduct(payload);
        product = result.product;
        setCreatedProductId(product.id);
      }
      if (images.length > 0) {
        const formData = new FormData();
        images.forEach((file) => formData.append('images', file));
        formData.append('is_main', 'true');
        try {
          await api.addProductImage(product.id, formData);
        } catch (uploadError) {
          setError(`Product was created, but image upload failed: ${uploadError.message}. Retry to upload the images.`);
          setToast({
            open: true,
            type: 'warning',
            title: 'Product created; image upload failed',
            description: 'Retry the form to upload the selected images.',
          });
          return;
        }
      }
      setToast({ open: true, type: 'success', title: 'Product Created', description: 'Your product has been added to the catalogue.' });
      if (onSaved) {
        await onSaved();
      } else {
        setTimeout(() => navigate('/admin/products'), 1500);
      }
    } catch (err) {
      setError(err.message || 'Failed to create product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      {!isDialog && <div className="flex items-center gap-3">
        <button onClick={() => navigate('/admin/products')} className="p-2 text-muted-foreground hover:text-blue-600">
          <ArrowLeft size={18} strokeWidth={2} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Create Product</h1>
          <p className="text-sm text-muted-foreground">Add a new Ocean Care product to the catalogue</p>
        </div>
      </div>}

      {error && (
        <div className="rounded-lg border border-red-100 bg-red-50/30 p-4 text-red-700 text-sm">{error}</div>
      )}

      {toast.open && (
        <Toast isOpen={toast.open} type={toast.type} title={toast.title} description={toast.description} onClose={() => setToast({ open: false, type: 'success', title: '', description: '' })} autoHide />
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="rounded-xl border border-white/60 bg-white p-3 shadow-sm sm:p-4">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-foreground">Basic Information</h2>
          <div className="grid grid-cols-1 gap-x-4 gap-y-1 md:grid-cols-2 lg:grid-cols-3 [&>div]:mb-0">
            <FormInput
              label="Product Name *"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="e.g. Nebulizer Piston Compressor"
            />
            <FormInput
              label="URL Slug *"
              name="slug"
              value={form.slug}
              onChange={handleChange}
              required
              helperText="Auto-generated from product name."
              placeholder="Generated from product name"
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
          </div>
        </div>

        <div className="rounded-xl border border-white/60 bg-white p-3 shadow-sm sm:p-4">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-foreground">Product Images</h2>
          <div className="space-y-4">
            <FileUpload
              label="Upload Product Images"
              helperText="Upload product images. The first image will be used as the main image."
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="w-full"
            />
          </div>
        </div>

        <div className="rounded-xl border border-white/60 bg-white p-3 shadow-sm sm:p-4">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-foreground">Descriptions & Details</h2>
          <div className="grid grid-cols-1 gap-x-4 gap-y-1 md:grid-cols-2 lg:grid-cols-3 [&>div]:mb-0">
            <FormTextarea
              label="Short Description"
              name="short_description"
              value={form.short_description}
              onChange={handleChange}
              rows={2}
              placeholder="Brief product summary"
            />
            <FormTextarea
              label="Full Description"
              name="full_description"
              value={form.full_description}
              onChange={handleChange}
              rows={2}
              placeholder="Detailed product description"
            />
            <FormTextarea
              label="Features (one per line)"
              name="features"
              value={Array.isArray(form.features) ? form.features.join('\n') : form.features || ''}
              onChange={(e) => handleArrayChange('features', e.target.value.split('\n').filter(Boolean))}
              rows={2}
              placeholder="Feature 1\nFeature 2\nFeature 3"
            />
            <FormTextarea
              label="Specifications (JSON array)"
              name="specifications"
              value={Array.isArray(form.specifications) ? JSON.stringify(form.specifications, null, 2) : form.specifications || '[]'}
              onChange={(e) => handleArrayChange('specifications', e.target.value)}
              rows={2}
              className="font-mono text-xs"
              placeholder='[{"label": "Material", "value": "Plastic"}]'
            />
            <FormTextarea
              label="Usage Instructions (one per line)"
              name="instructions"
              value={Array.isArray(form.instructions) ? form.instructions.join('\n') : form.instructions || ''}
              onChange={(e) => handleArrayChange('instructions', e.target.value.split('\n').filter(Boolean))}
              rows={2}
              placeholder="Instruction 1\nInstruction 2\nInstruction 3"
            />
            <FormTextarea
              label="Precautions (one per line)"
              name="precautions"
              value={Array.isArray(form.precautions) ? form.precautions.join('\n') : form.precautions || ''}
              onChange={(e) => handleArrayChange('precautions', e.target.value.split('\n').filter(Boolean))}
              rows={2}
              placeholder="Precaution 1\nPrecaution 2\nPrecaution 3"
            />
          </div>
        </div>

        <div className="rounded-xl border border-white/60 bg-white p-3 shadow-sm sm:p-4">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-foreground">Publishing</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 [&>div]:mb-0">
            <div className="space-y-3">
              <FormSwitch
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

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {isDialog && <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-foreground">Cancel</button>}
          <button type="submit" disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/60 bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60">
          {loading ? (
            <>
              <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Creating...
            </>
          ) : (
            <>
              <Plus size={20} strokeWidth={2} />
              Create Product
            </>
          )}
          </button>
        </div>
      </form>
    </div>
  );
}
