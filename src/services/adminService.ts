const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';

const getHeaders = () => {
  const token = localStorage.getItem('hansi_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

export const adminService = {
  getDashboardStats: async () => {
    const res = await fetch(`${API_URL}/admin/dashboard`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch dashboard stats');
    return res.json();
  },

  getOrders: async () => {
    const res = await fetch(`${API_URL}/admin/orders`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch orders');
    return res.json();
  },

  getOrder: async (id: string) => {
    const res = await fetch(`${API_URL}/admin/orders/${id}`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch order');
    return res.json();
  },

  updateOrderStatus: async (id: string, status?: string, paymentStatus?: string) => {
    const res = await fetch(`${API_URL}/admin/orders/${id}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status, paymentStatus })
    });
    if (!res.ok) throw new Error('Failed to update order status');
    return res.json();
  },

  getProducts: async () => {
    const res = await fetch(`${API_URL}/admin/products`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json();
  },

  getProduct: async (id: string) => {
    const res = await fetch(`${API_URL}/admin/products/${id}`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch product');
    return res.json();
  },

  createProduct: async (formData: FormData) => {
    const token = localStorage.getItem('hansi_token');
    const res = await fetch(`${API_URL}/admin/products`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: formData // do not set Content-Type for FormData
    });
    if (!res.ok) throw new Error('Failed to create product');
    return res.json();
  },

  updateProduct: async (id: string, formData: FormData) => {
    const token = localStorage.getItem('hansi_token');
    const res = await fetch(`${API_URL}/admin/products/${id}`, {
      method: 'PUT',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: formData
    });
    if (!res.ok) throw new Error('Failed to update product');
    return res.json();
  },

  deleteProduct: async (id: string) => {
    const res = await fetch(`${API_URL}/admin/products/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete product');
    return res.json();
  },

  getUsers: async () => {
    const res = await fetch(`${API_URL}/admin/users`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch users');
    return res.json();
  },

  getCategories: async () => {
    const res = await fetch(`${API_URL}/categories`);
    if (!res.ok) throw new Error('Failed to fetch categories');
    return res.json();
  },

  createCategory: async (name: string) => {
    const res = await fetch(`${API_URL}/categories`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name })
    });
    if (!res.ok) throw new Error('Failed to create category');
    return res.json();
  }
};
