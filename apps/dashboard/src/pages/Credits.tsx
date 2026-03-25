import {
  getCompanyAdminControllerFindCurrentEmployerEmployeesQueryKey,
  getLedgerAdminControllerGetCompanyLedgerQueryKey,
  useLedgerAdminControllerDistributeCompanyCredits,
} from '@pulse/api-client/react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { Flag, Search } from 'lucide-react';
import { toast } from 'sonner';

import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  formatEntryDate,
  formatLedgerEntryAmount,
  formatLedgerEntryLabel,
} from '@/lib/employer-move';
import { useMoveProgramData } from '@/hooks/useMoveProgramData';
import { EmployeeAvatar, SurfaceCard } from './shared';

export function Credits() {
  const location = useLocation();
  const queryClient = useQueryClient();
  const [showSendCreditsModal, setShowSendCreditsModal] = useState(false);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [selectedEmployees, setSelectedEmployees] = useState<
    Record<string, boolean>
  >({});
  const [creditAmounts, setCreditAmounts] = useState<Record<string, string>>(
    {},
  );
  const [groupMessage, setGroupMessage] = useState(
    'Créditos disponibles para usar este mes en experiencias Pulse MOVE.',
  );

  const { companyNamesById, employees, entries, isAdmin, isPending, ledger } =
    useMoveProgramData();
  const distributeCredits = useLedgerAdminControllerDistributeCompanyCredits();

  const distributedCredits = useMemo(
    () =>
      entries
        .filter((entry) => entry.type === 'grant')
        .reduce((total, entry) => total + entry.amount, 0),
    [entries],
  );

  const totalLoadedCredits = useMemo(
    () =>
      entries
        .filter((entry) => entry.type === 'funding')
        .reduce((total, entry) => total + entry.amount, 0),
    [entries],
  );

  const selectedCount = useMemo(
    () => employees.filter((employee) => selectedEmployees[employee.id]).length,
    [employees, selectedEmployees],
  );

  const selectedCreditsTotal = useMemo(
    () =>
      employees.reduce((total, employee) => {
        if (!selectedEmployees[employee.id]) return total;
        return total + Number(creditAmounts[employee.id] ?? 0);
      }, 0),
    [creditAmounts, employees, selectedEmployees],
  );

  const filteredEmployees = useMemo(() => {
    const query = employeeSearch.trim().toLowerCase();
    return employees.filter((employee) => {
      if (!query) return true;
      return (
        employee.name.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query)
      );
    });
  }, [employeeSearch, employees]);

  async function refreshCreditsData() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: getLedgerAdminControllerGetCompanyLedgerQueryKey({}),
      }),
      queryClient.invalidateQueries({
        queryKey:
          getCompanyAdminControllerFindCurrentEmployerEmployeesQueryKey(),
      }),
    ]);
  }

  return (
    <div className="space-y-6">
      <PageHeader pathname={location.pathname} />

      <div className="space-y-8">
        <SurfaceCard className="max-w-[860px]">
          <CardContent className="space-y-5 p-6">
            <div>
              <p className="text-sm font-medium text-white/60">
                Créditos disponibles
              </p>
              <div className="mt-3 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between xl:gap-10">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:gap-10">
                  <div className="flex items-end gap-3">
                    <p className="text-7xl font-black tracking-tight text-white">
                      {ledger?.balance ?? 0}
                    </p>
                    <p className="pb-3 text-xl font-semibold text-white/45">
                      Créditos
                    </p>
                  </div>

                  <div className="pb-2">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#8FDAFF]/70">
                      Créditos distribuidos
                    </p>
                    <div className="mt-1.5 flex items-end gap-2">
                      <p className="text-3xl font-semibold text-[#8FDAFF]">
                        {distributedCredits}
                      </p>
                      <p className="pb-1 text-xs font-medium text-[#8FDAFF]/60">
                        acumulados
                      </p>
                    </div>
                  </div>
                </div>
                {isAdmin ? (
                  <div className="rounded-[1.1rem] border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/55">
                    Vista global admin
                  </div>
                ) : (
                  <Button
                    type="button"
                    onClick={() => setShowSendCreditsModal(true)}
                    className="h-12 rounded-[1.1rem] bg-primary px-6 text-sm font-bold text-black hover:bg-primary/90"
                  >
                    Enviar créditos
                  </Button>
                )}
              </div>
              <p className="mt-4 max-w-[560px] text-sm text-white/45">
                {isAdmin
                  ? `Saldo agregado de todos los programas MOVE. Total cargado: ${totalLoadedCredits} créditos.`
                  : 'Saldo actual del ledger de la empresa listo para distribuir.'}
              </p>
            </div>
          </CardContent>
        </SurfaceCard>

        <SurfaceCard>
          <CardContent className="p-6">
            <div>
              <p className="text-sm font-semibold text-white">
                Historial de movimientos
              </p>
              <p className="text-xs text-white/45">
                {isAdmin
                  ? 'Ledger agregado de todas las empresas'
                  : 'Ledger completo de la empresa'}
              </p>
            </div>

            <div className="mt-5 space-y-2">
              {isPending ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-16 rounded-[1.4rem] bg-white/[0.03]"
                  />
                ))
              ) : entries.length ? (
                entries.map((entry) => {
                  const amount = formatLedgerEntryAmount(entry, 'company');
                  const isPositive = amount.startsWith('+');
                  const companyLabel = entry.companyId
                    ? (companyNamesById[entry.companyId] ?? 'Empresa')
                    : 'Empresa';
                  return (
                    <div
                      key={entry.id}
                      className="flex items-center gap-4 rounded-[1.4rem] bg-white/[0.03] p-4"
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${
                          isPositive
                            ? 'bg-primary/10 text-primary'
                            : 'bg-sky-500/10 text-sky-400'
                        }`}
                      >
                        <Flag className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                          {formatLedgerEntryLabel(entry)}
                        </p>
                        <p className="truncate text-xs text-white/45">
                          {isAdmin ? `${companyLabel} · ` : ''}
                          {entry.profileId
                            ? `Perfil ${entry.profileId} · `
                            : ''}
                          {formatEntryDate(entry.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-sm font-semibold ${
                            isPositive ? 'text-primary' : 'text-white'
                          }`}
                        >
                          {amount}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-white/45">
                  {isAdmin
                    ? 'No hay movimientos registrados en los ledgers de empresas.'
                    : 'No hay movimientos registrados en el ledger de la empresa.'}
                </p>
              )}
            </div>
          </CardContent>
        </SurfaceCard>
      </div>

      <Dialog
        open={!isAdmin && showSendCreditsModal}
        onOpenChange={setShowSendCreditsModal}
      >
        <DialogContent className="max-w-3xl rounded-[1.8rem] border-white/10 bg-[#0f0f0f] p-0 text-white shadow-[0_30px_120px_rgba(0,0,0,0.4)]">
          <div className="p-6">
            <DialogHeader className="pr-10 text-left">
              <DialogTitle className="text-lg font-semibold text-white">
                Enviar créditos
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm text-white/45">
                Definí cantidad por colaborador y un mensaje para el grupo.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="space-y-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                  <Input
                    type="text"
                    value={employeeSearch}
                    onChange={(event) => setEmployeeSearch(event.target.value)}
                    placeholder="Buscar por nombre o email"
                    className="h-11 rounded-[1rem] border-white/10 bg-white/[0.03] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/25 focus-visible:ring-primary"
                  />
                </div>

                <div className="max-h-[360px] space-y-3 overflow-y-auto pr-1">
                  {filteredEmployees.map((employee) => {
                    const isSelected = selectedEmployees[employee.id];

                    return (
                      <div
                        key={employee.id}
                        className="rounded-[1.2rem] bg-white/[0.03] px-4 py-3"
                      >
                        <div className="flex items-center gap-4">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={(checked) =>
                              setSelectedEmployees((current) => ({
                                ...current,
                                [employee.id]: checked === true,
                              }))
                            }
                            className="border-white/20 data-[state=checked]:border-primary"
                          />
                          <EmployeeAvatar employee={employee} />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-white">
                              {employee.name}
                            </p>
                            <p className="text-xs text-white/45">
                              {employee.email}
                            </p>
                          </div>
                          {isSelected ? (
                            <div className="w-24">
                              <p className="mb-1 text-[10px] uppercase tracking-[0.16em] text-white/35">
                                Créditos
                              </p>
                              <Input
                                type="number"
                                min="0"
                                value={creditAmounts[employee.id] ?? ''}
                                onChange={(event) =>
                                  setCreditAmounts((current) => ({
                                    ...current,
                                    [employee.id]: event.target.value,
                                  }))
                                }
                                className="h-10 rounded-xl border-white/10 bg-black/30 text-sm font-semibold text-white focus-visible:ring-primary"
                              />
                            </div>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-[1.4rem] bg-white/[0.03] p-4">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-white/35">
                    Resumen de envío
                  </p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                    <div className="rounded-[1rem] bg-black/30 p-4">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-white/35">
                        Destinatarios
                      </p>
                      <p className="mt-2 text-2xl font-bold text-white">
                        {selectedCount}
                      </p>
                    </div>
                    <div className="rounded-[1rem] bg-black/30 p-4">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-white/35">
                        Créditos totales
                      </p>
                      <p className="mt-2 text-2xl font-bold text-[#8FDAFF]">
                        {selectedCreditsTotal}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[1.4rem] bg-white/[0.03] p-4">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-white/35">
                    Mensaje
                  </p>
                  <Textarea
                    value={groupMessage}
                    onChange={(event) => setGroupMessage(event.target.value)}
                    rows={7}
                    className="mt-3 resize-none rounded-[1rem] border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-white/25 focus-visible:ring-primary"
                  />
                </div>

                <Button
                  type="button"
                  disabled={
                    distributeCredits.isPending ||
                    selectedCount === 0 ||
                    selectedCreditsTotal <= 0
                  }
                  onClick={async () => {
                    const recipients = employees
                      .filter((employee) => selectedEmployees[employee.id])
                      .map((employee) => ({
                        profileId: employee.id,
                        amount: Number(creditAmounts[employee.id] ?? 0),
                      }))
                      .filter((recipient) => recipient.amount > 0);

                    if (!recipients.length) {
                      toast.error(
                        'Selecciona al menos un empleado con créditos válidos',
                      );
                      return;
                    }

                    try {
                      await distributeCredits.mutateAsync({
                        data: {
                          recipients,
                          message: groupMessage.trim() || undefined,
                        },
                      });
                      await refreshCreditsData();
                      setShowSendCreditsModal(false);
                      setSelectedEmployees({});
                      setCreditAmounts({});
                      toast.success('Créditos enviados');
                    } catch (error) {
                      toast.error(
                        error instanceof Error
                          ? error.message
                          : 'No se pudo enviar los créditos',
                      );
                    }
                  }}
                  className="w-full rounded-[1.2rem] bg-primary px-5 py-3 text-sm font-bold text-black hover:bg-primary/90"
                >
                  {distributeCredits.isPending
                    ? 'Enviando...'
                    : 'Confirmar envío'}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
