const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');
const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export function assetUrl(path) {
  if (!path || !path.startsWith('/uploads/')) return path;
  return `${API_ORIGIN}${path}`;
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
    credentials: 'include',
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  // Public products
  getProducts: (params) => {
    const searchParams = new URLSearchParams(params);
    return request(`/public/products?${searchParams}`);
  },
  getProductBySlug: (slug) => request(`/public/products/${slug}`),

  // Public categories
  getCategories: (params) => {
    const searchParams = new URLSearchParams(params);
    return request(`/public/categories?${searchParams}`);
  },

  // Public certificates
  getCertificates: (params) => {
    const searchParams = new URLSearchParams(params);
    return request(`/public/certificates?${searchParams}`);
  },

  // Public settings
  getSettings: (params) => {
    const searchParams = new URLSearchParams(params);
    return request(`/public/settings?${searchParams}`);
  },

  // Public enquiry
  submitEnquiry: (data) => request('/public/enquiries', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Admin auth
  adminLogin: (data) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  adminLogout: () => request('/auth/logout', { method: 'POST' }),
  adminMe: () => request('/auth/me'),

  // Admin dashboard
  getDashboardStats: () => request('/admin/dashboard'),

  // Admin categories
  getAdminCategories: (params) => {
    const searchParams = new URLSearchParams(params);
    return request(`/admin/categories?${searchParams}`);
  },
  getAdminCategory: (id) => request(`/admin/categories/${id}`),
  createAdminCategory: (data) => request('/admin/categories', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  updateAdminCategory: (id, data) => request(`/admin/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  deleteAdminCategory: (id) => request(`/admin/categories/${id}`, {
    method: 'DELETE',
  }),

  // Admin products
  getAdminProducts: (params) => {
    const searchParams = new URLSearchParams(params);
    return request(`/admin/products?${searchParams}`);
  },
  getAdminProduct: (id) => request(`/admin/products/${id}`),
  createAdminProduct: (data) => request('/admin/products', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  updateAdminProduct: (id, data) => request(`/admin/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  deleteAdminProduct: (id) => request(`/admin/products/${id}`, {
    method: 'DELETE',
  }),

  // Admin product images
  addProductImage: (productId, formData) => request(`/admin/products/${productId}/images`, {
    method: 'POST',
    body: formData,
  }),
  removeProductImage: (imageId) => request(`/admin/products/images/${imageId}`, {
    method: 'DELETE',
  }),
  reorderProductImages: (productId, imageIds) => request(`/admin/products/${productId}/images/reorder`, {
    method: 'POST',
    body: JSON.stringify({ image_ids: imageIds }),
  }),

  // Admin enquiries
  getAdminEnquiries: (params) => {
    const searchParams = new URLSearchParams(params);
    return request(`/admin/enquiries?${searchParams}`);
  },
  getAdminEnquiry: (id) => request(`/admin/enquiries/${id}`),
  updateEnquiryStatus: (id, status) => request(`/admin/enquiries/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  }),
  replyToEnquiry: (id, data) => request(`/admin/enquiries/${id}/reply`, {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Admin certificates
  getAdminCertificates: () => request('/admin/certificates'),
  getAdminCertificate: (id) => request(`/admin/certificates/${id}`),
  createAdminCertificate: (data) => request('/admin/certificates', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  updateAdminCertificate: (id, data) => request(`/admin/certificates/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  deleteAdminCertificate: (id) => request(`/admin/certificates/${id}`, {
    method: 'DELETE',
  }),
  uploadAdminCertificateDocument: (id, formData) => request(`/admin/certificates/${id}/upload`, {
    method: 'POST',
    body: formData,
  }),

  // Admin settings
  getAdminSettings: (params) => {
    const searchParams = new URLSearchParams(params);
    return request(`/admin/settings?${searchParams}`);
  },
  upsertAdminSetting: (data) => request('/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};

export default api;
