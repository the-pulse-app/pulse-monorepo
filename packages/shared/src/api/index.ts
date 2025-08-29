export { ApiClient } from './client.js';
export { AuthApi, PulseApi, UserApi } from './endpoints.js';
export type { ApiClientConfig } from './client.js';

import { ApiClient } from './client.js';
import { AuthApi, PulseApi, UserApi } from './endpoints.js';

export function createApiClient(baseURL: string, options?: { timeout?: number }) {
  const client = new ApiClient({
    baseURL,
    timeout: options?.timeout,
  });

  return {
    client,
    auth: new AuthApi(client),
    pulse: new PulseApi(client),
    user: new UserApi(client),
  };
}