const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function getProducts(category, search) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.append('category', category);
  if (search) params.append('search', search);
  const query = params.toString();
  const res = await fetch(`${API_BASE}/products${query ? `?${query}` : ''}`);
  return handleResponse(res);
}

export async function getProduct(id) {
  const res = await fetch(`${API_BASE}/products/${id}`);
  return handleResponse(res);
}

export async function createOrder(orderData) {
  const res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData),
  });
  return handleResponse(res);
}

export async function getOrder(orderId) {
  const res = await fetch(`${API_BASE}/orders/${orderId}`);
  return handleResponse(res);
}

export async function createRazorpayOrder(amount) {
  const res = await fetch(`${API_BASE}/payments/create-order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount }),
  });
  return handleResponse(res);
}

export async function verifyPayment(data) {
  const res = await fetch(`${API_BASE}/payments/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function getMyOrders(token) {
  const res = await fetch(`${API_BASE}/orders/my`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
}

export async function customerRegister({ name, phone, email, password }) {
  const res = await fetch(`${API_BASE}/customer/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, phone, email, password }),
  });
  return handleResponse(res);
}

export async function customerLogin({ phone, password }) {
  const res = await fetch(`${API_BASE}/customer/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, password }),
  });
  return handleResponse(res);
}

export async function verifyCustomerToken(token) {
  const res = await fetch(`${API_BASE}/customer/verify`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
}

export async function getShopInfo() {
  const res = await fetch(`${API_BASE}/shop`);
  return handleResponse(res);
}

export function getImageUrl(filename) {
  if (!filename) return '';
  if (filename.startsWith('http')) return filename;
  const uploadsBase = API_BASE.replace('/api', '/uploads');
  return `${uploadsBase}/${filename}`;
}
