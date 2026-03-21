import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useProfileAdminControllerGetMyProfile } from '@pulse/api-client/react';

import { LoadingSpinner } from '@/components/ui/loading-spinner';

export function AdminRouteGuard({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { data: profileData, isLoading } =
    useProfileAdminControllerGetMyProfile();
  const isAdmin = profileData?.type === 'admin';

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      navigate({ to: '/' });
    }
  }, [isAdmin, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return <>{children}</>;
}
