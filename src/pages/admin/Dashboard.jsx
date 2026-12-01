import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../utils/api';
import { PageSkeleton, ErrorState, EmptyState, StatCard, StatusBadge } from '../../components/admin/ui/Common';
import { DataTable } from '../../components/admin/ui/DataTable';
import { Plus, RefreshCw, ChevronRight, Award, Package, Mail, Tags } from 'lucide-react';

// Temporarily disabled; set true to restore the status panel.
const SHOW_DASHBOARD_ENQUIRY_STATUS = false;
// Temporarily disabled; set true to restore the Recent Enquiries Status column.
const SHOW_ENQUIRY_STATUS_COLUMN = false;

const ICON_MAP = {
  Box: <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4h16v16H4z" /></svg>,
  CheckCircle: <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  FileText: <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
  Tag: <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 7h5a2 2 0 012 2v5a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2zM7 12a2 2 0 104 0 2 2 0 00-4 0zM7 7a2 2 0 10-4 0 2 2 0 004 0z" /></svg>,
  Users: <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
  Mail: <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
  Clock: <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
};

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [dailyEnquiries, setDailyEnquiries] = useState([]);
  const [statusChart, setStatusChart] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getDashboardStats();
      setStats(data.stats || {});
      setRecentEnquiries(data.recentEnquiries || []);
      setDailyEnquiries(data.dailyEnquiries || data.monthlyEnquiries || []);
      setStatusChart(data.statusChart || []);
      setFeaturedProducts(data.featuredProducts || []);
      setRecentProducts(data.recentProducts || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleRefresh = () => {
    loadStats();
  };

  if (loading) {
    return <PageSkeleton />;
  }

  if (error) {
    return <ErrorState title="Unable to load dashboard" message={error} onRetry={loadStats} />;
  }

  const statCards = [
    { title: 'Total Products', value: stats.totalProducts ?? 0, icon: ICON_MAP.Box, color: 'blue', subtitle: 'Catalogue items' },
    { title: 'Published', value: stats.publishedProducts ?? 0, icon: ICON_MAP.CheckCircle, color: 'green', subtitle: 'Live on website' },
    { title: 'Total Enquiries', value: stats.totalEnquiries ?? 0, icon: ICON_MAP.Users, color: 'blue', subtitle: 'Customer messages' },
    { title: 'Total Categories', value: stats.totalCategories ?? 0, icon: <Tags size={24} strokeWidth={2} />, color: 'cyan', subtitle: 'Product categories' },
  ];

  const quickActions = [
    { label: 'Add New Product', href: '/admin/products/create', icon: Plus },
    { label: 'View All Enquiries', href: '/admin/enquiries', icon: Mail },
    { label: 'Manage Categories', href: '/admin/categories', icon: ICON_MAP.Tag },
    { label: 'Certifications', href: '/admin/certificates', icon: Award },
  ];

  const dailyData = Array.from({ length: 30 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (29 - index));
    const dateKey = date.toLocaleDateString('en-CA');
    const match = dailyEnquiries.find((item) => String(item.date).slice(0, 10) === dateKey);
    return {
      label: date.getDate(),
      count: Number(match?.count || 0),
    };
  });
  const maxDailyCount = Math.max(1, ...dailyData.map((item) => item.count));
  const statusTotal = statusChart.reduce((total, item) => total + Number(item.count || 0), 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview of your Ocean Care CMS</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/60 bg-white text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <RefreshCw size={16} strokeWidth={2} />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {statCards.map((card, i) => (
          <StatCard key={i} {...card} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <div className="rounded-xl border border-white/60 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-white/30">
              <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Recent Enquiries</h2>
            </div>
            {recentEnquiries.length === 0 ? (
              <EmptyState
                title="No enquiries yet"
                description="Customer enquiries will appear here once submitted through the website."
                icon={ICON_MAP.Mail}
              />
            ) : (
              <DataTable
                columns={[
                  { key: 'customer_name', label: 'Customer', render: (r) => r.customer_name || '—' },
                  { key: 'email', label: 'Email', render: (r) => r.email || '—' },
                  { key: 'interested_product', label: 'Product', render: (r) => r.interested_product || 'General' },
                  ...(SHOW_ENQUIRY_STATUS_COLUMN ? [
                    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
                  ] : []),
                  { key: 'created_at', label: 'Date', render: (r) => formatDate(r.created_at) },
                ]}
                data={recentEnquiries.slice(0, 10)}
                rowActions={[
                  { key: 'view', label: 'View', icon: ChevronRight, onClick: (r) => navigate(`/admin/enquiries/${r.id}`) },
                ]}
              />
            )}
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="rounded-xl border border-white/60 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-white/30">
              <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Quick Actions</h2>
            </div>
            <div className="p-4 space-y-3">
              {quickActions.map((action, i) => (
                <Link key={i} to={action.href} className="flex items-center justify-between px-4 py-3 rounded-lg border border-white/60 bg-white hover:bg-blue-50 hover:border-blue-200 transition-colors">
                  <div className="flex items-center gap-2">
                    {React.isValidElement(action.icon) ? action.icon : React.createElement(action.icon, { size: 18, strokeWidth: 2 })}
                    <span className="text-sm font-medium text-foreground">{action.label}</span>
                  </div>
                  <ChevronRight size={14} strokeWidth={2} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <section className="rounded-xl border border-white/60 bg-white shadow-sm p-6">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Enquiry Activity</h2>
          <p className="mt-1 text-xs text-muted-foreground">Daily enquiries over the last 30 days</p>
          <div className="mt-6 overflow-x-auto">
            <div className="flex min-w-[640px] items-end justify-between gap-1" role="img" aria-label="Daily enquiry activity over the last 30 days">
              {dailyData.map((item, index) => (
                <div key={index} className="flex h-36 min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${item.label}: ${item.count} enquiries`}>
                  <div className="w-full rounded-t bg-blue-500" style={{ height: `${Math.max(3, (item.count / maxDailyCount) * 100)}px` }} />
                  {index % 5 === 0 && <span className="text-[9px] text-muted-foreground">{item.label}</span>}
                </div>
              ))}
            </div>
          </div>
        </section>
        {SHOW_DASHBOARD_ENQUIRY_STATUS && (
          <section className="rounded-xl border border-white/60 bg-white shadow-sm p-6">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Enquiry Status</h2>
            <div className="mt-5 space-y-4">
              {['NEW', 'IN_PROGRESS', 'REPLIED', 'CLOSED'].map((status) => {
                const count = Number(statusChart.find((item) => item.status === status)?.count || 0);
                return (
                  <div key={status}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-muted-foreground">{status.replace('_', ' ')}</span>
                      <span className="font-medium text-foreground">{count} · {statusTotal ? Math.round((count / statusTotal) * 100) : 0}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-blue-500" style={{ width: `${statusTotal ? (count / statusTotal) * 100 : 0}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="rounded-xl border border-white/60 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/30">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Featured Products</h2>
            <Link to="/admin/products" className="text-xs font-medium text-blue-600">View products</Link>
          </div>
          {featuredProducts.length ? featuredProducts.map((product) => (
            <Link key={product.id} to={`/admin/products/edit/${product.id}`} className="flex items-center gap-3 border-b border-slate-100 px-6 py-3 last:border-0">
              <Package size={18} className="text-blue-600" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{product.name}</span>
              <span className="text-xs text-muted-foreground">{product.category_name || 'Uncategorized'}</span>
            </Link>
          )) : <EmptyState title="No featured products" description="Published products marked as featured will appear here." icon={<Package size={28} />} />}
        </section>
        <section className="rounded-xl border border-white/60 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/30">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Recently Added Products</h2>
            <Link to="/admin/products" className="text-xs font-medium text-blue-600">View products</Link>
          </div>
          {recentProducts.length ? recentProducts.map((product) => (
            <Link key={product.id} to={`/admin/products/edit/${product.id}`} className="flex items-center gap-3 border-b border-slate-100 px-6 py-3 last:border-0">
              <Package size={18} className="text-blue-600" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{product.name}</span>
              <StatusBadge status={product.status} />
            </Link>
          )) : <EmptyState title="No products yet" description="New products will appear here when added." icon={<Mail size={28} />} />}
        </section>
      </div>
    </div>
  );
}
