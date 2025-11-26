import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../contexts/AuthContext';
import {
  useProfileAdminControllerGetMyProfile,
  useActivityAdminControllerFindActivitiesByOrganizer,
  useCategoryAdminControllerFindAllCategories,
} from '@pulse/api-client/react';
import { Button } from '../components/ui/button';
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

export function Dashboard() {
  const navigate = useNavigate();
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

  // Memoize filtered activities once at the top level
  const filteredActivities = useMemo(() => {
    if (!activitiesData) return [];
    if (selectedCategories.length === 0) return activitiesData.activities;
    return activitiesData.activities.filter(
      (activity) =>
        activity.categoryId && selectedCategories.includes(activity.categoryId),
    );
  }, [activitiesData, selectedCategories]);

  // Calculate KPIs from activities data
  const calculatedKpis = useMemo(() => {
    if (!activitiesData?.activities) {
      return {
        totalRevenue: 0,
        activeExperiences: 0,
        totalParticipants: 0,
        upcomingThisMonth: 0,
      };
    }

    const now = new Date();
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const totalRevenue = activitiesData.activities.reduce(
      (sum, activity) => sum + (activity.summary?.totalRevenue || 0),
      0,
    );

    const activeExperiences = activitiesData.activities.filter(
      (activity) => activity.status === 'active',
    ).length;

    const totalParticipants = activitiesData.activities.reduce(
      (sum, activity) => sum + (activity.summary?.participantCount || 0),
      0,
    );

    const upcomingThisMonth = activitiesData.activities.filter((activity) => {
      if (!activity.startDate) return false;
      const startDate = new Date(activity.startDate);
      return startDate >= now && startDate <= endOfMonth;
    }).length;

    return {
      totalRevenue,
      activeExperiences,
      totalParticipants,
      upcomingThisMonth,
    };
  }, [activitiesData]);

  if (loading || profilePending) {
    return <LoadingSpinner fullScreen />;
  }

  // KPI values with real data
  const kpis = [
    {
      title: 'Ganancias Totales',
      value:
        calculatedKpis.totalRevenue > 0
          ? `$${(calculatedKpis.totalRevenue / 100).toLocaleString('es-AR')}`
          : '$0',
      change:
        calculatedKpis.totalRevenue > 0
          ? 'Total de todas las experiencias'
          : 'Sin ganancias aún',
      icon: DollarSign,
    },
    {
      title: 'Experiencias Activas',
      value: calculatedKpis.activeExperiences.toString(),
      change:
        calculatedKpis.upcomingThisMonth > 0
          ? `${calculatedKpis.upcomingThisMonth} próximas este mes`
          : 'Sin experiencias este mes',
      icon: Calendar,
    },
    {
      title: 'Participantes Totales',
      value: calculatedKpis.totalParticipants.toLocaleString('es-AR'),
      change:
        calculatedKpis.totalParticipants > 0
          ? 'En todas las experiencias'
          : 'Sin participantes aún',
      icon: Users,
    },
    {
      title: 'Valoración Promedio',
      value: '4.8',
      change: 'De 156 reseñas',
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Panel de Control</h1>
        <p className="text-muted-foreground">
          ¡Bienvenido de vuelta! Aquí tienes el resumen de tu actividad.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {activitiesLoading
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
