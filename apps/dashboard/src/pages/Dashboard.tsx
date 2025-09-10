import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../contexts/AuthContext';
import { useProfileControllerGetMyProfile } from '@pulse/api-client/react';

export function Dashboard() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { data: profileData, isLoading: profileLoading } =
    useProfileControllerGetMyProfile();

  useEffect(() => {
    if (!loading && !user) {
      // navigate({ to: '/auth/login' });
      return;
    }

    // Check if user needs onboarding
    if (!loading && !profileLoading && profileData?.data) {
      const profile = profileData.data;
      const needsOnboarding = !profile.name || !profile.type || !profile.status;

      if (needsOnboarding) {
        navigate({ to: '/onboarding' });
      }
    }
  }, [loading, user, profileLoading, profileData]);

  if (loading || profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome to your dashboard overview</p>
      </div>
      {/* Add dashboard content here */}
    </div>
  );
}
