export const USE_API = import.meta.env.VITE_USE_API === 'true';
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000'
).replace(/\/+$/, '');

let refreshPromise = null;

async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

function extractErrorMessage(payload, fallback) {
  if (!payload || typeof payload !== 'object') return fallback;
  if (Array.isArray(payload.message)) {
    return payload.message[0] || fallback;
  }
  if (typeof payload.message === 'string' && payload.message.trim()) {
    return payload.message;
  }
  return fallback;
}

/**
 * Cliente HTTP compartido para consumir la API de NestJS usando cookies HttpOnly.
 */
export async function apiRequest(path, options = {}) {
  const { body, headers = {}, skipRefresh = false, ...rest } = options;
  const isJsonBody = body !== undefined && !(body instanceof FormData);

  const doFetch = () =>
    fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      credentials: 'include',
      headers: {
        ...(isJsonBody ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: isJsonBody ? JSON.stringify(body) : body,
    });

  let response = await doFetch();

  const isAuthEndpoint =
    path.startsWith('/auth/login') ||
    path.startsWith('/auth/register') ||
    path.startsWith('/auth/refresh');

  if (response.status === 401 && !skipRefresh && !isAuthEndpoint) {
    const refreshed = await refreshSession();
    if (refreshed) {
      response = await doFetch();
    }
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(
      extractErrorMessage(data, `Error ${response.status} al consultar la API.`),
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
