import { useOrganizationControllerFindAll } from '@pulse/api-client/react';
import { useProfileAdminControllerGetMyProfile } from '@pulse/api-client/react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useImpersonation } from '@/contexts/ImpersonationContext';
import { toast } from 'sonner';
import { useState } from 'react';

function getOrganizationStatusMeta(status: string) {
  switch (status) {
    case 'active':
      return {
        label: 'Activa',
        className: 'bg-green-100 text-green-800',
      };
    case 'inactive':
      return {
        label: 'Inactiva',
        className: 'bg-slate-200 text-slate-800',
      };
    case 'pending':
      return {
        label: 'Pendiente',
        className: 'bg-yellow-100 text-yellow-800',
      };
    case 'deleted':
      return {
        label: 'Eliminada',
        className: 'bg-red-100 text-red-800',
      };
    default:
      return {
        label: status,
        className: 'bg-slate-200 text-slate-800',
      };
  }
}

export function Organizations() {
  const { data: profileData, isPending: profilePending } =
    useProfileAdminControllerGetMyProfile();
  const [startingOrganizerId, setStartingOrganizerId] = useState<string | null>(
    null,
  );
  const { startImpersonation, impersonatedOrganizerId } = useImpersonation();
  const { data, isPending, error } = useOrganizationControllerFindAll();

  if (profilePending) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Organizaciones"
          description="Validando permisos..."
        />
      </div>
    );
  }

  if (profileData?.type !== 'admin') {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Organizaciones"
          description="Tu usuario no tiene perfil admin. La impersonación requiere un perfil admin activo en backend."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Organizaciones"
          description="No se pudieron cargar las organizaciones."
        />
        <Button onClick={() => window.location.reload()}>Reintentar</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Organizaciones"
        description="Selecciona una organización para impersonar su contexto."
      />

      <Card>
        <CardContent className="pt-6">
          {isPending ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : data?.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Owner ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Creada</TableHead>
                  <TableHead className="text-right">Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((organization) => {
                  const isCurrent =
                    impersonatedOrganizerId === organization.ownerId;
                  return (
                    <TableRow key={organization.id}>
                      <TableCell className="font-medium">
                        {organization.name}
                      </TableCell>
                      <TableCell>{organization.ownerId}</TableCell>
                      <TableCell>
                        {(() => {
                          const meta = getOrganizationStatusMeta(
                            organization.status,
                          );
                          return (
                            <Badge className={meta.className}>
                              {meta.label}
                            </Badge>
                          );
                        })()}
                      </TableCell>
                      <TableCell>
                        {new Date(organization.createdAt).toLocaleString(
                          'es-AR',
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant={isCurrent ? 'secondary' : 'default'}
                          disabled={
                            startingOrganizerId === organization.ownerId
                          }
                          onClick={async () => {
                            setStartingOrganizerId(organization.ownerId);
                            try {
                              await startImpersonation(
                                organization.ownerId,
                                organization.name,
                              );
                            } catch (error) {
                              const message =
                                error instanceof Error
                                  ? error.message
                                  : 'No se pudo iniciar impersonación';
                              toast.error(message);
                            } finally {
                              setStartingOrganizerId(null);
                            }
                          }}
                        >
                          {isCurrent
                            ? 'Activo'
                            : startingOrganizerId === organization.ownerId
                              ? 'Iniciando...'
                              : 'Login as'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No hay organizaciones disponibles.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
