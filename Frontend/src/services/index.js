import api from './api';

export const authService = {
  login: (username, password) =>
    api.post('/auth/login/', { username, password }),

  register: (data) => api.post('/auth/register/', data),

  logout: (refresh) => api.post('/auth/logout/', { refresh }),

  getProfile: () => api.get('/auth/profile/'),

  updateProfile: (data) => api.patch('/auth/profile/', data),

  changePassword: (data) => api.post('/auth/change-password/', data),

  forgotPassword: (email) => api.post('/auth/forgot-password/', { email }),

  resetPassword: (data) => api.post('/auth/reset-password/', data),

  getUsers: (params) => api.get('/auth/users/', { params }),

  updateUser: (id, data) => api.patch(`/auth/users/${id}/`, data),

  deleteUser: (id) => api.delete(`/auth/users/${id}/`),
};

export const productService = {
  getProducts: (params) => api.get('/products/', { params }),

  getProduct: (slug) => api.get(`/products/${slug}/`),

  getRelated: (slug) => api.get(`/products/${slug}/related/`),

  createProduct: (data) => api.post('/products/', data),

  updateProduct: (slug, data) => api.patch(`/products/${slug}/`, data),

  deleteProduct: (slug) => api.delete(`/products/${slug}/`),

  addReview: (slug, data) => api.post(`/products/${slug}/review/`, data),
};

export const categoryService = {
  getCategories: (params) => api.get('/categories/', { params }),

  getCategory: (slug) => api.get(`/categories/${slug}/`),

  createCategory: (data) => api.post('/categories/', data),

  updateCategory: (slug, data) => api.patch(`/categories/${slug}/`, data),

  deleteCategory: (slug) => api.delete(`/categories/${slug}/`),
};

export const brandService = {
  getBrands: () => api.get('/brands/'),
};

export const cartService = {
  getCart: () => api.get('/cart/'),

  addToCart: (productId, quantity = 1) =>
    api.post('/cart/', { product_id: productId, quantity }),

  updateItem: (itemId, quantity) =>
    api.put(`/cart/items/${itemId}/`, { quantity }),

  removeItem: (itemId) => api.delete(`/cart/items/${itemId}/`),
};

export const orderService = {
  getOrders: (params) => api.get('/orders/', { params }),

  getOrder: (id) => api.get(`/orders/${id}/`),

  placeOrder: (data) => api.post('/orders/', data),

  updateStatus: (id, status) => api.patch(`/orders/${id}/status/`, { status }),
};

export const dashboardService = {
  getStats: () => api.get('/dashboard/'),
};
