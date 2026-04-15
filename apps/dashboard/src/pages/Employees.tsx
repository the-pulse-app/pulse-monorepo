import {
  getCompanyAdminControllerFindCurrentEmployerEmployeesQueryKey,
  getLedgerAdminControllerGetCompanyLedgerQueryKey,
  getUserAdminControllerSearchQueryKey,
  useCompanyAdminControllerAssignCurrentEmployerEmployee,
  useCompanyAdminControllerBulkCreateInvites,
  useCompanyAdminControllerCreateInvite,
  useCompanyAdminControllerResendInvite,
  useCompanyAdminControllerRevokeInvite,
  useUserAdminControllerSearch,
} from '@pulse/api-client/react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation } from '@tanstack/react-router';
import { useDeferredValue, useMemo, useState } from 'react';
import { ChevronDown, Search, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

import { PageHeader } from '@/components/PageHeader';
import { ProfileInviteDialog } from '@/components/ProfileInviteDialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  formatEntryDate,
  formatLedgerEntryAmount,
  formatLedgerEntryLabel,
} from '@/lib/employer-move';
import { useMoveProgramData } from '@/hooks/useMoveProgramData';
import { EmployeeAvatar, StatusBadge, SurfaceCard } from './shared';

export function Employees() {
  const location = useLocation();
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search.trim());
  const { employees, isAdmin, isPending } = useMoveProgramData();

  const assignEmployee =
    useCompanyAdminControllerAssignCurrentEmployerEmployee();
  const createInvite = useCompanyAdminControllerCreateInvite();
  const bulkCreateInvites = useCompanyAdminControllerBulkCreateInvites();
  const resendInvite = useCompanyAdminControllerResendInvite();
  const revokeInvite = useCompanyAdminControllerRevokeInvite();
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);

  const canSearch = deferredSearch.length >= 3;
  const searchQuery = useUserAdminControllerSearch(
    {
      query: deferredSearch,
      type: 'customer',
      limit: 12,
      page: 1,
    },
    {
      query: {
        enabled: canSearch && isAddOpen,
      },
    },
  );

  const availableProfiles = useMemo(
    () =>
      (searchQuery.data ?? []).filter(
        (profile) => !profile.companyId || !!profile.unassignedAt,
      ),
    [searchQuery.data],
  );

  async function refreshEmployerData() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey:
          getCompanyAdminControllerFindCurrentEmployerEmployeesQueryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: getLedgerAdminControllerGetCompanyLedgerQueryKey({}),
      }),
      queryClient.invalidateQueries({
        queryKey: getUserAdminControllerSearchQueryKey({
          query: deferredSearch,
          type: 'customer',
          limit: 12,
          page: 1,
        }),
      }),
    ]);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        pathname={location.pathname}
        actions={
          !isAdmin ? (
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddOpen(true)}
                className="rounded-full border-white/10 bg-transparent px-5 text-white hover:bg-white/5"
              >
                <Search className="mr-2 h-4 w-4" />
                Asignar existente
              </Button>
              <Button
                type="button"
                onClick={() => setIsInviteDialogOpen(true)}
                className="rounded-full bg-primary px-5 text-black hover:bg-primary/90"
              >
                <UserPlus className="mr-2 h-4 w-4" />
                Invitar empleado
              </Button>
            </div>
          ) : null
        }
      />

      <div className="space-y-4">
        <SurfaceCard className="rounded-[1.5rem]">
          <CardContent className="grid grid-cols-3 gap-4 p-5 sm:p-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
                Empleados activos
              </p>
              <p className="mt-3 text-3xl font-black text-white sm:text-4xl">
                {employees.length}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
                Saldo bajo
              </p>
              <p className="mt-3 text-3xl font-black text-amber-300 sm:text-4xl">
                {
                  employees.filter((employee) => employee.status === 'Low')
                    .length
                }
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
                En riesgo
              </p>
              <p className="mt-3 text-3xl font-black text-red-300 sm:text-4xl">
                {
                  employees.filter((employee) => employee.status === 'At risk')
                    .length
                }
              </p>
            </div>
          </CardContent>
        </SurfaceCard>

        {isPending ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <SurfaceCard key={index} className="rounded-[1.5rem]">
                <CardContent className="p-4">
                  <Skeleton className="h-20 w-full rounded-[1.2rem]" />
                </CardContent>
              </SurfaceCard>
            ))}
          </div>
        ) : employees.length ? (
          <div className="grid gap-4">
            {employees.map((employee) => (
              <Collapsible key={employee.id}>
                <SurfaceCard className="rounded-[1.5rem]">
                  <CardContent className="relative p-4 pr-16 sm:p-5 sm:pr-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-4 sm:min-w-0 sm:flex-1 sm:items-center">
                        <EmployeeAvatar
                          employee={employee}
                          className="h-14 w-14 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-base font-semibold text-white">
                                {employee.name}
                              </p>
                              <p className="truncate text-sm text-white/45">
                                {employee.email}
                              </p>
                              {employee.isInvitePending ? (
                                <p className="mt-1 truncate text-xs text-amber-300">
                                  Invitación pendiente
                                </p>
                              ) : null}
                              {isAdmin && employee.companyName ? (
                                <p className="mt-1 truncate text-xs text-white/35">
                                  {employee.companyName}
                                </p>
                              ) : null}
                            </div>
                            <div className="sm:shrink-0">
                              {employee.isInvitePending ? (
                                <div className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
                                  Pendiente
                                </div>
                              ) : (
                                <StatusBadge status={employee.status} />
                              )}
                            </div>
                          </div>

                          <div className="mt-3 flex flex-col gap-2 text-sm text-white/45 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
                            <span className="min-w-0">
                              {employee.lastActivity}
                              {employee.lastActivityAt
                                ? ` · ${formatEntryDate(employee.lastActivityAt)}`
                                : ''}
                            </span>
                            <span className="font-medium text-white/45">
                              {employee.balance} créditos disponibles
                            </span>
                          </div>
                        </div>
                      </div>

                      <CollapsibleTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-4 top-4 h-10 w-10 shrink-0 rounded-full bg-white/[0.06] text-white/70 hover:bg-white/[0.1] hover:text-white sm:static"
                        >
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </CollapsibleTrigger>
                    </div>

                    <CollapsibleContent className="mt-4 border-t border-white/10 pt-4">
                      {employee.isInvitePending ? (
                        <div className="flex flex-wrap gap-3">
                          <Button
                            type="button"
                            variant="outline"
                            className="border-white/10 bg-transparent text-white hover:bg-white/5"
                            disabled={resendInvite.isPending}
                            onClick={async () => {
                              try {
                                await resendInvite.mutateAsync({
                                  companyId: 'current',
                                  profileId: employee.id,
                                  params: { inviteType: 'employee' },
                                });
                                toast.success('Invitación reenviada');
                              } catch (error) {
                                toast.error(
                                  error instanceof Error
                                    ? error.message
                                    : 'No se pudo reenviar la invitación',
                                );
                              }
                            }}
                          >
                            Reenviar invitación
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            className="border-red-500/20 bg-red-500/10 text-red-200 hover:bg-red-500/15"
                            disabled={revokeInvite.isPending}
                            onClick={async () => {
                              try {
                                await revokeInvite.mutateAsync({
                                  companyId: 'current',
                                  profileId: employee.id,
                                  params: { inviteType: 'employee' },
                                });
                                await refreshEmployerData();
                                toast.success('Invitación revocada');
                              } catch (error) {
                                toast.error(
                                  error instanceof Error
                                    ? error.message
                                    : 'No se pudo revocar la invitación',
                                );
                              }
                            }}
                          >
                            Revocar
                          </Button>
                        </div>
                      ) : employee.history.length ? (
                        <div className="space-y-2">
                          {employee.history.map((entry) => (
                            <div
                              key={entry.id}
                              className="flex flex-col gap-2 rounded-[1rem] bg-white/[0.03] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-white">
                                  {formatLedgerEntryLabel(entry)}
                                </p>
                                <p className="text-xs text-white/45">
                                  {formatEntryDate(entry.createdAt)}
                                </p>
                              </div>
                              <p className="text-sm font-semibold text-white/70 sm:text-right">
                                {formatLedgerEntryAmount(entry, 'employee')}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-white/45">
                          Este empleado todavía no tiene movimientos en su
                          ledger.
                        </p>
                      )}
                    </CollapsibleContent>
                  </CardContent>
                </SurfaceCard>
              </Collapsible>
            ))}
          </div>
        ) : (
          <SurfaceCard className="rounded-[1.5rem]">
            <CardContent className="p-6 text-sm text-white/55">
              {isAdmin
                ? 'No hay empleados asignados a empresas todavía.'
                : 'No hay empleados asignados a esta empresa todavía.'}
            </CardContent>
          </SurfaceCard>
        )}
      </div>

      <ProfileInviteDialog
        open={!isAdmin && isInviteDialogOpen}
        onOpenChange={setIsInviteDialogOpen}
        title="Invitar empleados"
        description="Crea invitaciones por email o sube un CSV para esta empresa."
        sections={[
          {
            id: 'employee',
            title: 'Employees',
            description:
              'Crea un perfil customer pendiente con empresa y ledger reservados.',
            emailPlaceholder: 'persona@empresa.com',
            submitLabel: 'Enviar invitación',
            submitPending: createInvite.isPending,
            uploadPending: bulkCreateInvites.isPending,
            submitSuccessMessage: 'Invitación enviada',
            uploadSuccessMessage: 'CSV procesado',
            submitErrorMessage: 'No se pudo enviar la invitación',
            uploadErrorMessage: 'No se pudo procesar el CSV',
            onSubmit: async (payload) => {
              await createInvite.mutateAsync({
                companyId: 'current',
                data: {
                  ...payload,
                  inviteType: 'employee',
                },
              });
              await refreshEmployerData();
            },
            onUpload: async (file) => {
              const response = await bulkCreateInvites.mutateAsync({
                companyId: 'current',
                data: { file },
                params: { inviteType: 'employee' },
              });
              await refreshEmployerData();
              const failed = response.results.filter(
                (result) => result.outcome === 'failed',
              ).length;
              if (failed > 0) {
                toast.success(`CSV procesado con ${failed} fila(s) fallidas`);
                return;
              }
            },
          },
        ]}
      />

      <Dialog open={!isAdmin && isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-3xl rounded-[1.8rem] border-white/10 bg-[#0f0f0f] text-white">
          <DialogHeader>
            <DialogTitle>Agregar empleado</DialogTitle>
            <DialogDescription className="text-white/45">
              Busca perfiles customer existentes y asígnalos a la empresa
              actual.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="employee-profile-search">Buscar perfil</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                <Input
                  id="employee-profile-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="border-white/10 bg-white/5 pl-10 text-white"
                  placeholder="nombre o email"
                />
              </div>
            </div>

            {!canSearch ? (
              <div className="rounded-[1.2rem] bg-white/[0.03] p-4 text-sm text-white/45">
                Escribe al menos 3 caracteres para buscar perfiles.
              </div>
            ) : searchQuery.isPending ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton
                    key={index}
                    className="h-16 w-full rounded-[1rem]"
                  />
                ))}
              </div>
            ) : availableProfiles.length ? (
              <div className="space-y-3">
                {availableProfiles.map((profile) => (
                  <div
                    key={profile.profileId}
                    className="flex items-center gap-4 rounded-[1.2rem] bg-white/[0.03] px-4 py-3"
                  >
                    <EmployeeAvatar
                      employee={{
                        name: profile.name || profile.email,
                        avatar: profile.avatar ?? null,
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {profile.name || profile.email}
                      </p>
                      <p className="truncate text-xs text-white/45">
                        {profile.email}
                      </p>
                    </div>
                    <Button
                      type="button"
                      className="bg-primary text-black hover:bg-primary/90"
                      disabled={assignEmployee.isPending}
                      onClick={async () => {
                        try {
                          await assignEmployee.mutateAsync({
                            data: { profileId: profile.profileId },
                          });
                          await refreshEmployerData();
                          setIsAddOpen(false);
                          setSearch('');
                          toast.success('Empleado asignado');
                        } catch (error) {
                          toast.error(
                            error instanceof Error
                              ? error.message
                              : 'No se pudo asignar el empleado',
                          );
                        }
                      }}
                    >
                      Asignar
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[1.2rem] bg-white/[0.03] p-4 text-sm text-white/45">
                No se encontraron perfiles disponibles para esa búsqueda.
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
