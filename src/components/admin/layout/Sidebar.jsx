import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const adminNavItems = [
  { name: 'Overview', href: '/admin/dashboard', icon: 'BarChart3' },
  { name: 'Products', href: '/admin/products', icon: 'Package' },
  { name: 'Categories', href: '/admin/categories', icon: 'Tags' },
  { name: 'Enquiries', href: '/admin/enquiries', icon: 'Mail' },
  { name: 'Certifications', href: '/admin/certificates', icon: 'Award' },
  { name: 'Website Content', href: '/admin/content', icon: 'FileText' },
  { name: 'Settings', href: '/admin/settings', icon: 'Settings' },
];

function getPageName(pathname) {
  if (pathname.startsWith('/admin/products/edit')) return 'Edit Product';
  if (pathname.startsWith('/admin/products/create')) return 'Add Product';
  if (pathname.startsWith('/admin/enquiries/')) return 'Enquiry Details';
  return adminNavItems.find((item) => item.href === pathname)?.name
    || (pathname === '/admin/profile' ? 'Profile' : 'Admin');
}

export function Sidebar({ user, mobileSidebarOpen, setMobileSidebarOpen, handleLogout }) {
  const location = useLocation();

  const iconMap = {
    BarChart3: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
    Package: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
    Tags: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l-4-4m4 4l4-4m0 0l4 4m-4-4V4m0 0l4 4m4-4m4 4m0-4v12a2 2 0 01-2 2H7a2 2 0 01-2-2V9m0 0m4 4m0 0m4-4m4 4m0-4m0-4V8m0 0m0-4m0 4h-4" /></svg>,
    Mail: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
    Award: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4a2 2 0 112-2 2 2 0 01-2 2zM4 8a2 2 0 112-2 2 2 0 01-2 2zM4 12a2 2 0 112-2 2 2 0 01-2 2zM4 16a2 2 0 112-2 2 2 2 0 01-2 2zM4 20a2 2 0 112-2 2 2 2 0 01-2 2zM12 4a2 2 0 112-2 2 2 2 0 01-2 2zM12 8a2 2 0 112-2 2 2 2 0 01-2 2zM12 12a2 2 0 112-2 2 2 2 0 01-2 2zM12 16a2 2 0 112-2 2 2 2 0 01-2 2zM12 20a2 2 0 112-2 2 2 2 0 01-2 2zM16 4a2 2 0 112-2 2 2 2 0 01-2 2zM16 8a2 2 0 112-2 2 2 2 0 01-2 2zM16 12a2 2 0 112-2 2 2 2 0 01-2 2zM16 16a2 2 0 112-2 2 2 2 0 01-2 2zM16 20a2 2 0 112-2 2 2 2 0 01-2 2z" /></svg>,
    FileText: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
    Settings: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573zM12 17.085v-7.917m0 0L9.691 6.55m7.105 10.287L14.309 17.085m3.216-1.692 1.328 1.328a1 1 0 001.414-1.414l-1.328-1.328a2 2 0 10-2.828-2.828l-1.328 1.328M9.691 17.085l-1.328 1.328a1 1 0 001.414 1.414l1.328-1.328a2 2 0 10-2.828 2.828l1.328-1.328M13.771 4.317l1.328 1.328a2 2 0 102.828-2.828l-1.328-1.328a1 1 0 00-1.414 1.414l1.328 1.328M4.629 16.071l1.328-1.328a1 1 0 00-1.414-1.414l-1.328 1.328a2 2 0 10-2.828 2.828l1.328 1.328" /></svg>,
  };

  return (
    <aside className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0`}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <Link to="/admin/dashboard" className="flex items-center gap-3" aria-label="Ocean Care admin overview">
            <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
              OC
            </div>
            <span className="font-bold text-xl tracking-tight text-foreground">Ocean Care</span>
          </Link>
          <button
            type="button"
            className="lg:hidden p-1.5 text-white/70 hover:text-white"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Admin navigation">
          {adminNavItems.map((item) => {
            const active = location.pathname === item.href
              || (item.href === '/admin/products' && location.pathname.startsWith('/admin/products/'))
              || (item.href === '/admin/enquiries' && location.pathname.startsWith('/admin/enquiries/'))
              || (item.href === '/admin/content' && location.pathname === '/admin/content');
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-lg transition-colors ${
                  active
                    ? 'bg-blue-600/10 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                {iconMap[item.icon]}
                <span>{item.name}</span>
                {active && <ChevronRight className="ml-auto text-blue-600" size={16} strokeWidth={2} aria-hidden="true" />}
              </Link>
            );
          })}
        </nav>

        <div className="px-5 py-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
              {(user?.full_name || user?.name || 'A').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{user?.full_name || user?.name || 'Administrator'}</p>
              <p className="text-xs text-muted-foreground">A &amp; H MEDICARE</p>
            </div>
          </div>
          <button
            type="button"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-red-600 transition-colors"
            onClick={handleLogout}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 21l-6-6m6 6a2 2 0 002-2V7c0-1.105-.895-2-2-2H3c-1.105 0-2 .895-2 2v10c0 1.105.895 2 2 2m6-6h10a2 2 0 002-2V7c0-1.105-.895-2-2-2h-6c-1.105 0-2 .895-2 2v10c0 1.105.895 2 2 2" /></svg>
            Sign out
          </button>
        </div>
      </div>
    </aside>
  );
}

export function Topbar({ pageName, mobileSidebarOpen, setMobileSidebarOpen }) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-16 border-b border-white/60 bg-white/80 backdrop-blur-md">
      <div className="flex h-full items-center justify-between px-6">
        <button
          type="button"
          className="lg:hidden p-2 text-gray-600 hover:text-blue-600"
          onClick={() => setMobileSidebarOpen((open) => !open)}
          aria-label={mobileSidebarOpen ? 'Close navigation' : 'Open navigation'}
        >
          {mobileSidebarOpen ? (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          ) : (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          )}
        </button>
        <div className="hidden lg:flex items-center gap-1 text-sm font-medium text-muted-foreground">
          <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m4 2v2m-3 8h12a-3 3 0 100-6m-5 6m-8-8V9m8 7hM5 17V9m0 0m0 8m8 0V9" /></svg>
          <Link to="/admin/dashboard" className="text-gray-600 hover:text-blue-600">Admin</Link>
          <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          <span className="text-foreground">{pageName}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-4 text-sm font-medium text-muted-foreground">
            <span className="flex items-center gap-1 text-xs text-blue-600">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              Ocean Care CMS
            </span>
          </div>
          <Link to="/admin/profile" className="p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors" aria-label="Open profile">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
