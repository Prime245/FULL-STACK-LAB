const API_BASE = import.meta.env.VITE_API_BASE || '/api';

/**
 * Unified API wrapper for the Lab 10/11 NestJS + Neon PostgreSQL backend.
 * Unwraps TransformResponseInterceptor envelopes ({ success, data, ... }).
 */
export async function apiRequest(path, { token, method = 'GET', body, headers = {} } = {}) {
  const requestHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    const err = new Error('Backend API is unreachable');
    err.isNetworkError = true;
    err.cause = networkErr;
    throw err;
  }

  // If Vite dev proxy fails to connect to localhost:3000, Vite returns 502/504 or non-JSON
  const text = await response.text();
  let payload = {};
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    if (response.status >= 500) {
      const err = new Error('Backend server is offline');
      err.isNetworkError = true;
      err.status = response.status;
      throw err;
    }
  }

  if (!response.ok || payload.success === false) {
    // Treat Vite proxy ECONNREFUSED 500 with empty JSON payload as network offline
    if (response.status >= 500 && !payload.statusCode && !payload.message) {
      const err = new Error('Backend server is offline');
      err.isNetworkError = true;
      err.status = response.status;
      throw err;
    }

    const message = Array.isArray(payload.message)
      ? payload.message.join(', ')
      : payload.message || `Request failed (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return payload.data !== undefined ? payload.data : payload;
}
