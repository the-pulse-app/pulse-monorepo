import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Button } from '../ui/button';
import { StatusBadge } from './StatusBadge';
import { Calendar, MapPin, Users } from 'lucide-react';

interface Activity {
  id: string;
  name: string;
  date: string;
  location: string;
  participants: {
    current: number;
    max: number;
  };
  status: 'llenandose' | 'activo' | 'pocas-inscripciones' | 'completado' | 'cancelado';
  category: 'todas' | 'carreras' | 'viajes' | 'actividades';
  metrics?: {
    totalParticipants: number;
    totalPurchased: number;
    revenue: number;
  };
}

interface ActivitiesTableProps {
  activities?: Activity[];
  onManageActivity?: (activityId: string) => void;
}

// Mock data for demonstration
const mockActivities: Activity[] = [
  {
    id: '1',
    name: 'Ironman 70.3 Buenos Aires',
    date: '15 Dic, 2025',
    location: 'Buenos Aires',
    participants: { current: 850, max: 1200 },
    status: 'llenandose',
    category: 'carreras'
  },
  {
    id: '2',
    name: 'Trail Running Patagonia',
    date: '10 Ene, 2026',
    location: 'El Calafate',
    participants: { current: 180, max: 250 },
    status: 'activo',
    category: 'carreras'
  },
  {
    id: '3',
    name: 'Viaje a Mendoza - Ciclismo de Montaña',
    date: '25 Nov - 5 Dic, 2025',
    location: 'Mendoza',
    participants: { current: 15, max: 25 },
    status: 'activo',
    category: 'viajes'
  },
  {
    id: '4',
    name: 'Curso de Escalada en Roca',
    date: '5 Nov, 2025',
    location: 'Córdoba',
    participants: { current: 8, max: 15 },
    status: 'pocas-inscripciones',
    category: 'actividades'
  }
];

export function ActivitiesTable({
  activities = mockActivities,
  onManageActivity
}: ActivitiesTableProps) {
  // For now, show all activities without filtering
  const filteredActivities = activities;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="h-5 w-5 text-muted-foreground" />
        <h2 className="text-lg font-semibold">Próximas Actividades</h2>
      </div>

      <div className="rounded-md border overflow-hidden">
        <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px]">Actividad</TableHead>
                  <TableHead className="hidden sm:table-cell">Fecha</TableHead>
                  <TableHead className="hidden md:table-cell">Ubicación</TableHead>
                  <TableHead className="hidden lg:table-cell">Participantes</TableHead>
                  <TableHead className="hidden xl:table-cell">Compras</TableHead>
                  <TableHead className="hidden xl:table-cell">Ingresos</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredActivities.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No hay actividades en esta categoría
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredActivities.map((activity) => (
                    <TableRow key={activity.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">
                        <div>
                          <div className="font-medium">{activity.name}</div>
                          {/* Mobile-only info */}
                          <div className="sm:hidden text-xs text-muted-foreground mt-1 space-y-1">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {activity.date}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {activity.location}
                            </div>
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {activity.metrics?.totalParticipants || activity.participants.current}/{activity.participants.max}
                            </div>
                            {activity.metrics && (
                              <>
                                <div className="text-xs text-muted-foreground">
                                  Compras: {activity.metrics.totalPurchased}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  Ingresos: {new Intl.NumberFormat('es-CO', {
                                    style: 'currency',
                                    currency: 'COP',
                                    minimumFractionDigits: 0,
                                  }).format(activity.metrics.revenue)}
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {activity.date}
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          {activity.location}
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          {activity.metrics?.totalParticipants || activity.participants.current}/{activity.participants.max}
                        </div>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <div className="text-sm">
                          {activity.metrics?.totalPurchased || 0}
                        </div>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <div className="text-sm font-medium">
                          {activity.metrics ?
                            new Intl.NumberFormat('es-CO', {
                              style: 'currency',
                              currency: 'COP',
                              minimumFractionDigits: 0,
                            }).format(activity.metrics.revenue)
                            : '$0'
                          }
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={activity.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onManageActivity?.(activity.id)}
                          className="text-xs"
                        >
                          Gestionar
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
    </div>
  );
}