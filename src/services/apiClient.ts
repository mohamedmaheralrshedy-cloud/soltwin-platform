// ============================================================================
// Production HTTP Client with JWT Bearer Auth, Refresh Flow & ProblemDetails
// ============================================================================

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://localhost:7001/api';

export const USE_MOCK_API =
  import.meta.env.VITE_USE_MOCK_API !== 'false';

export const ENABLE_DEMO_MODE =
  import.meta.env.VITE_ENABLE_DEMO_MODE === 'true';

const TOKEN_STORAGE_KEY = 'soltwin_access_token';
const REFRESH_STORAGE_KEY = 'soltwin_refresh_token';
const USER_STORAGE_KEY = 'soltwin_current_user';

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export const tokenStorage = {
  getAccessToken: () => localStorage.getItem(TOKEN_STORAGE_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_STORAGE_KEY),
  setTokens: (accessToken: string, refreshToken?: string) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_STORAGE_KEY, refreshToken);
  },
  clear: () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(REFRESH_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  },
  getStoredUser: <T,>(): T | null => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  setStoredUser: (user: unknown) => {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  },
};

let isRefreshing = false;
let refreshWaiters: Array<(token: string | null) => void> = [];

async function attemptTokenRefresh(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  if (isRefreshing) {
    return new Promise((resolve) => refreshWaiters.push(resolve));
  }

  isRefreshing = true;
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      tokenStorage.clear();
      refreshWaiters.forEach((cb) => cb(null));
      refreshWaiters = [];
      return null;
    }
    const data = (await res.json()) as { accessToken: string; refreshToken?: string };
    tokenStorage.setTokens(data.accessToken, data.refreshToken);
    refreshWaiters.forEach((cb) => cb(data.accessToken));
    refreshWaiters = [];
    return data.accessToken;
  } catch {
    tokenStorage.clear();
    refreshWaiters.forEach((cb) => cb(null));
    refreshWaiters = [];
    return null;
  } finally {
    isRefreshing = false;
  }
}

interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
  language?: 'en' | 'ar';
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { skipAuth = false, language = 'en', headers, body, ...rest } = options;

  const requestHeaders = new Headers(headers);
  requestHeaders.set('Accept', 'application/json');
  requestHeaders.set('Accept-Language', language);

  if (!(body instanceof FormData) && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (!skipAuth) {
    const token = tokenStorage.getAccessToken();
    if (token) requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  let response = await fetch(url, { ...rest, headers: requestHeaders, body });

  if (response.status === 401 && !skipAuth) {
    const nextToken = await attemptTokenRefresh();
    if (nextToken) {
      requestHeaders.set('Authorization', `Bearer ${nextToken}`);
      response = await fetch(url, { ...rest, headers: requestHeaders, body });
    }
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    let validationErrors: Record<string, string[]> | undefined;
    try {
      const errJson = await response.json();
      message = errJson.detail || errJson.title || errJson.message || message;
      validationErrors = errJson.errors;
    } catch {
      // Non-JSON error body
    }
    throw new ApiError(message, response.status, validationErrors);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const apiClient = {
  get: <T>(path: string, opts?: RequestOptions) =>
    apiRequest<T>(path, { ...opts, method: 'GET' }),
  post: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    apiRequest<T>(path, {
      ...opts,
      method: 'POST',
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    apiRequest<T>(path, {
      ...opts,
      method: 'PUT',
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    apiRequest<T>(path, {
      ...opts,
      method: 'PATCH',
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string, opts?: RequestOptions) =>
    apiRequest<T>(path, { ...opts, method: 'DELETE' }),
};
