import axios, { AxiosRequestConfig } from 'axios';

// Store global config that can be accessed from anywhere
let globalConfig: {
  baseURL: string;
  authBaseURL?: string;
  getToken?: () => string | null;
  onUnauthorized?: (error: any) => void;
} | null = null;
let hasHandledUnauthorized = false;

export const http = axios.create();

export function initApi(options: {
  baseURL: string;
  authBaseURL?: string;
  getToken?: () => string | null;
  onUnauthorized?: (error: any) => void;
}) {
  globalConfig = options;
  http.defaults.baseURL = options.baseURL;
  hasHandledUnauthorized = false;

  // idempotent interceptor init
  const key = 'pulse-auth-interceptor';
  if (!http.defaults.headers[key]) {
    http.interceptors.request.use((config: any) => {
      const token = options.getToken?.();
      if (token) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
    http.defaults.headers[key] = true;
  }

  // Response interceptor to handle errors - only throw on 5xx
  const responseKey = 'pulse-response-interceptor';
  if (!http.defaults.headers[responseKey]) {
    http.interceptors.response.use(
      (response) => response,
      (error) => {
        // Only reject (throw) for 5xx server errors or network errors
        if (!error.response || error.response.status >= 500) {
          return Promise.reject(error);
        }

        console.error('Error response:', error.response);
        if (error.response.status === 401) {
          const message =
            error.response?.data?.message ||
            error.response?.data?.error ||
            error.message;
          if (
            !hasHandledUnauthorized &&
            typeof message === 'string' &&
            message.toLowerCase().includes('authentication failed')
          ) {
            hasHandledUnauthorized = true;
            globalConfig?.onUnauthorized?.(error);
          }
          return Promise.reject(error);
        }

        // For 4xx client errors, return the error response instead of throwing
        // This allows the application to handle these errors gracefully
        return Promise.resolve({
          ...error.response,
          isError: true,
          error: {
            status: error.response.status,
            statusText: error.response.statusText,
            data: error.response.data,
            message: error.response.data?.message || error.message,
          },
        });
      },
    );
    http.defaults.headers[responseKey] = true;
  }

  // Force update all existing instances that might exist
  if (typeof window !== 'undefined') {
    (window as any).__PULSE_API_CONFIG__ = options;
  }
}

// Get current config, trying multiple sources
export function getConfig() {
  if (globalConfig) return globalConfig;
  if (typeof window !== 'undefined' && (window as any).__PULSE_API_CONFIG__) {
    return (window as any).__PULSE_API_CONFIG__;
  }
  return null;
}
