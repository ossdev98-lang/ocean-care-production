import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import { PageSkeleton, ErrorState, StatusBadge, DataTable, Toast } from '../../components/admin/ui/Common';
import { Search, RefreshCw } from 'lucide-react';

// Temporarily disabled; set true to restore the status filter.
const SHOW_ENQUIRY_STATUS_FILTER = false;
// Temporarily disabled; set true to restore the Status column.
const SHOW_ENQUIRY_STATUS_COLUMN = false;

const statusColors = {
  NEW: 'bg-amber-100 text-amber-700 border-amber-100',
  IN_PROGRESS: 'bg-blue-100 text-blue-700 border-blue-100',
  REPLIED: 'bg-green-100 text-green-700 border-green-100',
  CLOSED: 'bg-gray-100 text-gray-700 border-gray-100',
};

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState({ search: '', status: 'all', date_from: '', date_to: '' });
  const [toast, setToast] = useState({ open: false, type: 'success', title: '', description: '' });

  const loadEnquiries = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: String(pagination.page),
        limit: String(pagination.limit),
        ...(filters.search ? { search: filters.search } : {}),
        ...(filters.status !== 'all' ? { status: filters.status } : {}),
        ...(filters.date_from ? { date_from: filters.date_from } : {}),
        ...(filters.date_to ? { date_to: filters.date_to } : {}),
      };

      const data = await api.getAdminEnquiries(params);
      setEnquiries(data.enquiries || []);
      setPagination((prev) => ({ ...prev, total: data.pagination?.total || 0, totalPages: data.pagination?.totalPages || 0 }));
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load enquiries');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const handleSearch = (val) => {
    setFilters({ ...filters, search: val });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleStatusChange = (val) => {
    setFilters({ ...filters, status: val });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleDateChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageSizeChange = (value) => {
    setPagination((prev) => ({ ...prev, limit: Number(value), page: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  if (loading) {
    return <PageSkeleton />;
  }

  if (error) {
    return <ErrorState title="Unable to load enquiries" message={error} onRetry={loadEnquiries} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Customer Enquiries</h1>
          <p className="text-sm text-muted-foreground">Manage and reply to customer enquiries</p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-100 bg-red-50/30 p-4 text-red-700 text-sm">{error}</div>
      )}

      {toast.open && (
        <Toast isOpen={toast.open} type={toast.type} title={toast.title} description={toast.description} onClose={() => setToast({ open: false, type: 'success', title: '', description: '' })} autoHide />
      )}

      <div className="rounded-xl border border-white/60 bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-white/30">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
            <div className={`grid gap-1 text-xs text-muted-foreground ${SHOW_ENQUIRY_STATUS_FILTER ? 'xl:col-span-3' : 'xl:col-span-4'}`}>
              <label htmlFor="enquiry-search">Search customer</label>
              <div className="relative">
                <Search size={16} strokeWidth={2} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="enquiry-search"
                  type="text"
                  placeholder="Name, email, or company..."
                  value={filters.search}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-white/60 bg-white text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
                />
              </div>
            </div>
            {SHOW_ENQUIRY_STATUS_FILTER && (
              <label className="grid gap-1 text-xs text-muted-foreground xl:col-span-2">
                Status
                <select
                  value={filters.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="w-full pl-4 pr-4 py-2.5 rounded-lg border border-white/60 bg-white text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
                >
                  <option value="all">All Status</option>
                  <option value="NEW">New</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="REPLIED">Replied</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </label>
            )}
            <label className="grid gap-1 text-xs text-muted-foreground xl:col-span-2">
              From
              <input type="date" value={filters.date_from} onChange={(e) => handleDateChange('date_from', e.target.value)} className="w-full rounded-lg border border-white/60 bg-white px-3 py-2 text-sm text-foreground" />
            </label>
            <label className="grid gap-1 text-xs text-muted-foreground xl:col-span-2">
              To
              <input type="date" value={filters.date_to} onChange={(e) => handleDateChange('date_to', e.target.value)} className="w-full rounded-lg border border-white/60 bg-white px-3 py-2 text-sm text-foreground" />
            </label>
            <label className="grid gap-1 text-xs text-muted-foreground xl:col-span-2">
              Per page
              <select value={pagination.limit} onChange={(e) => handlePageSizeChange(e.target.value)} className="w-full rounded-lg border border-white/60 bg-white px-3 py-2 text-sm text-foreground">
                {[10, 20, 50].map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
            </label>
            <button
              type="button"
              onClick={loadEnquiries}
              aria-label="Refresh enquiries"
              className={`flex min-h-[42px] w-full items-center justify-center self-end rounded-lg border border-white/60 bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors ${SHOW_ENQUIRY_STATUS_FILTER ? 'xl:col-span-1' : 'xl:col-span-2'}`}
            >
              <RefreshCw size={16} strokeWidth={2} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <DataTable
            columns={[
              { key: 'customer_name', label: 'Customer', render: (r) => (
                <div>
                  <div className="text-sm font-medium text-foreground">
                    <Link to={`/admin/enquiries/${r.id}`}>{r.customer_name || '—'}</Link>
                  </div>
                  {r.company_name && <div className="text-xs text-muted-foreground">{r.company_name}</div>}
                </div>
              )},
              { key: 'email', label: 'Email', render: (r) => <a href={`mailto:${r.email}`} className="text-sm text-blue-600 hover:underline">{r.email || '—'}</a> },
              { key: 'phone', label: 'Phone', render: (r) => r.phone || '—' },
              { key: 'interested_product', label: 'Product', render: (r) => r.interested_product || 'General Enquiry' },
              ...(SHOW_ENQUIRY_STATUS_COLUMN ? [
                { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} className={statusColors[r.status]} /> },
              ] : []),
              { key: 'created_at', label: 'Received', render: (r) => new Date(r.created_at).toLocaleDateString('en-IN') },
            ]}
            data={enquiries}
          />
        </div>

        {pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-white/30">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">Page {pagination.page} of {pagination.totalPages}</span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => handlePageChange(pagination.page - 1)} disabled={pagination.page <= 1} className="rounded-md border border-white/60 bg-white px-3 py-1.5 text-foreground font-medium disabled:opacity-50 transition-colors">Prev</button>
                <button type="button" onClick={() => handlePageChange(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages} className="rounded-md border border-white/60 bg-white px-3 py-1.5 text-foreground font-medium disabled:opacity-50 transition-colors">Next</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
