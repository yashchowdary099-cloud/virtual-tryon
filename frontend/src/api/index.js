// FILE: frontend/src/api/index.js

const RAW_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
export const API_BASE_URL = RAW_BASE_URL
  ? (RAW_BASE_URL.endsWith('/api') ? RAW_BASE_URL : `${RAW_BASE_URL}/api`)
  : '/api';

const TOKEN_STORAGE_KEY = 'sfit_auth_token';

export function getStoredAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

function buildAuthHeaders(tokenOverride) {
  const token = tokenOverride || getStoredAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseJsonSafe(response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

/**
 * Fetch clothing catalog from backend
 */
export async function getProducts(params = {}) {
  const query = new URLSearchParams(params).toString();
  const response = await fetch(`${API_BASE_URL}/products${query ? `?${query}` : ''}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch products: ${response.status} ${response.statusText}`);
  }
  return await response.json();
}

/**
 * Fetch a single product by ID
 */
export async function getProductById(id) {
  const response = await fetch(`${API_BASE_URL}/products/${encodeURIComponent(id)}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch product ${id}: ${response.status} ${response.statusText}`);
  }
  return await response.json();
}

/**
 * Send OTP to 10-digit mobile number
 */
export async function sendPhoneOtp(phoneNumber) {
  const response = await fetch(`${API_BASE_URL}/auth/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneNumber })
  });
  const data = await parseJsonSafe(response);
  if (!response.ok || !data.success) {
    const err = new Error(data.message || data.error || `Failed to send OTP (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data;
}

/**
 * Verify OTP and receive JWT + user profile
 */
export async function verifyPhoneOtp(phoneNumber, otp) {
  const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneNumber, otp })
  });
  const data = await parseJsonSafe(response);
  if (!response.ok || !data.success) {
    const err = new Error(data.message || data.error || `OTP verification failed (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data;
}

/**
 * Fetch authenticated user profile
 */
export async function fetchCurrentUser(token) {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: {
      ...buildAuthHeaders(token)
    }
  });
  const data = await parseJsonSafe(response);
  if (!response.ok || !data.success) {
    const err = new Error(data.message || 'Session expired');
    err.status = response.status;
    throw err;
  }
  return data.user;
}

/**
 * Submit user images and garment information to AI Virtual Try-On backend.
 */
export async function processTryOn(payload) {
  const formData = new FormData();

  if (payload.front) formData.append('front', payload.front);
  if (payload.back) formData.append('back', payload.back);
  if (payload.left) formData.append('left', payload.left);
  if (payload.right) formData.append('right', payload.right);
  if (payload.productId) formData.append('productId', payload.productId);
  if (payload.preferredSize) formData.append('preferredSize', payload.preferredSize);
  if (payload.garmentImage) formData.append('garmentImage', payload.garmentImage);
  if (payload.garmentName) formData.append('garmentName', payload.garmentName);
  if (payload.category) formData.append('category', payload.category);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 120000);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/try-on`, {
      method: 'POST',
      body: formData,
      signal: controller.signal
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Virtual try-on took too long and timed out. Please try again.');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }

  const responseText = await response.text();
  let data;
  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error(`AI fitting processing failed: Server returned invalid format (${response.status})`);
  }

  if (!response.ok || !data.success) {
    const errorMessage = data.details || data.error || data.message || `AI fitting processing failed (${response.status})`;
    const error = new Error(errorMessage);
    error.stage = data.stage || 'try-on';
    error.details = data.details;
    error.status = response.status;
    throw error;
  }

  return data;
}

/**
 * Extract garment image and product details from shopping websites.
 */
export async function extractProductFromUrl(url) {
  const response = await fetch(`${API_BASE_URL}/extract-url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url })
  });

  const responseText = await response.text();
  let data;
  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error(`Extraction service returned invalid response format (${response.status})`);
  }

  if (!response.ok || !data.success) {
    const err = new Error(data.error || data.message || `Unable to extract garment image (${response.status})`);
    err.status = response.status;
    err.isFashion = data.isFashion;
    throw err;
  }

  return data;
}

/**
 * Process checkout (requires authenticated JWT)
 */
export async function processCheckout(orderData, token) {
  const response = await fetch(`${API_BASE_URL}/checkout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...buildAuthHeaders(token)
    },
    body: JSON.stringify(orderData)
  });

  const data = await parseJsonSafe(response);
  if (!response.ok || !data.success) {
    const err = new Error(data.message || data.error || `Checkout failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
}

/**
 * Fetch authenticated user's order history
 */
export async function getMyOrders(token) {
  const response = await fetch(`${API_BASE_URL}/orders`, {
    headers: {
      ...buildAuthHeaders(token)
    }
  });
  const data = await parseJsonSafe(response);
  if (!response.ok || !data.success) {
    const err = new Error(data.message || data.error || `Failed to load orders (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data.orders || [];
}
