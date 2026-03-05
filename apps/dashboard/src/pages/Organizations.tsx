import { useOrganizationControllerFindAll } from '@pulse/api-client/react';
import { useProfileAdminControllerGetMyProfile } from '@pulse/api-client/react';
import { Button } from '@/components/ui/button';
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
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { useState } from 'react';

export function Organizations() {
  const navigate = useNavigate();
  const { data: profileData, isPending: profilePending } =
    useProfileAdminControllerGetMyProfile();
  const [startingOrganizerId, setStartingOrganizerId] = useState<string | null>(
    null,
  );
  const { startImpersonation, impersonatedOrganizerId } = useImpersonation();
  const { data, isPending, error, refetch } =
    useOrganizationControllerFindAll();

  if (profilePending) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Organizaciones</h1>
        <p className="text-sm text-muted-foreground">Validando permisos...</p>
      </div>
    );
  }

  if (profileData?.type !== 'admin') {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Organizaciones</h1>
        <p className="text-sm text-red-500">
          Tu usuario no tiene perfil admin. La impersonación requiere un perfil
          `admin` activo en backend.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Organizaciones</h1>
        <p className="text-sm text-red-500">
          No se pudieron cargar las organizaciones.
        </p>
        <Button onClick={() => refetch()}>Reintentar</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Organizaciones</h1>
        <p className="text-sm text-muted-foreground">
          Selecciona una organización para impersonar su contexto.
        </p>
      </div>

      <div className="rounded-md border">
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
            {isPending ? (
              <TableRow>
                <TableCell colSpan={5}>Cargando organizaciones...</TableCell>
              </TableRow>
            ) : data?.length ? (
              data.map((organization) => {
                const isCurrent =
                  impersonatedOrganizerId === organization.ownerId;
                return (
                  <TableRow key={organization.id}>
                    <TableCell className="font-medium">
                      {organization.name}
                    </TableCell>
                    <TableCell>{organization.ownerId}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{organization.status}</Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(organization.createdAt).toLocaleString('es-AR')}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant={isCurrent ? 'secondary' : 'default'}
                        disabled={startingOrganizerId === organization.ownerId}
                        onClick={async () => {
                          setStartingOrganizerId(organization.ownerId);
                          try {
                            await startImpersonation(
                              organization.ownerId,
                              organization.name,
                            );
                            await navigate({ to: '/' });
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
              })
            ) : (
              <TableRow>
                <TableCell colSpan={5}>
                  No hay organizaciones disponibles.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
