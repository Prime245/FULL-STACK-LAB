const API_BASE = import.meta.env.VITE_API_BASE || '/api';
const TOKEN_KEY = 'shopnestToken';
const DEFAULT_TIMEOUT_MS = 12000;

const MAX_LOG_ENTRIES = 30;
let apiLogs = [];
const logSubscribers = new Set();
let unauthorizedHandler = null;

function createRequestId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function recordApiLog(entry) {
  apiLogs = [entry, ...apiLogs].slice(0, MAX_LOG_ENTRIES);
  for (const listener of logSubscribers) {
    listener(apiLogs);
  }
}

export function subscribeApiLogs(listener) {
  logSubscribers.add(listener);
  listener(apiLogs);
  return () => logSubscribers.delete(listener);
}

export function getApiLogs() {
  return apiLogs;
}

export function clearApiLogs() {
  apiLogs = [];
  for (const listener of logSubscribers) {
    listener(apiLogs);
  }
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

/**
 * Unified HTTP API client for the Lab 12 NestJS + Neon PostgreSQL backend.
 * - Automatically attaches JWT Bearer tokens and correlation X-Request-Id headers
 * - Enforces request timeouts via AbortController
 * - Unwraps NestJS TransformResponseInterceptor envelopes ({ success, data, ... })
 * - Records live request/response telemetry for the API Connectivity Console
 */
export async function apiRequest(
  path,
  { token, method = 'GET', body, headers = {}, timeoutMs = DEFAULT_TIMEOUT_MS } = {},
) {
  const clientRequestId = createRequestId();
  const startedAt = performance.now();
  const authToken = token !== undefined ? token : localStorage.getItem(TOKEN_KEY);

  const requestHeaders = {
    'Content-Type': 'application/json',
    'X-Request-Id': clientRequestId,
    'X-Client-App': 'shopnest-lab12-react',
    ...headers,
  };

  if (authToken && authToken !== 'offline-demo-token') {
    requestHeaders.Authorization = `Bearer ${authToken}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (networkErr) {
    clearTimeout(timeoutId);
    const durationMs = Math.round(performance.now() - startedAt);
    const isTimeout = networkErr?.name === 'AbortError';
    const message = isTimeout
      ? `Request timed out after ${timeoutMs}ms`
      : 'Backend API is unreachable';

    recordApiLog({
      id: clientRequestId,
      method,
      path: `${API_BASE}${path}`,
      status: 0,
      ok: false,
      durationMs,
      serverRequestId: null,
      error: message,
      timestamp: new Date().toISOString(),
    });

    const err = new Error(message);
    err.isNetworkError = true;
    err.cause = networkErr;
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }

  const durationMs = Math.round(performance.now() - startedAt);
  const serverRequestId =
    response.headers.get('x-request-id') || clientRequestId;

  // If Vite dev proxy fails to connect to localhost:3000, Vite returns 502/504 or non-JSON
  const text = await response.text();
  let payload = {};
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    if (response.status >= 500) {
      recordApiLog({
        id: clientRequestId,
        method,
        path: `${API_BASE}${path}`,
        status: response.status,
        ok: false,
        durationMs,
        serverRequestId,
        error: 'Backend server is offline',
        timestamp: new Date().toISOString(),
      });
      const err = new Error('Backend server is offline');
      err.isNetworkError = true;
      err.status = response.status;
      throw err;
    }
  }

  if (!response.ok || payload.success === false) {
    if (response.status >= 500 && !payload.statusCode && !payload.message) {
      recordApiLog({
        id: clientRequestId,
        method,
        path: `${API_BASE}${path}`,
        status: response.status,
        ok: false,
        durationMs,
        serverRequestId,
        error: 'Backend server is offline',
        timestamp: new Date().toISOString(),
      });
      const err = new Error('Backend server is offline');
      err.isNetworkError = true;
      err.status = response.status;
      throw err;
    }

    const message = Array.isArray(payload.message)
      ? payload.message.join(', ')
      : payload.message || `Request failed (${response.status})`;

    recordApiLog({
      id: clientRequestId,
      method,
      path: `${API_BASE}${path}`,
      status: response.status,
      ok: false,
      durationMs,
      serverRequestId: payload.requestId || serverRequestId,
      error: message,
      timestamp: new Date().toISOString(),
    });

    if (response.status === 401 && unauthorizedHandler) {
      unauthorizedHandler();
    }

    const err = new Error(message);
    err.status = response.status;
    err.requestId = payload.requestId || serverRequestId;
    throw err;
  }

  recordApiLog({
    id: clientRequestId,
    method,
    path: `${API_BASE}${path}`,
    status: response.status,
    ok: true,
    durationMs: payload.durationMs ?? durationMs,
    serverRequestId: payload.requestId || serverRequestId,
    error: null,
    timestamp: payload.timestamp || new Date().toISOString(),
  });

  return payload.data !== undefined ? payload.data : payload;
}

export const healthApi = {
  check: () => apiRequest('/health'),
  endpoints: () => apiRequest('/health/endpoints'),
};

export const authApi = {
  signup: (body) => apiRequest('/auth/signup', { method: 'POST', body }),
  login: (body) => apiRequest('/auth/login', { method: 'POST', body }),
  me: (token) => apiRequest('/auth/me', { token }),
  logout: (token) => apiRequest('/auth/logout', { method: 'POST', token }),
};

export const productsApi = {
  list: (search = '') => {
    const trimmed = search.trim();
    const qs = trimmed ? `?search=${encodeURIComponent(trimmed)}` : '';
    return apiRequest(`/products${qs}`);
  },
  getOne: (id) => apiRequest(`/products/${id}`),
  create: (body, token) =>
    apiRequest('/products', { method: 'POST', token, body }),
  update: (id, body, token) =>
    apiRequest(`/products/${id}`, { method: 'PATCH', token, body }),
  remove: (id, token) =>
    apiRequest(`/products/${id}`, { method: 'DELETE', token }),
};

export const cartApi = {
  get: (token) => apiRequest('/cart', { token }),
  addItem: (productId, quantity, token) =>
    apiRequest('/cart/items', {
      method: 'POST',
      token,
      body: { productId, quantity },
    }),
  updateQuantity: (productId, quantity, token) =>
    apiRequest(`/cart/items/${productId}`, {
      method: 'PATCH',
      token,
      body: { quantity },
    }),
  removeItem: (productId, token) =>
    apiRequest(`/cart/items/${productId}`, { method: 'DELETE', token }),
  clear: (token) => apiRequest('/cart', { method: 'DELETE', token }),
};

export const ordersApi = {
  listMine: (token) => apiRequest('/orders', { token }),
  checkout: (body, token) =>
    apiRequest('/orders', { method: 'POST', token, body }),
  cancel: (orderId, token) =>
    apiRequest(`/orders/${orderId}/cancel`, { method: 'PATCH', token }),
};

export const reviewsApi = {
  list: () => apiRequest('/reviews'),
  create: (body, token) =>
    apiRequest('/reviews', { method: 'POST', token, body }),
  remove: (id, token) =>
    apiRequest(`/reviews/${id}`, { method: 'DELETE', token }),
};
