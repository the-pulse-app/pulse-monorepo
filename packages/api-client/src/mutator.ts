import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import axios from 'axios';
import { getConfig, handleUnauthorizedOnce } from './http.js';

// Helper function to check if a URL is an auth route
const isAuthRoute = (url: string): boolean => {
  return url.startsWith('/auth');
};

// Orval will call this with the prepared Axios config.
export const client = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const apiConfig = getConfig();

  // Ensure we have configuration
  if (!apiConfig) {
    throw new Error(
      'API client not initialized. Call initApi() before making requests.',
    );
  }

  // Determine the base URL to use
  let baseURL = apiConfig.baseURL;
  const requestUrl = config.url || '';

  // Check if this is an auth route and we have a separate auth URL
  if (isAuthRoute(requestUrl) && apiConfig.authBaseURL) {
    baseURL = apiConfig.authBaseURL;
  }

  // Create a fresh axios instance with the appropriate base URL
  const httpInstance = axios.create({
    baseURL,
    ...config,
  });

  // Add auth interceptor if getToken is available
  if (apiConfig.getToken) {
    httpInstance.interceptors.request.use((requestConfig: any) => {
      const requestData = requestConfig.data;
      const isFormDataPayload =
        (typeof FormData !== 'undefined' && requestData instanceof FormData) ||
        (requestData &&
          typeof requestData === 'object' &&
          typeof requestData.append === 'function');

      if (isFormDataPayload) {
        requestConfig.headers = requestConfig.headers ?? {};
        if (typeof requestConfig.headers.delete === 'function') {
          requestConfig.headers.delete('Content-Type');
          requestConfig.headers.delete('content-type');
        } else {
          delete requestConfig.headers['Content-Type'];
          delete requestConfig.headers['content-type'];
        }
      }

      const token = apiConfig.getToken?.();
      if (token) {
        requestConfig.headers = requestConfig.headers ?? {};
        requestConfig.headers.Authorization = `Bearer ${token}`;
      }

      const extraHeaders = apiConfig.getExtraHeaders?.();
      if (extraHeaders) {
        requestConfig.headers = {
          ...(requestConfig.headers ?? {}),
          ...extraHeaders,
        };
      }

      return requestConfig;
    });
  }

  try {
    const res: AxiosResponse<T> = await httpInstance.request<T>(config);
    return res.data;
  } catch (error: any) {
    const status = error?.response?.status;

    if (status === 401 || status === 403) {
      handleUnauthorizedOnce(error);
    }

    return Promise.reject(error);
  }
};
