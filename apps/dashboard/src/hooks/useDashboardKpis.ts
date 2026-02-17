import { useDashboardAdminControllerGetKpis } from '@pulse/api-client/react';

export function useDashboardKpis() {
  return useDashboardAdminControllerGetKpis({
    query: {
      staleTime: 1000 * 60 * 2,
      refetchOnWindowFocus: true,
    },
  });
}
