import { useState, useEffect, useCallback } from 'react';
import { api } from '../../utils/api';
import { Modal, PageSkeleton, StatusBadge, Toast } from '../../components/admin/ui/Common';
import { Edit, Plus, Trash2 } from 'lucide-react';

const emptyCategory = { name: '', slug: '', description: '', is_active: true, sort_order: 0 };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyCategory);
  const [toast, setToast] = useState({ open: false, type: 'success', title: '', description: '' });

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getAdminCategories();
      setCategories(data.categories || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyCategory);
    setError(null);
    setFormOpen(true);
  };

  const openEditForm = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name || '',
      slug: category.slug || '',
      description: category.description || '',
      is_active: category.is_active === true,
      sort_order: category.sort_order ?? 0,
    });
    setError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm(emptyCategory);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const generatedSlug = form.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const payload = {
      ...form,
      slug: form.slug.trim() || generatedSlug,
      sort_order: Number.parseInt(form.sort_order, 10) || 0,
    };

    try {
      if (editingId) {
        await api.updateAdminCategory(editingId, payload);
      } else {
        await api.createAdminCategory(payload);
      }
      setToast({
        open: true,
        type: 'success',
        title: editingId ? 'Category Updated' : 'Category Created',
        description: editingId ? 'Category changes saved.' : 'Category added successfully.',
      });
      closeForm();
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Delete "${category.name}"?`)) return;
    try {
      await api.deleteAdminCategory(category.id);
      setToast({ open: true, type: 'success', title: 'Category Deleted', description: 'Category removed.' });
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Failed to delete category');
    }
  };

  const handleToggleStatus = async (category) => {
    try {
      await api.updateAdminCategory(category.id, { is_active: !category.is_active });
      setToast({
        open: true,
        type: 'success',
        title: 'Category Updated',
        description: `${category.name} is now ${category.is_active ? 'inactive' : 'active'}.`,
      });
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Failed to update category status');
    }
  };

  if (loading) return <PageSkeleton />;
  return (
    <div className="space-y-6">
      <header className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Categories</h1>
          <p className="text-sm text-muted-foreground">Manage product categories</p>
        </div>
        <button type="button" onClick={openCreateForm} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          <Plus size={18} />Add Category
        </button>
      </header>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-4 rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button type="button" onClick={loadCategories} className="font-semibold underline">Retry</button>
        </div>
      )}
      {toast.open && (
        <Toast
          isOpen={toast.open}
          type={toast.type}
          title={toast.title}
          description={toast.description}
          onClose={() => setToast({ open: false, type: 'success', title: '', description: '' })}
        />
      )}

      <section className="overflow-hidden rounded-xl border border-white/60 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">Category List</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-slate-100">
              <tr>
                {['Category', 'Slug', 'Products', 'Status', 'Actions'].map((heading) => (
                  <th key={heading} className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-sm text-muted-foreground">No categories found</td></tr>
              ) : categories.map((category) => (
                <tr key={category.id}>
                  <td className="px-4 py-3 text-sm font-medium text-foreground">{category.name}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{category.slug}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{category.product_count ?? 0}</td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => handleToggleStatus(category)} aria-label={`Set ${category.name} ${category.is_active ? 'inactive' : 'active'}`}>
                      <StatusBadge status={category.is_active} />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => openEditForm(category)} className="rounded p-2 text-blue-600 hover:bg-blue-50" aria-label={`Edit ${category.name}`}><Edit size={16} /></button>
                      <button type="button" onClick={() => handleDelete(category)} className="rounded p-2 text-red-600 hover:bg-red-50" aria-label={`Delete ${category.name}`}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal isOpen={formOpen} title={editingId ? 'Edit Category' : 'Add Category'} onClose={closeForm}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div role="alert" className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          <label className="grid gap-1.5 text-sm font-medium text-foreground">
            Category Name *
            <input name="name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-foreground">
            Slug
            <input name="slug" value={form.slug} onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))} placeholder="Generated from name if empty" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-foreground">
            Description
            <textarea name="description" rows={3} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-foreground">
            Sort Order
            <input name="sort_order" type="number" min="0" value={form.sort_order} onChange={(event) => setForm((current) => ({ ...current, sort_order: event.target.value }))} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" />
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" checked={form.is_active} onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))} />
            Active on website
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={closeForm} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-foreground">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
