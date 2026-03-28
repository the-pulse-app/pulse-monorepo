import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useAuth } from '../contexts/AuthContext';
import {
  useProfileAdminControllerGetMyProfile,
  useActivityAdminControllerFindActivitiesByOrganizer,
  useCategoryAdminControllerFindAllCategories,
} from '@pulse/api-client/react';
import { useDashboardKpis } from '../hooks/useDashboardKpis';
import { useDashboardReload } from '../hooks/useDashboardReload';
import { Button } from '../components/ui/button';
import { PageHeader } from '../components/PageHeader';
import { LoadingSpinner } from '../components/ui/loading-spinner';
import { OnboardingForm } from '../components/onboarding';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { ActivityCard, ActivityCardSkeleton } from '../components/ActivityCard';
import { Skeleton } from '../components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import {
  Expand,
  DollarSign,
  Users,
  TrendingUp,
  Calendar,
  ChevronDown,
} from 'lucide-react';
import { MpOAuthFeedbackDialog } from '../components/MpOAuthFeedbackDialog';

export function Dashboard() {
  const navigate = useNavigate();
  const { mp_oauth, reason } = useSearch({ from: '/' });
  const { user, loading } = useAuth();
  const {
    data: profileData,
    isPending: profilePending,
    refetch: refetchProfile,
    error: profileError,
  } = useProfileAdminControllerGetMyProfile();

  const { data: activitiesData, isPending: activitiesLoading } =
    useActivityAdminControllerFindActivitiesByOrganizer();

  const { data: categoriesData } =
    useCategoryAdminControllerFindAllCategories();

  const { data: kpisData, isPending: kpisLoading } = useDashboardKpis();
  const { reloadDashboard } = useDashboardReload();

  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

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
      navigate({ to: '/landing' });
      return;
    }
  }, [loading, user, navigate]);

  useEffect(() => {
    if (loading || profilePending || !profileData) {
      return;
    }

    if (profileData.type === 'employer') {
      navigate({ to: '/move' });
    }
  }, [loading, profilePending, profileData, navigate]);

  useEffect(() => {
    if (profilePending || loading || !user) {
      return;
    }

    if (profileData) {
      if (isOnboardingOpen) {
        setIsOnboardingOpen(false);
      }
      return;
    }

    if (!profileData) {
      if (isMobile) {
        navigate({ to: '/onboarding' });
      } else if (!isOnboardingOpen) {
        setIsOnboardingOpen(true);
      }
    }
  }, [
    loading,
    user,
    profilePending,
    profileError,
    profileData,
    isMobile,
    isOnboardingOpen,
    navigate,
  ]);

  const [mpOAuthStatus, setMpOAuthStatus] = useState<
    'success' | 'error' | null
  >(mp_oauth === 'success' || mp_oauth === 'error' ? mp_oauth : null);
  const [mpOAuthReason] = useState(reason);

  // Clean up URL params immediately so they don't linger
  useEffect(() => {
    if (mp_oauth) {
      navigate({ to: '/', search: {}, replace: true });
    }
  }, [mp_oauth, navigate]);

  const handleDismissMpOAuth = () => {
    setMpOAuthStatus(null);
  };

  const handleOnboardingComplete = async () => {
    setIsOnboardingOpen(false);
    // Refetch profile data to get updated information
    await refetchProfile();
    await reloadDashboard();
  };

  const handleExpandOnboarding = () => {
    setIsOnboardingOpen(false);
    navigate({ to: '/onboarding' });
  };

  // Memoize filtered activities once at the top level
  const filteredActivities = useMemo(() => {
    if (!activitiesData) return [];
    if (selectedCategories.length === 0) return activitiesData.activities;
    return activitiesData.activities.filter(
      (activity) =>
        activity.categoryId && selectedCategories.includes(activity.categoryId),
    );
  }, [activitiesData, selectedCategories]);

  if (loading || profilePending) {
    return <LoadingSpinner fullScreen />;
  }

  if (profileData?.type === 'employer') {
    return <LoadingSpinner fullScreen />;
  }

  // KPI values with real data
  const totalRevenue = kpisData?.totalRevenue ?? 0;
  const activeExperiences = kpisData?.activeExperiences ?? 0;
  const totalParticipants = kpisData?.totalParticipants ?? 0;
  const upcomingThisMonth = kpisData?.upcomingThisMonth ?? 0;
  const averageRating = kpisData?.averageRating ?? 0;
  const reviewsCount = kpisData?.reviewsCount ?? 0;

  const kpis = [
    {
      title: 'Ganancias Totales',
      value:
        totalRevenue > 0 ? `$${totalRevenue.toLocaleString('es-AR')}` : '$0',
      change:
        totalRevenue > 0
          ? 'Total de todas las experiencias'
          : 'Sin ganancias aún',
      icon: DollarSign,
    },
    {
      title: 'Experiencias Activas',
      value: activeExperiences.toString(),
      change:
        upcomingThisMonth > 0
          ? `${upcomingThisMonth} próximas este mes`
          : 'Sin experiencias este mes',
      icon: Calendar,
    },
    {
      title: 'Participantes Totales',
      value: totalParticipants.toLocaleString('es-AR'),
      change:
        totalParticipants > 0
          ? 'En todas las experiencias'
          : 'Sin participantes aún',
      icon: Users,
    },
    {
      title: 'Valoración Promedio',
      value: averageRating > 0 ? averageRating.toFixed(1) : '0.0',
      change:
        reviewsCount > 0 ? `De ${reviewsCount} reseñas` : 'Sin reseñas aún',
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Panel de Control"
        description="Bienvenido de vuelta. Aquí tienes el resumen de tu actividad."
      />

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpisLoading
          ? // KPI Loading Skeletons
            [...Array(4)].map((_, index) => (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-4 rounded" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-32 mb-2" />
                  <Skeleton className="h-3 w-40" />
                </CardContent>
              </Card>
            ))
          : kpis.map((kpi, index) => {
              const Icon = kpi.icon;
              return (
                <Card key={index}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {kpi.title}
                    </CardTitle>
                    <Icon className="h-4 w-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{kpi.value}</div>
                    <p className="text-xs text-muted-foreground">
                      {kpi.change}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
      </div>

      {/* Experiences Table Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Próximas Experiencias</h2>
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-[200px] justify-between"
                  disabled={activitiesLoading}
                >
                  {selectedCategories.length > 0
                    ? `${selectedCategories.length} categorías seleccionadas`
                    : 'Todas las categorías'}
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-[200px]">
                <DropdownMenuLabel>Categorías</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem
                  checked={selectedCategories.length === 0}
                  onCheckedChange={() => setSelectedCategories([])}
                >
                  Todas
                </DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                {categoriesData?.categories?.map((category) => (
                  <DropdownMenuCheckboxItem
                    key={category.id}
                    checked={selectedCategories.includes(category.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedCategories([
                          ...selectedCategories,
                          category.id,
                        ]);
                      } else {
                        setSelectedCategories(
                          selectedCategories.filter((id) => id !== category.id),
                        );
                      }
                    }}
                  >
                    {category.name}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="space-y-3">
          {activitiesLoading ? (
            // Activity Loading Skeletons
            [...Array(3)].map((_, index) => (
              <ActivityCardSkeleton key={index} variant="horizontal" />
            ))
          ) : filteredActivities.length > 0 ? (
            filteredActivities
              .slice(0, 6)
              .map((activity) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  variant="horizontal"
                  onClick={() => navigate({ to: `/activities/${activity.id}` })}
                />
              ))
          ) : (
            <div className="col-span-full text-center py-12">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <Calendar className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">
                    {selectedCategories.length > 0
                      ? 'No se encontraron experiencias'
                      : 'No hay experiencias aún'}
                  </h3>
                  <p className="text-muted-foreground">
                    {selectedCategories.length > 0
                      ? 'Intenta con otras categorías'
                      : 'Crea tu primera experiencia para comenzar'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {filteredActivities.length > 5 && (
          <div className="flex justify-center">
            <Button variant="outline">Ver todas las experiencias</Button>
          </div>
        )}
      </div>

      {/* MercadoPago OAuth Feedback */}
      <MpOAuthFeedbackDialog
        status={mpOAuthStatus}
        reason={mpOAuthReason}
        onDismiss={handleDismissMpOAuth}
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
