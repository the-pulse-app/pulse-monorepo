export { ApiClient } from './client';
export { AuthApi } from './auth-api';
export { UserApi } from './user-api';
export { ActivityApi } from './activity-api';
export { CategoryApi } from './category-api';
export type { ApiClientConfig } from './client';

import { ApiClient } from './client';
import { AuthApi } from './auth-api';
import { UserApi } from './user-api';
import { ActivityApi } from './activity-api';
import { CategoryApi } from './category-api';

export function createApiClient(baseURL: string, options?: { timeout?: number }) {
  const client = new ApiClient({
    baseURL,
    timeout: options?.timeout,
  });

  return {
    client,
    auth: new AuthApi(client),
    user: new UserApi(client),
    activity: new ActivityApi(client),
    category: new CategoryApi(client),
  };
}