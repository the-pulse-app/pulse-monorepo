import { useMemo } from 'react';
import {
  useActivityAdminControllerFindActivitiesByOrganizer,
  useOrderAdminControllerFindAllOrders,
} from '@pulse/api-client/react';
import { useActivitiesMetrics } from './useActivityMetrics';

interface DashboardKPIs {
  totalRevenue: {
    value: string;
    trend: { value: string; isPositive: boolean };
  };
  activeExperiences: {
    value: string;
    subtitle: string;
  };
  totalParticipants: {
    value: string;
    trend: { value: string; isPositive: boolean };
  };
  averageRating: {
    value: string;
    subtitle: string;
  };
}

export function useDashboardData() {
  // Fetch activities
  const {
    data: activitiesData,
    isPending: activitiesPending,
    error: activitiesError,
  } = useActivityAdminControllerFindActivitiesByOrganizer();

  // Fetch orders for revenue and participants data
  const {
    data: ordersData,
    isPending: ordersPending,
    error: ordersError,
  } = useOrderAdminControllerFindAllOrders();

  // Calculate KPIs
  const kpis: DashboardKPIs = useMemo(() => {
    const activities = activitiesData?.activities || [];
    const orders = ordersData?.data || [];

    // Active experiences (status: published)
    const activeCount = activities.filter(
      activity => activity.status === 'published'
    ).length;

    // Upcoming experiences this month
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const upcomingThisMonth = activities.filter(activity => {
      if (!activity.startDate) return false;
      const activityDate = new Date(activity.startDate);
      return (
        activityDate.getMonth() === currentMonth &&
        activityDate.getFullYear() === currentYear &&
        activityDate > currentDate
      );
    }).length;

    // Calculate total revenue from completed orders
    const completedOrders = orders.filter(order => order.status === 'completed');
    const totalRevenue = completedOrders.reduce((sum, order) => {
      return sum + (order.totalAmount || 0);
    }, 0);

    // Format revenue as Colombian Pesos
    const formattedRevenue = new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(totalRevenue);

    // Calculate total participants
    const totalParticipants = completedOrders.length; // Each order = 1 participant

    // Mock calculations for trends (would need historical data)
    const revenueGrowth = '+20.1%';
    const participantGrowth = '+12%';

    // Mock rating data (would come from reviews API)
    const averageRating = '4.8';
    const totalReviews = '156';

    return {
      totalRevenue: {
        value: formattedRevenue,
        trend: { value: revenueGrowth, isPositive: true },
      },
      activeExperiences: {
        value: activeCount.toString(),
        subtitle: `${upcomingThisMonth} próximas este mes`,
      },
      totalParticipants: {
        value: totalParticipants.toLocaleString('es-CO'),
        trend: { value: participantGrowth, isPositive: true },
      },
      averageRating: {
        value: averageRating,
        subtitle: `De ${totalReviews} reseñas`,
      },
    };
  }, [activitiesData, ordersData]);

  // Get activity IDs for metrics
  const activityIds = useMemo(() => {
    return activitiesData?.activities?.map(activity => activity.id) || [];
  }, [activitiesData]);

  // Get metrics for all activities
  const activitiesMetrics = useActivitiesMetrics(activityIds);

  // Transform activities for the activities table
  const activities = useMemo(() => {
    if (!activitiesData?.activities) return [];

    return activitiesData.activities.map(activity => {
      // Map activity status to our status types
      let status: 'llenandose' | 'activo' | 'pocas-inscripciones' | 'completado' | 'cancelado';

      switch (activity.status) {
        case 'published':
          // Check registration progress to determine if filling up or low registrations
          const registrationProgress = 0.7; // Mock value - would calculate from actual data
          status = registrationProgress > 0.8 ? 'llenandose' : 'activo';
          break;
        case 'draft':
          status = 'pocas-inscripciones';
          break;
        case 'cancelled':
          status = 'cancelado';
          break;
        default:
          status = 'activo';
      }

      // Determine category
      let category: 'todas' | 'carreras' | 'viajes' | 'actividades' = 'actividades';
      if (activity.category?.name) {
        const categoryName = activity.category.name.toLowerCase();
        if (categoryName.includes('carrera') || categoryName.includes('running')) {
          category = 'carreras';
        } else if (categoryName.includes('viaje') || categoryName.includes('travel')) {
          category = 'viajes';
        }
      }

      // Format date
      const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
      };

      return {
        id: activity.id,
        name: activity.title,
        date: activity.startDate ? formatDate(activity.startDate) : 'Fecha por definir',
        location: activity.location?.name?.text || 'Ubicación por definir',
        participants: {
          current: activity.registeredCount || 0,
          max: activity.maxParticipants || 100,
        },
        status,
        category,
        metrics: activitiesMetrics[activity.id],
      };
    });
  }, [activitiesData, activitiesMetrics]);

  const isLoading = activitiesPending || ordersPending;
  const error = activitiesError || ordersError;

  return {
    kpis,
    activities,
    isLoading,
    error,
    refetch: () => {
      // Would refetch both queries if needed
    },
  };
}