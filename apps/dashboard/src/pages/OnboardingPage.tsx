import { useNavigate } from '@tanstack/react-router';
import { useProfileAdminControllerGetMyProfile } from '@pulse/api-client/react';
import { OnboardingForm } from '../components/onboarding';
import { LoadingSpinner } from '../components/ui/loading-spinner';

export function OnboardingPage() {
  const navigate = useNavigate();
  const {
    data: profileData,
    isPending: profilePending,
    refetch: refetchProfile,
  } = useProfileAdminControllerGetMyProfile();

  const handleComplete = async () => {
    // Refetch profile data to get updated information
    await refetchProfile();

    // Small delay to ensure data is updated before navigation
    setTimeout(() => {
      navigate({ to: '/' });
    }, 100);
  };

  if (profilePending) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="min-h-screen bg-background p-4 flex-col sm:flex sm:items-center sm:justify-center flex">
      <OnboardingForm
        onComplete={handleComplete}
        existingProfile={profileData}
      />
    </div>
  );
}
