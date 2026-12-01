import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  ChevronRight,
  FileText,
  LogOut,
  Mail,
  Menu,
  Package,
  Settings,
  Tags,
  UserRound,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../utils/api';

// Temporarily disabled; set true to restore Settings and Website Content.
const ADMIN_SETTINGS_PAGES_ENABLED = false;

const adminNavItems = [
  { name: 'Overview', href: '/admin/dashboard', icon: BarChart3 },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Categories', href: '/admin/categories', icon: Tags },
  { name: 'Enquiries', href: '/admin/enquiries', icon: Mail },
  { name: 'Certifications', href: '/admin/certificates', icon: Award },
  ...(ADMIN_SETTINGS_PAGES_ENABLED ? [
    { name: 'Website Content', href: '/admin/content', icon: FileText },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ] : []),
];

function getPageName(pathname) {
  if (pathname.startsWith('/admin/products/edit')) return 'Edit Product';
  if (pathname.startsWith('/admin/products/create')) return 'Add Product';
  if (pathname.startsWith('/admin/enquiries/')) return 'Enquiry Details';
  return adminNavItems.find((item) => item.href === pathname)?.name
    || (pathname === '/admin/profile' ? 'Profile' : 'Admin');
}

export default function AdminLayout() {
  const { user, logout, loading, isAuthenticated } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchResults, setSearchResults] = useState({ products: [], categories: [], enquiries: [] });
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [newEnquiryCount, setNewEnquiryCount] = useState(null);
  const [notificationError, setNotificationError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const pageName = getPageName(location.pathname);

  useEffect(() => {
    if (!isAuthenticated && !loading) {
      navigate('/admin/login');
    }
  }, [isAuthenticated, loading, navigate]);

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (loading || !isAuthenticated) return undefined;
    const term = globalSearch.trim();
    if (term.length < 2) {
      setSearchResults({ products: [], categories: [], enquiries: [] });
      setSearchError('');
      setSearchLoading(false);
      return undefined;
    }

    let cancelled = false;
    const timeoutId = window.setTimeout(async () => {
      setSearchLoading(true);
      setSearchError('');
      try {
        const [products, categories, enquiries] = await Promise.all([
          api.getAdminProducts({ search: term, page: '1', limit: '5' }),
          api.getAdminCategories(),
          api.getAdminEnquiries({ search: term, page: '1', limit: '5' }),
        ]);
        if (cancelled) return;
        const lowerTerm = term.toLowerCase();
        setSearchResults({
          products: products.products || [],
          categories: (categories.categories || [])
            .filter((category) => category.name.toLowerCase().includes(lowerTerm))
            .slice(0, 5),
          enquiries: enquiries.enquiries || [],
        });
      } catch (error) {
        if (!cancelled) setSearchError(error.message || 'Search is temporarily unavailable.');
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [globalSearch, isAuthenticated, loading]);

  useEffect(() => {
    if (loading || !isAuthenticated) return undefined;
    let cancelled = false;
    const loadNotifications = async () => {
      try {
        const data = await api.getAdminEnquiries({ status: 'NEW', page: '1', limit: '1' });
        if (!cancelled) {
          setNewEnquiryCount(data.pagination?.total ?? 0);
          setNotificationError('');
        }
      } catch (error) {
        if (!cancelled) setNotificationError(error.message || 'Unable to load new enquiries.');
      }
    };
    loadNotifications();
    return () => {
      cancelled = true;
    };
  }, [location.pathname, isAuthenticated, loading]);

  if (loading) {
    return (
      <div className="admin-loading">
        <span className="admin-loading-spinner" />
        <span>Loading your workspace</span>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${mobileSidebarOpen ? ' is-open' : ''}`}>
        <Link to="/admin/dashboard" className="admin-brand" aria-label="Ocean Care admin overview">
          <img src="/assets/logo/logo.png" alt="Ocean Care" />
          <span>A &amp; H MEDICARE</span>
        </Link>

        <nav className="admin-nav" aria-label="Admin navigation">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.href
              || (item.href === '/admin/products' && location.pathname.startsWith('/admin/products/'))
              || (item.href === '/admin/enquiries' && location.pathname.startsWith('/admin/enquiries/'))
              || (item.href === '/admin/content' && location.pathname === '/admin/content');
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`admin-nav-link${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                <span>{item.name}</span>
                {active && <ChevronRight className="admin-nav-chevron" size={15} aria-hidden="true" />}
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-user">
          <Link to="/admin/profile" className="admin-user-link">
            <span className="admin-avatar">{(user?.full_name || user?.name || 'A').charAt(0).toUpperCase()}</span>
            <span className="admin-user-copy">
              <strong>{user?.full_name || user?.name || 'Administrator'}</strong>
              <small>A &amp; H MEDICARE</small>
            </span>
          </Link>
          <button type="button" className="admin-logout" onClick={handleLogout} aria-label="Sign out">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {mobileSidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <div className="admin-workspace">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-menu-toggle"
            onClick={() => setMobileSidebarOpen((open) => !open)}
            aria-label={mobileSidebarOpen ? 'Close navigation' : 'Open navigation'}
          >
            {mobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="admin-breadcrumb">
            <Link to="/admin/dashboard" aria-label="Admin home"><BarChart3 size={17} /></Link>
            <span>Admin</span>
            <ChevronRight size={14} />
            <strong>{pageName}</strong>
          </div>
          <div className="admin-topbar-tools">
            <div className="admin-global-search">
              <input
                type="search"
                value={globalSearch}
                onChange={(event) => setGlobalSearch(event.target.value)}
                placeholder="Search products, categories, enquiries"
                aria-label="Search products, categories, and enquiries"
              />
              {globalSearch.trim().length >= 2 && (
                <div className="admin-search-results">
                  {searchLoading && <p>Searching...</p>}
                  {searchError && <p role="alert">{searchError}</p>}
                  {!searchLoading && !searchError && (
                    <>
                      {searchResults.products.map((product) => (
                        <Link key={`product-${product.id}`} to={`/admin/products/edit/${product.id}`} onClick={() => setGlobalSearch('')}>
                          <Package size={15} />{product.name}<small>Product</small>
                        </Link>
                      ))}
                      {searchResults.categories.map((category) => (
                        <Link key={`category-${category.id}`} to="/admin/categories" onClick={() => setGlobalSearch('')}>
                          <Tags size={15} />{category.name}<small>Category</small>
                        </Link>
                      ))}
                      {searchResults.enquiries.map((enquiry) => (
                        <Link key={`enquiry-${enquiry.id}`} to={`/admin/enquiries/${enquiry.id}`} onClick={() => setGlobalSearch('')}>
                          <Mail size={15} />{enquiry.customer_name}<small>Enquiry</small>
                        </Link>
                      ))}
                      {!searchResults.products.length && !searchResults.categories.length && !searchResults.enquiries.length && (
                        <p>No matching records found.</p>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
            <span className="admin-workspace-label">
              <span />
              Ocean Care CMS
            </span>
            <Link
              to="/admin/enquiries?status=NEW"
              className="admin-notification-link"
              aria-label={notificationError ? `Notifications unavailable: ${notificationError}` : `New enquiries: ${newEnquiryCount ?? 'loading'}`}
              title={notificationError || 'View new enquiries'}
            >
              <Mail size={17} />
              {newEnquiryCount > 0 && <span>{newEnquiryCount > 99 ? '99+' : newEnquiryCount}</span>}
            </Link>
            {notificationError && <span className="admin-notification-error" role="alert" title={notificationError}>Alerts unavailable</span>}
            <Link to="/admin/profile" className="admin-topbar-profile" aria-label="Open profile">
              <UserRound size={18} />
            </Link>
          </div>
        </header>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
