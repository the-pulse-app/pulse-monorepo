import { useQueryClient } from '@tanstack/react-query';
import {
  getActivityAdminControllerFindActivitiesByOrganizerQueryKey,
  getDashboardAdminControllerGetKpisQueryKey,
} from '@pulse/api-client/react';

export function useDashboardReload() {
  const queryClient = useQueryClient();

  const reloadDashboard = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: getDashboardAdminControllerGetKpisQueryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: getActivityAdminControllerFindActivitiesByOrganizerQueryKey(),
      }),
    ]);
  };

  return { reloadDashboard };
}
