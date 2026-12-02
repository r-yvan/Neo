import { API_URL } from './format';
import type { AuthSession } from './types';

/* --------------------------------------------------------------- tokens */

export type Tokens = { accessToken: string; refreshToken: string };
const TOKENS_KEY = 'neo.session.v1';
type Listener = (tokens: Tokens | null) => void;
const listeners = new Set<Listener>();

function readTokens(): Tokens | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(TOKENS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Tokens;
    return parsed?.accessToken && parsed?.refreshToken ? parsed : null;
  } catch {
    return null;
  }
}

export const tokenStore = {
  get: readTokens,
  set(tokens: Tokens | null) {
    try {
      if (tokens) window.localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
      else window.localStorage.removeItem(TOKENS_KEY);
    } catch {
      /* storage blocked: the session simply lives in memory for this tab */
    }
    listeners.forEach((fn) => fn(tokens));
  },
  subscribe(fn: Listener) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};

/* ---------------------------------------------------------------- errors */

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.') {
  if (err instanceof ApiError) return err.message || fallback;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

/* --------------------------------------------------------------- refresh */

let refreshing: Promise<Tokens | null> | null = null;

async function refreshTokens(): Promise<Tokens | null> {
  const current = tokenStore.get();
  if (!current?.refreshToken) return null;
  if (!refreshing) {
    refreshing = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: current.refreshToken }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('refresh failed');
        const next = (await res.json()) as Tokens;
        tokenStore.set({ accessToken: next.accessToken, refreshToken: next.refreshToken });
        return next;
      })
      .catch(() => {
        tokenStore.set(null);
        return null;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

/* --------------------------------------------------------------- request */

type Query = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  form?: FormData;
  query?: Query;
  signal?: AbortSignal;
}

export async function api<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const url = new URL(`${API_URL}${path}`);
  for (const [key, value] of Object.entries(opts.query ?? {})) {
    if (value === undefined || value === null || value === '') continue;
    url.searchParams.set(key, String(value));
  }

  const send = (token?: string) =>
    fetch(url, {
      method: opts.method ?? (opts.body || opts.form ? 'POST' : 'GET'),
      headers: {
        ...(opts.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: opts.form ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
      signal: opts.signal,
    });

  let res: Response;
  try {
    const tokens = tokenStore.get();
    res = await send(tokens?.accessToken);
    if (res.status === 401 && tokens?.refreshToken && !path.startsWith('/auth/')) {
      const next = await refreshTokens();
      if (next) res = await send(next.accessToken);
    }
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
    throw new ApiError("We couldn't reach RentIt. Check your connection and try again.", 0);
  }

  if (!res.ok) {
    let message = res.statusText || 'Request failed';
    try {
      const body = (await res.json()) as { message?: string | string[] };
      if (Array.isArray(body.message)) message = body.message.join('. ');
      else if (body.message) message = body.message;
    } catch {
      /* non-JSON error body */
    }
    if (res.status === 429) message = 'Too many attempts. Wait a moment and try again.';
    throw new ApiError(humanize(message), res.status);
  }

  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Makes validator messages read like sentences. */
function humanize(message: string) {
  const trimmed = message.trim();
  if (!trimmed) return 'Request failed';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/* ------------------------------------------------------------ auth calls */

export const authApi = {
  sendOtp: (phone: string) =>
    api<{ message: string; expiresInMinutes: number; devOtp?: string }>('/auth/send-otp', { body: { phone } }),
  loginWithOtp: (phone: string, otp: string) => api<AuthSession>('/auth/login', { body: { phone, otp } }),
  loginWithPassword: (phone: string, password: string) =>
    api<AuthSession>('/auth/login', { body: { phone, password } }),
  register: (body: { phone: string; fullName: string; email?: string; password?: string }) =>
    api<AuthSession>('/auth/register', { body }),
  verifyOtp: (phone: string, otp: string) => api<AuthSession>('/auth/verify-otp', { body: { phone, otp } }),
  forgotPassword: (phone: string) => api<{ message: string }>('/auth/forgot-password', { body: { phone } }),
  resetPassword: (phone: string, otp: string, newPassword: string) =>
    api<{ message: string }>('/auth/reset-password', { body: { phone, otp, newPassword } }),
  logout: (refreshToken: string) => api<{ message: string }>('/auth/logout', { body: { refreshToken } }),
};

export async function uploadImage(file: File) {
  const form = new FormData();
  form.append('file', file);
  return api<{ url: string; path: string; size: number; mimeType: string }>('/uploads', { form, method: 'POST' });
}
