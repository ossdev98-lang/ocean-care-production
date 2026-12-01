import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, assetUrl } from '../../utils/api';
import { Modal, PageSkeleton, ErrorState, StatusBadge, ConfirmDialog, DataTable } from '../../components/admin/ui/Common';
import { Search, Plus, Trash2, Edit, Eye } from 'lucide-react';
import AdminProductCreate from './ProductCreate';
import AdminProductEdit from './ProductEdit';
import ProductViewModal from './ProductViewModal';

const CATEGORY_MAP = {
  'respiratory-medical-equipment': 'Respiratory & Medical Equipment',
  'surgical-infusion-products': 'Surgical & Infusion Products',
  'gloves-protective-products': 'Gloves & Protective Products',
  'bandages-dressings': 'Bandages & Dressings',
  'personal-healthcare-products': 'Personal & Healthcare Products',
  'orthopaedic-care': 'Orthopaedic Care',
};

const renderFeatured = (r) => r.featured ? <span className="text-xs font-medium text-green-600">Yes</span> : <span className="text-xs text-muted-foreground">No</span>;

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState({ search: '', category: '', status: 'all' });
  const [confirmDel, setConfirmDel] = useState({ open: false, id: null, name: '' });
  const [productModal, setProductModal] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [viewProductId, setViewProductId] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('page', String(pagination.page));
      params.set('limit', String(pagination.limit));
      if (filters.search) params.set('search', filters.search);
      if (filters.category) params.set('category', filters.category);
      if (filters.status !== 'all') params.set('status', filters.status);

      const data = await api.getAdminProducts(params);
      setProducts(data.products || []);
      setPagination((prev) => ({ ...prev, total: data.pagination?.total || 0, totalPages: data.pagination?.totalPages || 0 }));
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  const loadCategories = useCallback(async () => {
    try {
      const data = await api.getAdminCategories();
      setCategories(data.categories || []);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  }, []);

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, [loadProducts, loadCategories]);

  useEffect(() => {
    if (location.state?.openProductCreate) {
      setProductModal('create');
    } else if (location.state?.editProductId) {
      setSelectedProductId(location.state.editProductId);
      setProductModal('edit');
    } else {
      return;
    }

    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  const handleSearch = (val) => {
    setFilters({ ...filters, search: val });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleCategoryChange = (val) => {
    setFilters({ ...filters, category: val });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleStatusChange = (val) => {
    setFilters({ ...filters, status: val });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  const closeProductModal = () => {
    setProductModal(null);
    setSelectedProductId(null);
  };

  const openEditProduct = (productId) => {
    setSelectedProductId(productId);
    setProductModal('edit');
  };

  const handleProductSaved = async () => {
    closeProductModal();
    await loadProducts();
  };

  const handleArchive = (id, name) => {
    setConfirmDel({ open: true, id, name });
  };

  const handleConfirmArchive = async () => {
    try {
      await api.deleteAdminProduct(confirmDel.id);
      setConfirmDel({ open: false, id: null, name: '' });
      loadProducts();
    } catch (err) {
      setError(err.message || 'Failed to archive product');
    }
  };

  if (loading) {
    return <PageSkeleton />;
  }

  if (error) {
    return <ErrorState title="Unable to load products" message={error} onRetry={loadProducts} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground">Manage your Ocean Care product catalogue</p>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setProductModal('create')} className="flex items-center gap-2 rounded-lg border border-white/60 bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700">
            <Plus size={18} strokeWidth={2} />
            Add Product
          </button>
        </div>
      </div>

      {confirmDel.open && (
        <ConfirmDialog
          isOpen={confirmDel.open}
          title="Archive Product"
          description={`Are you sure you want to archive "${confirmDel.name}"? This will remove it from the public catalogue.`}
          onConfirm={handleConfirmArchive}
          onCancel={() => setConfirmDel({ open: false, id: null, name: '' })}
          confirmLabel="Archive Product"
          cancelLabel="Cancel"
          danger
        />
      )}

      <div className="rounded-xl border border-white/60 bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-white/30">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search size={16} strokeWidth={2} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products..."
                value={filters.search}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-white/60 bg-white text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
              />
            </div>
            <select
              value={filters.category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full pl-4 pr-4 py-2.5 rounded-lg border border-white/60 bg-white text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug || c.id}>{c.name}</option>
              ))}
            </select>
            <select
              value={filters.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="w-full pl-4 pr-4 py-2.5 rounded-lg border border-white/60 bg-white text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <DataTable
            columns={[
              { key: 'name', label: 'Product', render: (r) => (
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center overflow-hidden">
                    <img src={assetUrl(r.main_image || '/assets/products/placeholder.webp')} alt={r.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">{r.name}</div>
                    <div className="text-xs text-muted-foreground">#{r.id}</div>
                  </div>
                </div>
              )},
              { key: 'category_name', label: 'Category', render: (r) => CATEGORY_MAP[r.category] || r.category_name || '—' },
              { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
              { key: 'featured', label: 'Featured', render: renderFeatured },
              { key: 'updated_at', label: 'Updated', render: (r) => new Date(r.updated_at).toLocaleDateString('en-IN') },
            ]}
            data={products}
            rowActions={[
              { key: 'edit', label: 'Edit', icon: Edit, onClick: (r) => openEditProduct(r.id) },
              { key: 'view', label: 'View', icon: Eye, onClick: (r) => setViewProductId(r.id) },
              { key: 'delete', label: 'Archive', icon: Trash2, onClick: (r) => handleArchive(r.id, r.name) },
            ]}
          />
        </div>

        {pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-white/30">
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onChange={handlePageChange}
            />
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(productModal)}
        title={productModal === 'edit' ? 'Edit Product' : 'Add Product'}
        onClose={closeProductModal}
        className="max-w-5xl admin-modal-scrollbar-hidden"
      >
        {productModal === 'edit' ? (
          <AdminProductEdit
            key={selectedProductId}
            id={selectedProductId}
            isDialog
            onClose={closeProductModal}
            onSaved={handleProductSaved}
          />
        ) : (
          <AdminProductCreate isDialog onClose={closeProductModal} onSaved={handleProductSaved} />
        )}
      </Modal>

      <ProductViewModal
        productId={viewProductId}
        isOpen={Boolean(viewProductId)}
        onClose={() => setViewProductId(null)}
      />
    </div>
  );
}

function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <span className="text-muted-foreground">Page {page} of {totalPages}</span>
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1} className="rounded-md border border-white/60 bg-white px-3 py-1.5 text-foreground font-medium disabled:opacity-50 transition-colors">
          Prev
        </button>
        <button type="button" onClick={() => onChange(page + 1)} disabled={page >= totalPages} className="rounded-md border border-white/60 bg-white px-3 py-1.5 text-foreground font-medium disabled:opacity-50 transition-colors">
          Next
        </button>
      </div>
    </div>
  );
}
