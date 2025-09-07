import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  MapPin,
  Calendar as CalendarIcon,
  Users,
  Star,
  Plus,
  Search,
  MoreHorizontal,
  Expand,
} from 'lucide-react';
import { ActivityForm } from '@/components/ActivityForm';
import { useActivityControllerFindActivities } from '@pulse/api-client/react';
import { getPulseAPI } from '@pulse/api-client';

export function Activities() {
  const navigate = useNavigate();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);

    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  const activitiesQuery = useActivityControllerFindActivities();

  useEffect(() => {
    if (activitiesQuery.data) {
      console.log('Activities data:', activitiesQuery.data);
    }
  }, [activitiesQuery.data]);

  const handleCreateClick = () => {
    if (isMobile) {
      navigate({ to: '/activities/new' });
    } else {
      setIsPopoverOpen(true);
    }
  };

  const handleExpandClick = () => {
    setIsPopoverOpen(false);
    navigate({ to: '/activities/new' });
  };

  const handleFormSubmit = (data: any) => {
    console.log('Activity created:', data);
    // Here you would typically send the data to your API
    setIsPopoverOpen(false);
  };

  const handleFormCancel = () => {
    setIsPopoverOpen(false);
  };

  const activities = [
    {
      id: 1,
      title: 'Ironman 70.3 Buenos Aires',
      category: 'Triatlón',
      status: 'Activa',
      price: '$1.350.000',
      location: 'Buenos Aires',
      date: '15 Abr, 2024',
      participants: '850/1200',
      rating: 4.8,
      image:
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=200&fit=crop&crop=center',
    },
    {
      id: 2,
      title: 'Maratón de Mendoza',
      category: 'Running',
      status: 'Próxima',
      price: '$850.000',
      location: 'Mendoza',
      date: '22 May, 2024',
      participants: '450/800',
      rating: 4.6,
      image:
        'https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=400&h=200&fit=crop&crop=center',
    },
    {
      id: 3,
      title: 'Ciclismo de Montaña Bariloche',
      category: 'Ciclismo',
      status: 'Activa',
      price: '$650.000',
      location: 'Bariloche',
      date: '8 Jun, 2024',
      participants: '200/300',
      rating: 4.9,
      image:
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=200&fit=crop&crop=center',
    },
  ];

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Actividades</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestiona tus actividades
          </p>
        </div>
        {isMobile ? (
          <Button onClick={handleCreateClick}>
            <Plus className="h-4 w-4 mr-2" />
            Crear Actividad
          </Button>
        ) : (
          <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
            <PopoverTrigger asChild>
              <Button onClick={handleCreateClick}>
                <Plus className="h-4 w-4 mr-2" />
                Crear Actividad
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-[95vw] max-w-[600px] p-0 max-h-[90vh] overflow-y-auto"
              side="bottom"
              align="end"
            >
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 z-10"
                  onClick={handleExpandClick}
                >
                  <Expand className="h-4 w-4" />
                </Button>
                <ActivityForm
                  onSubmit={handleFormSubmit}
                  onCancel={handleFormCancel}
                />
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
      {/* Search and Filter */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input placeholder="Buscar carrera..." className="pl-10" />
        </div>
        <Select defaultValue="all">
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Todos los Estados" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los Estados</SelectItem>
            <SelectItem value="active">Activa</SelectItem>
            <SelectItem value="upcoming">Próxima</SelectItem>
            <SelectItem value="draft">Borrador</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {/* Activity Cards */}
      <div className="grid grid-cols-1  lg:grid-cols-2 xl:grid-cols-4 gap-4 max-w-[100em] mx-auto">
        {activities.map((activity) => (
          <Card key={activity.id} className="overflow-hidden">
            <CardContent className="p-0">
              {/* Image with overlay */}
              <div className="relative h-48 bg-muted">
                <img
                  src={activity.image}
                  alt={activity.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  <Badge variant="secondary">{activity.category}</Badge>
                </div>
                <div className="absolute top-3 right-3">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                  <h3 className="text-white font-semibold text-lg leading-tight">
                    {activity.title}
                  </h3>
                </div>
              </div>

              {/* Card Content */}
              <div className="p-4 space-y-3">
                {/* Status and Price */}
                <div className="flex items-center justify-between">
                  <Badge
                    variant={
                      activity.status === 'Activa' ? 'default' : 'secondary'
                    }
                  >
                    {activity.status}
                  </Badge>
                  <span className="text-xl font-bold">{activity.price}</span>
                </div>

                {/* Location */}
                <div className="flex items-center text-muted-foreground">
                  <MapPin className="h-4 w-4 mr-2" />
                  <span className="text-sm">{activity.location}</span>
                </div>

                {/* Date */}
                <div className="flex items-center text-muted-foreground">
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  <span className="text-sm">{activity.date}</span>
                </div>

                {/* Participants */}
                <div className="flex items-center text-muted-foreground">
                  <Users className="h-4 w-4 mr-2" />
                  <span className="text-sm">
                    {activity.participants} participantes
                  </span>
                </div>

                {/* Rating */}
                <div className="flex items-center text-muted-foreground">
                  <Star className="h-4 w-4 mr-2" />
                  <span className="text-sm">{activity.rating} valoración</span>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() =>
                      navigate({ to: `/activities/${activity.id}` })
                    }
                  >
                    Ver Detalles
                  </Button>
                  <Button className="flex-1">Gestionar</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
