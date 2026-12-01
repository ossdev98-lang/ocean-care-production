import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { MotionConfig } from 'framer-motion';
import Layout from './components/layout/Layout';
import AdminLayout from './components/layout/AdminLayout';
import Home from './pages/Home';
import About from './pages/About';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Certifications from './pages/Certifications';
import Contact from './pages/Contact';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminCategories from './pages/admin/Categories';
import AdminEnquiries from './pages/admin/Enquiries';
import AdminEnquiryDetail from './pages/admin/EnquiryDetail';
import AdminCertificates from './pages/admin/Certificates';
import AdminSettings from './pages/admin/Settings';
import AdminProfile from './pages/admin/Profile';
import { AuthProvider } from './contexts/AuthContext';

// Temporarily disabled; set true to restore the Settings and Website Content pages.
const ADMIN_SETTINGS_PAGES_ENABLED = false;

function AdminProductEditRedirect() {
  const { id } = useParams();
  return <Navigate to="/admin/products" replace state={{ editProductId: id }} />;
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HelmetProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:id" element={<ProductDetails />} />
              <Route path="/certifications" element={<Certifications />} />
              <Route path="/contact" element={<Contact />} />
            </Route>
            <Route path="/admin/login" element={<AuthProvider><AdminLogin /></AuthProvider>} />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route element={<AuthProvider><AdminLayout /></AuthProvider>}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/products" element={<AdminProducts />} />
              <Route path="/admin/products/create" element={<Navigate to="/admin/products" replace state={{ openProductCreate: true }} />} />
              <Route path="/admin/products/edit/:id" element={<AdminProductEditRedirect />} />
              <Route path="/admin/categories" element={<AdminCategories />} />
              <Route path="/admin/enquiries" element={<AdminEnquiries />} />
              <Route path="/admin/enquiries/:id" element={<AdminEnquiryDetail />} />
              <Route path="/admin/certificates" element={<AdminCertificates />} />
              <Route path="/admin/content" element={ADMIN_SETTINGS_PAGES_ENABLED ? <AdminSettings /> : <Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/settings" element={ADMIN_SETTINGS_PAGES_ENABLED ? <AdminSettings /> : <Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/profile" element={<AdminProfile />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </HelmetProvider>
    </MotionConfig>
  );
}

export default App;
