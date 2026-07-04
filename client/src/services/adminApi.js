const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

function getAuthHeaders() {
  const token = localStorage.getItem('admin_token');
  return {
    Authorization: `Bearer ${token}`,
  };
}

function authJsonHeaders() {
  return {
    ...getAuthHeaders(),
    'Content-Type': 'application/json',
  };
}

// ─── Auth ───────────────────────────────────────────────
export async function login(username, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Login failed');
  }
  return res.json();
}

export async function verifyToken() {
  const res = await fetch(`${API_BASE}/auth/verify`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Token invalid');
  return res.json();
}

// ─── Products ───────────────────────────────────────────
export async function getProducts() {
  const res = await fetch(`${API_BASE}/products`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch products');
  return res.json();
}

export async function createProduct(formData) {
  const res = await fetch(`${API_BASE}/products`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to create product');
  }
  return res.json();
}

export async function updateProduct(id, formData) {
  const res = await fetch(`${API_BASE}/products/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to update product');
  }
  return res.json();
}

export async function deleteProduct(id) {
  const res = await fetch(`${API_BASE}/products/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to delete product');
  return res.json();
}

// ─── Orders ─────────────────────────────────────────────
export async function getOrders(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'all') params.append('status', filters.status);
  if (filters.payment && filters.payment !== 'all') params.append('payment', filters.payment);
  const query = params.toString();
  const url = `${API_BASE}/orders${query ? `?${query}` : ''}`;
  const res = await fetch(url, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch orders');
  return res.json();
}

export async function updateOrderStatus(id, data) {
  const res = await fetch(`${API_BASE}/orders/${id}/status`, {
    method: 'PUT',
    headers: authJsonHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to update order status');
  }
  return res.json();
}

// ─── Shop ───────────────────────────────────────────────
export async function getShopInfo() {
  const res = await fetch(`${API_BASE}/shop`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch shop info');
  return res.json();
}

export async function updateShopInfo(data) {
  const res = await fetch(`${API_BASE}/shop`, {
    method: 'PUT',
    headers: authJsonHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to update shop info');
  }
  return res.json();
}

// ─── Payments ───────────────────────────────────────────
export async function getPayments() {
  const res = await fetch(`${API_BASE}/payments`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch payments');
  return res.json();
}

// ─── Dashboard Stats ────────────────────────────────────
export async function getDashboardStats() {
  const [ordersRes, productsRes] = await Promise.all([
    getOrders(),
    getProducts(),
  ]);

  const orders = Array.isArray(ordersRes) ? ordersRes : ordersRes.orders || [];
  const products = Array.isArray(productsRes) ? productsRes : productsRes.products || [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todaysOrders = orders.filter((o) => {
    const d = new Date(o.created_at || o.createdAt || o.date);
    d.setHours(0, 0, 0, 0);
    return d.getTime() === today.getTime();
  });

  // Revenue = sum of total_amount for paid or cod_paid orders
  const totalRevenue = orders
    .filter((o) => {
      const ps = (o.payment_status || '').toLowerCase();
      return ps === 'paid' || ps === 'captured' || ps === 'cod_paid';
    })
    .reduce((sum, o) => sum + (o.total_amount || o.total || 0), 0);

  const pendingOrders = orders.filter(
    (o) => (o.order_status || '').toLowerCase() === 'placed' || (o.order_status || '').toLowerCase() === 'confirmed'
  );

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.created_at || b.createdAt) - new Date(a.created_at || a.createdAt))
    .slice(0, 5);

  return {
    todaysOrders: todaysOrders.length,
    totalRevenue,
    totalProducts: products.length,
    pendingOrders: pendingOrders.length,
    recentOrders,
  };
}
