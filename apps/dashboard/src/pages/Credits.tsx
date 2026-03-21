import { useMemo, useState } from 'react';
import { useLocation } from '@tanstack/react-router';
import { Flag, Plus, Search } from 'lucide-react';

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
import { company, employeeCredits, transactions } from '@/lib/move';
import { EmployeeAvatar, SurfaceCard } from './shared';

const defaultSelectedEmployees: Record<string, boolean> = {
  'Micaela Perez': true,
  'Agustina Rios': true,
  'Valentin Sosa': false,
  'Bruno Funes': false,
};

const defaultCreditAmounts: Record<string, string> = {
  'Micaela Perez': '24',
  'Agustina Rios': '18',
  'Valentin Sosa': '12',
  'Bruno Funes': '10',
};

export function Credits() {
  const location = useLocation();
  const [showSendCreditsModal, setShowSendCreditsModal] = useState(false);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [selectedEmployees, setSelectedEmployees] = useState<
    Record<string, boolean>
  >(defaultSelectedEmployees);
  const [creditAmounts, setCreditAmounts] =
    useState<Record<string, string>>(defaultCreditAmounts);
  const [groupMessage, setGroupMessage] = useState(
    'Créditos disponibles para usar este mes en experiencias Pulse MOVE.',
  );

  const selectedCount = useMemo(
    () =>
      employeeCredits.filter((employee) => selectedEmployees[employee.name])
        .length,
    [selectedEmployees],
  );

  const selectedCreditsTotal = useMemo(
    () =>
      employeeCredits.reduce((total, employee) => {
        if (!selectedEmployees[employee.name]) return total;
        return total + Number(creditAmounts[employee.name] ?? 0);
      }, 0),
    [creditAmounts, selectedEmployees],
  );

  const filteredEmployees = useMemo(() => {
    const query = employeeSearch.trim().toLowerCase();
    return employeeCredits.filter((employee) => {
      if (!query) return true;
      return (
        employee.name.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query)
      );
    });
  }, [employeeSearch]);

  return (
    <div className="space-y-6">
      <PageHeader pathname={location.pathname} />

      <div className="space-y-8">
        <div className="grid gap-6 xl:grid-cols-[0.72fr_1.28fr]">
          <SurfaceCard>
            <CardContent className="p-6">
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
                Créditos disponibles
              </p>
              <div className="mt-4 flex items-end gap-3">
                <p className="text-6xl font-black tracking-tight text-white">
                  {company.availableTickets}
                </p>
                <p className="pb-2 text-base font-medium text-white/45">
                  Créditos
                </p>
              </div>
              <p className="mt-3 text-sm text-white/45">
                Saldo actual listo para distribuir a colaboradores y equipos.
              </p>
            </CardContent>
          </SurfaceCard>

          <SurfaceCard>
            <CardContent className="p-6">
              <div>
                <p className="text-sm font-semibold text-white">
                  Enviar Créditos
                </p>
                <p className="text-xs text-white/45">
                  Simulación de asignación desde el pool disponible
                </p>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-[1fr_1fr_auto]">
                <div className="rounded-[1.2rem] bg-black/30 px-4 py-3">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-white/35">
                    Destinatarios
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {selectedCount} colaboradores seleccionados
                  </p>
                </div>
                <div className="rounded-[1.2rem] bg-black/30 px-4 py-3">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-white/35">
                    Créditos a enviar
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#8FDAFF]">
                    {selectedCreditsTotal} Créditos
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => setShowSendCreditsModal(true)}
                  className="h-auto rounded-[1.2rem] bg-primary px-5 py-3 text-sm font-bold text-black hover:bg-primary/90"
                >
                  Enviar
                </Button>
              </div>
            </CardContent>
          </SurfaceCard>
        </div>

        <SurfaceCard>
          <CardContent className="p-6">
            <div>
              <p className="text-sm font-semibold text-white">
                Historial de movimientos
              </p>
              <p className="text-xs text-white/45">
                Cargas, canjes y retornos del pool de Créditos
              </p>
            </div>

            <div className="mt-5 space-y-2">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center gap-4 rounded-[1.4rem] bg-white/[0.03] p-4"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      transaction.kind === 'Carga'
                        ? 'bg-primary/10 text-primary'
                        : transaction.kind === 'Canje'
                          ? 'bg-sky-500/10 text-sky-400'
                          : 'bg-emerald-500/10 text-emerald-400'
                    }`}
                  >
                    <Flag className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {transaction.label}
                    </p>
                    <p className="truncate text-xs text-white/45">
                      {transaction.kind} · {transaction.date} ·{' '}
                      {transaction.status}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-semibold ${
                        transaction.kind === 'Retorno'
                          ? 'text-emerald-400'
                          : transaction.kind === 'Carga'
                            ? 'text-primary'
                            : 'text-white'
                      }`}
                    >
                      {transaction.amount}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </SurfaceCard>
      </div>

      <Dialog
        open={showSendCreditsModal}
        onOpenChange={setShowSendCreditsModal}
      >
        <DialogContent className="max-w-3xl rounded-[1.8rem] border-white/10 bg-[#0f0f0f] p-0 text-white shadow-[0_30px_120px_rgba(0,0,0,0.4)]">
          <div className="p-6">
            <DialogHeader className="pr-10 text-left">
              <DialogTitle className="text-lg font-semibold text-white">
                Enviar Créditos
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
                    const isSelected = selectedEmployees[employee.name];

                    return (
                      <div
                        key={employee.name}
                        className="rounded-[1.2rem] bg-white/[0.03] px-4 py-3"
                      >
                        <div className="flex items-center gap-4">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={(checked) =>
                              setSelectedEmployees((current) => ({
                                ...current,
                                [employee.name]: checked === true,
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
                              {employee.team} · {employee.email}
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
                                value={creditAmounts[employee.name] ?? ''}
                                onChange={(event) =>
                                  setCreditAmounts((current) => ({
                                    ...current,
                                    [employee.name]: event.target.value,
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

                <div className="rounded-[1.4rem] bg-white/[0.03] p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Plus className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Mock operativo
                      </p>
                      <p className="mt-1 text-xs text-white/45">
                        Esta pantalla mantiene el flujo demo mientras migramos
                        la UI a componentes del dashboard.
                      </p>
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={() => setShowSendCreditsModal(false)}
                  className="w-full rounded-[1.2rem] bg-primary px-5 py-3 text-sm font-bold text-black hover:bg-primary/90"
                >
                  Confirmar envío
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
