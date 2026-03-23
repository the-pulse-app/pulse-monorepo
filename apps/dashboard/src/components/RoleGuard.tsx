import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useProfileAdminControllerGetMyProfile } from '@pulse/api-client/react';

import { LoadingSpinner } from '@/components/ui/loading-spinner';

function ProfileTypeGuard({
  children,
  allowedTypes,
}: {
  children: React.ReactNode;
  allowedTypes: string[];
}) {
  const navigate = useNavigate();
  const { data: profileData, isLoading } =
    useProfileAdminControllerGetMyProfile();
  const isAllowed = profileData
    ? allowedTypes.includes(profileData.type)
    : false;

  useEffect(() => {
    if (!isLoading && !isAllowed) {
      navigate({ to: '/' });
    }
  }, [isAllowed, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!isAllowed) {
    return null;
  }

  return <>{children}</>;
}

export function AdminRouteGuard({ children }: { children: React.ReactNode }) {
  return (
    <ProfileTypeGuard allowedTypes={['admin']}>{children}</ProfileTypeGuard>
  );
}

export function MoveRouteGuard({ children }: { children: React.ReactNode }) {
  return (
    <ProfileTypeGuard allowedTypes={['admin', 'employer']}>
      {children}
    </ProfileTypeGuard>
  );
}
