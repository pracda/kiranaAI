import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Base URL for the kiranaAI backend. Android emulators reach the host machine at
 * 10.0.2.2; everything else uses localhost. Override via the EXPO_PUBLIC_API_URL
 * env var when pointing at a deployed backend.
 */
function resolveBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  const host = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
  return `http://${host}:8080`;
}

export const API_BASE_URL = resolveBaseUrl();

export type ApiErrorBody = {
  code?: string;
  message?: string;
};

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  accessToken?: string;
  businessId?: string;
  signal?: AbortSignal;
  /** Internal: set after a refresh retry so we don't loop. */
  retried?: boolean;
};

/**
 * Silent token refresh. The session registers a refresher; on a 401 for an
 * authenticated call we get a fresh access token once (deduped) and retry.
 */
type TokenRefresher = () => Promise<string | null>;
let refresher: TokenRefresher | null = null;
let refreshing: Promise<string | null> | null = null;

export function setTokenRefresher(fn: TokenRefresher | null): void {
  refresher = fn;
}

function refreshAccessToken(): Promise<string | null> {
  if (!refresher) return Promise.resolve(null);
  if (!refreshing) {
    refreshing = refresher().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, accessToken, businessId, signal, retried } = options;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (businessId) headers['X-Business-Id'] = businessId;

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });

  // Access token expired: refresh once and retry.
  if (res.status === 401 && accessToken && !retried) {
    const fresh = await refreshAccessToken();
    if (fresh) {
      return apiRequest<T>(path, { ...options, accessToken: fresh, retried: true });
    }
  }

  const text = await res.text();
  const data = text ? (JSON.parse(text) as unknown) : null;

  if (!res.ok) {
    const err = (data ?? {}) as ApiErrorBody;
    throw new ApiError(res.status, err.message ?? `Request failed (${res.status})`, err.code);
  }
  return data as T;
}

export const appVersion = Constants.expoConfig?.version ?? '1.0.0';
