import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../contexts/AuthContext';
import { useProfileControllerGetMyProfile } from '@pulse/api-client/react';
import { Button } from '../components/ui/button';
import { LoadingSpinner } from '../components/ui/loading-spinner';
import { OnboardingForm } from '../components/onboarding';
import { Expand } from 'lucide-react';

export function Dashboard() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const {
    data: profileData,
    isLoading: profileLoading,
    refetch: refetchProfile,
  } = useProfileControllerGetMyProfile();

  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  console.log('🚀 ~ Dashboard ~ isMobile:', isMobile);

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);

    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      console.log('🚀 ~ useEffect ~ navigating to /');
      navigate({ to: '/' });
      return;
    }
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!profileLoading) {
      const needsOnboarding = !profileData?.name || !profileData?.type;
      if (needsOnboarding) {
        if (isMobile) {
          navigate({ to: '/onboarding' });
        } else if (!isOnboardingOpen) {
          setIsOnboardingOpen(true);
        }
      }
    }
  }, [profileLoading, isMobile, navigate, profileData]);

  const handleOnboardingComplete = async () => {
    setIsOnboardingOpen(false);
    // Refetch profile data to get updated information
    await refetchProfile();
  };

  const handleExpandOnboarding = () => {
    setIsOnboardingOpen(false);
    navigate({ to: '/onboarding' });
  };

  if (loading || profileLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to your dashboard overview
        </p>
      </div>

      {/* Add dashboard content here */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-2">Activities</h3>
          <p className="text-sm text-muted-foreground">
            Manage your activities and events
          </p>
        </div>
        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-2">Organizations</h3>
          <p className="text-sm text-muted-foreground">
            View and manage organizations
          </p>
        </div>
        <div className="p-6 border rounded-lg">
          <h3 className="font-semibold mb-2">Profile</h3>
          <p className="text-sm text-muted-foreground">
            Update your profile settings
          </p>
        </div>
      </div>

      {/* Onboarding Modal for Desktop */}
      {isOnboardingOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2 z-10 bg-background/80 backdrop-blur-sm"
              onClick={handleExpandOnboarding}
            >
              <Expand className="h-4 w-4" />
            </Button>
            <OnboardingForm
              onComplete={handleOnboardingComplete}
              onCancel={() => setIsOnboardingOpen(false)}
              existingProfile={profileData}
            />
          </div>
        </div>
      )}
    </div>
  );
}
