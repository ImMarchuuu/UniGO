import type { ApiErrorPayload } from '@/types/auth';

export const API_V1_PREFIX = '/api/v1';
export const API_HEALTH_PATH = '/api/health';

/**
 * Exact CSRF header contract enforced by `backend/src/middleware/post-csrf.js`.
 */
export const CSRF_HEADER_NAME = 'X-UniGO-CSRF';
export const CSRF_HEADER_VALUE = '1';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export class ApiError extends Error {
  readonly status: number;
  readonly code: string | null;
  readonly field: string | null;
  readonly fields: string[];
  readonly payload: ApiErrorPayload | null;

  constructor(status: number, payload: ApiErrorPayload | null, fallbackMessage: string) {
    const rawMessage =
      typeof payload?.message === 'string' && payload.message.trim()
        ? payload.message
        : fallbackMessage;

    super(rawMessage);
    this.name = 'ApiError';
    this.status = status;
    this.code = payload?.error?.code ?? payload?.code ?? null;
    this.field = typeof payload?.error?.field === 'string' ? payload.error.field : null;
    this.fields = Array.isArray(payload?.error?.fields)
      ? payload.error.fields.filter((item): item is string => typeof item === 'string')
      : [];
    this.payload = payload;

    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export type ApiRequestBody = BodyInit | Record<string, unknown> | unknown[] | null;

export interface ApiRequestOptions {
  method?: string;
  headers?: HeadersInit;
  body?: ApiRequestBody;
  json?: unknown;
  signal?: AbortSignal;
  cache?: RequestCache;
  credentials?: RequestCredentials;
}

function isFormData(value: unknown): value is FormData {
  return typeof FormData !== 'undefined' && value instanceof FormData;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || Object.prototype.toString.call(value) !== '[object Object]') {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function validatePath(path: string): string {
  if (
    typeof path !== 'string' ||
    !path.startsWith('/') ||
    path.startsWith('//') ||
    path.includes('\\')
  ) {
    throw new TypeError('API path must be a same-origin absolute path starting with "/".');
  }

  const baseOrigin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://127.0.0.1';

  const url = new URL(path, baseOrigin);
  const isAllowedPath =
    url.pathname === API_V1_PREFIX ||
    url.pathname.startsWith(`${API_V1_PREFIX}/`) ||
    url.pathname === API_HEALTH_PATH;

  if (url.origin !== baseOrigin || !isAllowedPath) {
    throw new TypeError(
      'API requests must stay under /api/v1 or /api/health on the current origin.'
    );
  }

  return `${url.pathname}${url.search}`;
}

function getFallbackErrorMessage(status: number): string {
  if (status >= 500) {
    return 'ระบบขัดข้องชั่วคราว กรุณาลองใหม่';
  }
  if (status === 401) {
    return 'กรุณาเข้าสู่ระบบใหม่';
  }
  return 'คำขอไม่สำเร็จ กรุณาตรวจสอบข้อมูลแล้วลองใหม่';
}

export async function apiRequest<T = unknown>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const method = String(options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers);

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }

  if (!SAFE_METHODS.has(method)) {
    headers.set(CSRF_HEADER_NAME, CSRF_HEADER_VALUE);
  }

  const init: RequestInit = {
    method,
    headers,
    credentials: options.credentials ?? 'include',
    cache: options.cache ?? 'no-store',
    signal: options.signal,
  };

  const supportsBody = method !== 'GET' && method !== 'HEAD';

  if (supportsBody && Object.prototype.hasOwnProperty.call(options, 'json')) {
    if (options.json !== undefined && options.json !== null) {
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      init.body = JSON.stringify(options.json);
    }
  } else if (supportsBody && Object.prototype.hasOwnProperty.call(options, 'body')) {
    const { body } = options;
    if (body !== undefined && body !== null) {
      if (isFormData(body)) {
        // Let the browser generate multipart/form-data boundary automatically.
        headers.delete('Content-Type');
        init.body = body;
      } else if (isPlainObject(body) || Array.isArray(body)) {
        if (!headers.has('Content-Type')) {
          headers.set('Content-Type', 'application/json');
        }
        init.body = JSON.stringify(body);
      } else {
        init.body = body;
      }
    }
  }

  const response = await fetch(validatePath(path), init);

  let payload: unknown = null;
  if (response.status !== 204) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  const errorPayload =
    payload && typeof payload === 'object' ? (payload as ApiErrorPayload) : null;

  if (!response.ok || errorPayload?.success === false) {
    throw new ApiError(
      response.status,
      errorPayload,
      getFallbackErrorMessage(response.status)
    );
  }

  return payload as T;
}

export function apiGet<T = unknown>(
  path: string,
  options?: Omit<ApiRequestOptions, 'method' | 'body' | 'json'>
): Promise<T> {
  return apiRequest<T>(path, { ...options, method: 'GET' });
}

export function apiPost<T = unknown>(
  path: string,
  body?: ApiRequestBody,
  options?: Omit<ApiRequestOptions, 'method' | 'body' | 'json'>
): Promise<T> {
  return apiRequest<T>(path, { ...options, method: 'POST', body });
}

export function apiPut<T = unknown>(
  path: string,
  body?: ApiRequestBody,
  options?: Omit<ApiRequestOptions, 'method' | 'body' | 'json'>
): Promise<T> {
  return apiRequest<T>(path, { ...options, method: 'PUT', body });
}

export function apiPatch<T = unknown>(
  path: string,
  body?: ApiRequestBody,
  options?: Omit<ApiRequestOptions, 'method' | 'body' | 'json'>
): Promise<T> {
  return apiRequest<T>(path, { ...options, method: 'PATCH', body });
}

export function apiDelete<T = unknown>(
  path: string,
  body?: ApiRequestBody,
  options?: Omit<ApiRequestOptions, 'method' | 'body' | 'json'>
): Promise<T> {
  return apiRequest<T>(path, { ...options, method: 'DELETE', body });
}
