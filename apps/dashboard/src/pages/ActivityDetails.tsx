import { useParams, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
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
  Loader2,
} from 'lucide-react';
import { useActivityControllerFindActivityById } from '@pulse/api-client/react';

export function ActivityDetails() {
  const params = useParams({ from: '/activities/$activityId' });
  const navigate = useNavigate();

  // Get the activity data from API
  const {
    data: activity,
    isLoading,
    error,
  } = useActivityControllerFindActivityById(params.activityId);

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Cargando actividad...</span>
      </div>
    );
  }

  // Show error state or redirect if not found
  if (error || !activity) {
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

  // Map API response to expected component structure
  const mappedActivity = {
    ...activity,
    subtitle: mappedActivity.category?.name || 'Sin categoría',
    date: new Date(mappedActivity.startDate).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    time: new Date(mappedActivity.startDate).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    price: '$0', // Will come from sellables
    participants: {
      current: 0, // Will be calculated from sellables
      total: 0,
    },
    participantsList: [], // Will come from orders/registrations
    estimatedRevenue: '$0',
    availability:
      mappedActivity.status === 'published' ? 'Disponible' : 'No disponible',
    requirements: mappedActivity.requiredItems || [],
    included: mappedActivity.includedItems || [],
  };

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

  const handleContactParticipant = (participantId: string) => {
    console.log('Contact participant:', participantId);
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
                {mappedActivity.title}
              </h1>
              <p className="text-sm text-muted-foreground">
                {mappedActivity.subtitle}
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
                {mappedActivity.status}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Image placeholder */}
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                <p className="text-muted-foreground text-sm">
                  Imagen de la experiencia
                </p>
              </div>

              {/* Activity details */}
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {mappedActivity.description}
                </p>

                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{mappedActivity.date}</span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{mappedActivity.time}</span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{mappedActivity.location}</span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span>{mappedActivity.price}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Participants */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Participantes ({mappedActivity.participants.current}/
                {mappedActivity.participants.total})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mappedActivity.participantsList.map((participant, index) => (
                  <div key={participant.id}>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="font-medium text-sm">
                          {participant.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {participant.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge
                          variant={
                            participant.status === 'confirmado'
                              ? 'default'
                              : 'secondary'
                          }
                          className={
                            participant.status === 'confirmado'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-orange-100 text-orange-800'
                          }
                        >
                          {participant.status}
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleContactParticipant(participant.id)
                          }
                        >
                          Contactar
                        </Button>
                      </div>
                    </div>
                    {index < mappedActivity.participantsList.length - 1 && (
                      <Separator className="mt-3" />
                    )}
                  </div>
                ))}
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
                  {mappedActivity.participants.current}/
                  {mappedActivity.participants.total}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Ingresos estimados
                </span>
                <span className="font-medium">
                  {mappedActivity.estimatedRevenue}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Disponibilidad
                </span>
                <span className="font-medium">
                  {mappedActivity.availability}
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
                {mappedActivity.requirements.map((requirement, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <Circle className="h-3 w-3 mt-1 text-muted-foreground flex-shrink-0" />
                    <span>{requirement}</span>
                  </li>
                ))}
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
                {mappedActivity.included.map((item, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <CheckCircle className="h-3 w-3 mt-1 text-green-600 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
