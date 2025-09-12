import { useParams, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import {
  ArrowLeft,
  Share2,
  Edit,
  Settings,
  MessageSquare,
  Calendar,
  MapPin,
  DollarSign,
  CheckCircle,
  Circle,
  Clock,
} from 'lucide-react';
import { useActivityControllerFindActivityById } from '@pulse/api-client/react';
import { useEffect, useState } from 'react';

export function ActivityDetails() {
  const params = useParams({ from: '/activities/$activityId' });
  const navigate = useNavigate();
  const [activity, setActivity] = useState<unknown>();

  // Get the activity data from API
  const {
    data: activityData,
    isLoading,
    error,
  } = useActivityControllerFindActivityById(params.activityId);

  useEffect(() => {
    if (activityData) {
      setActivity(activityData);
    }
  }, [activityData]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Cargando actividad..." />
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500">Error al cargar la actividad</p>
        <Button
          onClick={() => navigate({ to: '/activities' })}
          className="mt-4"
        >
          Volver a actividades
        </Button>
      </div>
    );
  }

  // Show not found state (only after loading is complete)
  if (!isLoading && !activity) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-500">Actividad no encontrada</p>
        <Button
          onClick={() => navigate({ to: '/activities' })}
          className="mt-4"
        >
          Volver a actividades
        </Button>
      </div>
    );
  }

  // Format dates for display
  const formattedDate = new Date(activity.startDate).toLocaleDateString(
    'es-ES',
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    },
  );

  const formattedTime = new Date(activity.startDate).toLocaleTimeString(
    'es-ES',
    {
      hour: '2-digit',
      minute: '2-digit',
    },
  );

  const handleBack = () => {
    navigate({ to: '/activities' });
  };

  const handleShare = () => {
    // Implement share functionality
    console.log('Share activity');
  };

  const handleEdit = () => {
    navigate({ to: `/activities/${params.activityId}/edit` });
  };

  const handleSettings = () => {
    // Open settings
    console.log('Open settings');
  };

  const handleSendGroupMessage = () => {
    console.log('Send group message');
  };

  const handleChangeDate = () => {
    console.log('Change date');
  };

  const handleUpdateLocation = () => {
    console.log('Update location');
  };

  const handleCancelExperience = () => {
    console.log('Cancel experience');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="h-8 w-8 p-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="font-semibold text-lg leading-tight">
                {activity.title}
              </h1>
              <p className="text-sm text-muted-foreground">
                {activity.category?.name || 'Sin categoría'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleShare}
              className="hidden sm:flex"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Compartir
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              className="hidden sm:flex"
            >
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              className="sm:hidden h-8 w-8 p-0"
            >
              <Share2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEdit}
              className="sm:hidden h-8 w-8 p-0"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSettings}
              className="h-8 w-8 p-0"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row gap-6 p-4">
        {/* Main Content */}
        <div className="flex-1 space-y-6">
          {/* General Information */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-base">Información General</CardTitle>
              <Badge
                variant="secondary"
                className="bg-orange-100 text-orange-800"
              >
                {activity.status}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Activity Banner */}
              {activity.banner ? (
                <img
                  src={activity.banner}
                  alt={activity.title}
                  className="aspect-video w-full object-cover rounded-lg"
                />
              ) : (
                <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                  <p className="text-muted-foreground text-sm">
                    Sin imagen disponible
                  </p>
                </div>
              )}

              {/* Activity details */}
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {activity.description}
                </p>

                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{formattedDate}</span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{formattedTime}</span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{activity.location || 'No especificada'}</span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span>${activity.sellables?.[0]?.price || '0'}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Participants */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Participantes (0/
                {activity.sellables?.reduce(
                  (total: number, sellable: any) => total + sellable.quantity,
                  0,
                ) || 0}
                )
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">
                    Aún no hay participantes registrados
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 space-y-6">
          {/* Quick Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Estadísticas Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Participantes
                </span>
                <span className="font-medium">
                  0/
                  {activity.sellables?.reduce(
                    (total: number, sellable: any) => total + sellable.quantity,
                    0,
                  ) || 0}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Ingresos estimados
                </span>
                <span className="font-medium">$0</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Disponibilidad
                </span>
                <span className="font-medium">
                  {activity.status === 'published'
                    ? 'Disponible'
                    : 'No disponible'}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Acciones Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={handleSendGroupMessage}
              >
                <MessageSquare className="h-4 w-4 mr-3" />
                Enviar mensaje grupal
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={handleChangeDate}
              >
                <Calendar className="h-4 w-4 mr-3" />
                Cambiar fecha
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={handleUpdateLocation}
              >
                <MapPin className="h-4 w-4 mr-3" />
                Actualizar ubicación
              </Button>

              <Button
                variant="destructive"
                className="w-full justify-start"
                onClick={handleCancelExperience}
              >
                Cancelar experiencia
              </Button>
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Requisitos</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {(activity.requiredItems || []).map(
                  (requirement: string, index: number) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Circle className="h-3 w-3 mt-1 text-muted-foreground flex-shrink-0" />
                      <span>{requirement}</span>
                    </li>
                  ),
                )}
              </ul>
            </CardContent>
          </Card>

          {/* Included */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Incluido</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {(activity.includedItems || []).map(
                  (item: string, index: number) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-3 w-3 mt-1 text-green-600 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ),
                )}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
