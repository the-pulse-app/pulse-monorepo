import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../contexts/AuthContext';
import { useProfileAdminControllerGetMyProfile } from '@pulse/api-client/react';
import { Button } from '../components/ui/button';
import { LoadingSpinner } from '../components/ui/loading-spinner';
import { OnboardingForm } from '../components/onboarding';
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { KPICard } from '../components/dashboard/KPICard';
import { ActivitiesTable } from '../components/dashboard/ActivitiesTable';
import { useDashboardData } from '../hooks/useDashboardData';
import { Expand, DollarSign, MapPin, Users, Star } from 'lucide-react';

export function Dashboard() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const {
    data: profileData,
    isPending: profilePending,
    refetch: refetchProfile,
    error: profileError,
  } = useProfileAdminControllerGetMyProfile();

  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Dashboard data
  const { kpis, activities, isLoading: dashboardLoading } = useDashboardData();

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
      navigate({ to: '/' });
      return;
    }
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!profilePending && !profileData) {
      if (isMobile) {
        navigate({ to: '/onboarding' });
      } else if (!isOnboardingOpen) {
        setIsOnboardingOpen(true);
      }
    }
  }, [profilePending, profileError, profileData]);

  const handleOnboardingComplete = async () => {
    setIsOnboardingOpen(false);
    // Refetch profile data to get updated information
    await refetchProfile();
  };

  const handleExpandOnboarding = () => {
    setIsOnboardingOpen(false);
    navigate({ to: '/onboarding' });
  };

  const handleCreateExperience = () => {
    navigate({ to: '/activities' });
  };

  const handleManageActivity = (activityId: string) => {
    navigate({ to: `/activities/${activityId}` });
  };

  if (loading || profilePending || dashboardLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <DashboardHeader
        onCreateExperience={handleCreateExperience}
        userName={user?.name}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Ganancias Totales"
          value={kpis.totalRevenue.value}
          subtitle="Total de ingresos"
          icon={DollarSign}
        />
        <KPICard
          title="Experiencias Activas"
          value={kpis.activeExperiences.value}
          subtitle={kpis.activeExperiences.subtitle}
          icon={MapPin}
        />
        <KPICard
          title="Participantes Totales"
          value={kpis.totalParticipants.value}
          subtitle="Participantes registrados"
          icon={Users}
        />
        <KPICard
          title="Valoración Promedio"
          value={kpis.averageRating.value}
          subtitle={kpis.averageRating.subtitle}
          icon={Star}
        />
      </div>

      {/* Activities Table */}
      <ActivitiesTable
        activities={activities}
        onManageActivity={handleManageActivity}
      />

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
