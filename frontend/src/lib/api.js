export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4100';

const TOKEN_KEY = 'tasur_auth_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function api(path, options = {}) {
  const token = options.token ?? getStoredToken();
  const normalizedPath = path.startsWith('/api/') ? path : `/api${path.startsWith('/') ? path : `/${path}`}`;
  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) setStoredToken(null);
    const error = new Error(data.message || data.error || 'Erreur API TASUR');
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

export async function loginUser(email, password) {
  const result = await api('/auth/login', { method: 'POST', token: null, body: { email, password } });
  setStoredToken(result.token);
  return result;
}

export async function registerUser(payload) {
  const result = await api('/auth/register', { method: 'POST', token: null, body: payload });
  setStoredToken(result.token);
  return result;
}

export async function getCurrentUser(token = getStoredToken()) {
  if (!token) return null;
  const result = await api('/auth/me', { token });
  return { token, user: result.user };
}
