const TOKEN_STORAGE_KEY = 'tripora_auth_token';

function getDefaultBaseUrl() {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) {
      return String(import.meta.env.VITE_API_BASE_URL).replace(/\/+$/, '');
    }
  } catch {
    // ignore outside Vite runtime
  }
  return 'http://localhost:5000/api';
}

export const API_BASE_URL = getDefaultBaseUrl();

export function getAuthToken() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_STORAGE_KEY) : null;
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  try {
    if (typeof localStorage === 'undefined') return;
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function buildQueryString(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      search.set(key, String(value));
    }
  });
  const encoded = search.toString();
  return encoded ? `?${encoded}` : '';
}

export class ApiError extends Error {
  constructor(message, status = 0, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export function createApiClient({ baseUrl = API_BASE_URL, fetchImpl = globalThis.fetch, getToken = getAuthToken } = {}) {
  async function request(path, { method = 'GET', body, token, headers = {} } = {}) {
    if (typeof fetchImpl !== 'function') {
      throw new ApiError('Fetch API is not available in this environment.', 0);
    }
    const authToken = token !== undefined ? token : getToken();
    const requestHeaders = { ...headers };
    if (body !== undefined) {
      requestHeaders['Content-Type'] = 'application/json';
    }
    if (authToken) {
      requestHeaders.Authorization = `Bearer ${authToken}`;
    }

    let response;
    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        method,
        headers: requestHeaders,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (err) {
      throw new ApiError(err?.message || 'Unable to reach Tripora API server.', 0);
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      throw new ApiError(
        payload?.message || `Request failed with status ${response.status}.`,
        response.status,
        payload?.errors || null
      );
    }
    return payload;
  }

  return {
    request,
    health: () => request('/health'),

    auth: {
      register: (data) => request('/auth/register', { method: 'POST', body: data }),
      login: (data) => request('/auth/login', { method: 'POST', body: data }),
      me: () => request('/auth/me'),
      updateProfile: (data) => request('/auth/me', { method: 'PUT', body: data }),
      changePassword: (data) => request('/auth/change-password', { method: 'PUT', body: data }),
    },

    destinations: {
      list: (params) => request(`/destinations${buildQueryString(params)}`),
      getById: (id) => request(`/destinations/${id}`),
      create: (data) => request('/destinations', { method: 'POST', body: data }),
      update: (id, data) => request(`/destinations/${id}`, { method: 'PUT', body: data }),
      remove: (id) => request(`/destinations/${id}`, { method: 'DELETE' }),
    },

    packages: {
      list: (params) => request(`/packages${buildQueryString(params)}`),
      getById: (id) => request(`/packages/${id}`),
      create: (data) => request('/packages', { method: 'POST', body: data }),
      update: (id, data) => request(`/packages/${id}`, { method: 'PUT', body: data }),
      remove: (id) => request(`/packages/${id}`, { method: 'DELETE' }),
    },

    trips: {
      list: () => request('/trips'),
      getById: (id) => request(`/trips/${id}`),
      create: (data) => request('/trips', { method: 'POST', body: data }),
      update: (id, data) => request(`/trips/${id}`, { method: 'PUT', body: data }),
      remove: (id) => request(`/trips/${id}`, { method: 'DELETE' }),
      listItinerary: (tripId) => request(`/trips/${tripId}/itinerary`),
      addItinerary: (tripId, data) => request(`/trips/${tripId}/itinerary`, { method: 'POST', body: data }),
      updateItinerary: (tripId, itemId, data) =>
        request(`/trips/${tripId}/itinerary/${itemId}`, { method: 'PUT', body: data }),
      removeItinerary: (tripId, itemId) =>
        request(`/trips/${tripId}/itinerary/${itemId}`, { method: 'DELETE' }),
    },

    favorites: {
      list: () => request('/favorites'),
      add: (destinationId) => request(`/favorites/${destinationId}`, { method: 'POST' }),
      remove: (destinationId) => request(`/favorites/${destinationId}`, { method: 'DELETE' }),
    },

    bookings: {
      list: () => request('/bookings'),
      getById: (id) => request(`/bookings/${id}`),
      create: (data) => request('/bookings', { method: 'POST', body: data }),
      cancel: (id) => request(`/bookings/${id}/cancel`, { method: 'PATCH' }),
      updateStatus: (id, status) => request(`/bookings/${id}/status`, { method: 'PATCH', body: { status } }),
    },

    reviews: {
      listByDestination: (destinationId) => request(`/reviews/destination/${destinationId}`),
      create: (data) => request('/reviews', { method: 'POST', body: data }),
      update: (id, data) => request(`/reviews/${id}`, { method: 'PUT', body: data }),
      remove: (id) => request(`/reviews/${id}`, { method: 'DELETE' }),
    },

    contact: {
      submit: (data) => request('/contact', { method: 'POST', body: data }),
    },

    admin: {
      stats: () => request('/admin/stats'),
      users: (params) => request(`/admin/users${buildQueryString(params)}`),
      updateUserRole: (id, role) => request(`/admin/users/${id}/role`, { method: 'PATCH', body: { role } }),
      updateUserStatus: (id, status) => request(`/admin/users/${id}/status`, { method: 'PATCH', body: { status } }),
      bookings: (params) => request(`/admin/bookings${buildQueryString(params)}`),
      reviews: (params) => request(`/admin/reviews${buildQueryString(params)}`),
      moderateReview: (id, status) => request(`/admin/reviews/${id}/status`, { method: 'PATCH', body: { status } }),
      messages: (params) => request(`/admin/messages${buildQueryString(params)}`),
      updateMessageStatus: (id, status) => request(`/admin/messages/${id}/status`, { method: 'PATCH', body: { status } }),
      logs: (params) => request(`/admin/logs${buildQueryString(params)}`),
    },
  };
}

export const api = createApiClient();
