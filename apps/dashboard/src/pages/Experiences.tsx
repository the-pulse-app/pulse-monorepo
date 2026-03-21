import { useMemo, useState } from 'react';
import { useLocation } from '@tanstack/react-router';
import { Search } from 'lucide-react';

import { PageHeader } from '@/components/PageHeader';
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
import { Textarea } from '@/components/ui/textarea';
import { employeeCredits, experiences, type Experience } from '@/lib/move';
import { EmployeeAvatar, SurfaceCard } from './shared';

const defaultSelectedTicketEmployees: Record<string, boolean> = {
  'Micaela Perez': false,
  'Agustina Rios': false,
  'Valentin Sosa': false,
  'Bruno Funes': false,
};

export function Experiences() {
  const location = useLocation();
  const [selectedExperience, setSelectedExperience] =
    useState<Experience | null>(null);
  const [ticketEmployeeSearch, setTicketEmployeeSearch] = useState('');
  const [selectedTicketEmployees, setSelectedTicketEmployees] = useState<
    Record<string, boolean>
  >(defaultSelectedTicketEmployees);
  const [ticketMessage, setTicketMessage] = useState('');

  const selectedTicketCount = useMemo(
    () =>
      employeeCredits.filter(
        (employee) => selectedTicketEmployees[employee.name],
      ).length,
    [selectedTicketEmployees],
  );

  const ticketCreditsTotal = selectedExperience
    ? selectedExperience.credits * selectedTicketCount
    : 0;

  const availableTicketEmployees = useMemo(() => {
    const query = ticketEmployeeSearch.trim().toLowerCase();
    return employeeCredits.filter((employee) => {
      if (selectedTicketEmployees[employee.name]) return false;
      if (!query) return false;
      return (
        employee.name.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query)
      );
    });
  }, [selectedTicketEmployees, ticketEmployeeSearch]);

  const openExperienceModal = (experience: Experience) => {
    setSelectedExperience(experience);
    setTicketEmployeeSearch('');
    setSelectedTicketEmployees({ ...defaultSelectedTicketEmployees });
    setTicketMessage('');
  };

  return (
    <div className="space-y-6">
      <PageHeader pathname={location.pathname} />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {experiences.map((experience) => (
          <button
            key={experience.id}
            type="button"
            onClick={() => openExperienceModal(experience)}
            className="group overflow-hidden rounded-[1.6rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02)),#0d0d0d] text-left transition-all hover:-translate-y-1 hover:border-primary/30"
          >
            <div className="relative aspect-[16/9] overflow-hidden">
              <img
                src={experience.image}
                alt={experience.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/50 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                {experience.badge}
              </span>
            </div>

            <div className="p-5">
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-white">{experience.name}</h3>
                  <p className="mt-1 text-xs text-white/45">
                    {experience.location}
                  </p>
                </div>
                <span className="text-xs text-white/45">
                  {experience.nextWindow}
                </span>
              </div>

              <div className="flex items-end justify-between gap-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary">
                  {experience.credits} créditos por ticket
                </p>
                <p className="text-[11px] font-medium text-white/45">
                  {experience.available} cupos
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>

      <Dialog
        open={!!selectedExperience}
        onOpenChange={(open) => !open && setSelectedExperience(null)}
      >
        <DialogContent className="max-w-3xl rounded-[1.8rem] border-white/10 bg-[#0f0f0f] p-0 text-white shadow-[0_30px_120px_rgba(0,0,0,0.4)]">
          {selectedExperience ? (
            <div className="p-6">
              <DialogHeader className="pr-10 text-left">
                <DialogTitle className="text-lg font-semibold text-white">
                  Enviar ticket
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-white/45">
                  Asigná esta experiencia a colaboradores individuales.
                </DialogDescription>
              </DialogHeader>

              <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                <div className="space-y-5">
                  <div className="overflow-hidden rounded-[1.3rem] border border-white/10 bg-white/[0.03]">
                    <div className="relative h-36 overflow-hidden">
                      <img
                        src={selectedExperience.image}
                        alt={selectedExperience.name}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/50 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                        {selectedExperience.badge}
                      </span>
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <p className="text-base font-semibold text-white">
                          {selectedExperience.name}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs text-white/55">
                          <span>{selectedExperience.location}</span>
                          <span>•</span>
                          <span>{selectedExperience.nextWindow}</span>
                          <span>•</span>
                          <span>{selectedExperience.credits} Créditos</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-white/35">
                      Agregar personas
                    </p>
                    <div className="mt-3 space-y-3">
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                        <Input
                          type="text"
                          name="move-employee-search"
                          value={ticketEmployeeSearch}
                          onChange={(event) =>
                            setTicketEmployeeSearch(event.target.value)
                          }
                          autoComplete="new-password"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          data-form-type="other"
                          data-lpignore="true"
                          placeholder="Buscar por nombre o email"
                          className="h-11 rounded-[1rem] border-white/10 bg-white/[0.03] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/25 focus-visible:ring-primary"
                        />
                        {ticketEmployeeSearch.trim() !== '' ? (
                          <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-20 overflow-hidden rounded-[1rem] border border-white/10 bg-[#121212] shadow-[0_18px_48px_rgba(0,0,0,0.38)]">
                            <div className="max-h-52 overflow-y-auto p-2">
                              {availableTicketEmployees.length > 0 ? (
                                <div className="space-y-1">
                                  {availableTicketEmployees.map((employee) => (
                                    <button
                                      key={employee.name}
                                      type="button"
                                      onClick={() => {
                                        setSelectedTicketEmployees(
                                          (current) => ({
                                            ...current,
                                            [employee.name]: true,
                                          }),
                                        );
                                        setTicketEmployeeSearch('');
                                      }}
                                      className="flex w-full items-center gap-3 rounded-[0.9rem] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.06]"
                                    >
                                      <EmployeeAvatar
                                        employee={employee}
                                        className="h-9 w-9"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-white">
                                          {employee.name}
                                        </p>
                                        <p className="truncate text-xs text-white/35">
                                          {employee.email}
                                        </p>
                                      </div>
                                      <span className="text-[10px] uppercase tracking-[0.16em] text-white/30">
                                        {employee.team}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              ) : (
                                <p className="px-3 py-2 text-sm text-white/35">
                                  No hay colaboradores para ese criterio.
                                </p>
                              )}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {employeeCredits
                      .filter(
                        (employee) => selectedTicketEmployees[employee.name],
                      )
                      .map((employee) => (
                        <div
                          key={employee.name}
                          className="flex items-center gap-4 rounded-[1.2rem] bg-white/[0.03] px-4 py-3"
                        >
                          <EmployeeAvatar employee={employee} />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-white">
                              {employee.name}
                            </p>
                            <p className="text-xs text-white/45">
                              {employee.team} · {employee.email}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-white">
                              1 ticket
                            </p>
                            <p className="text-[10px] uppercase tracking-[0.16em] text-white/35">
                              Individual
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setSelectedTicketEmployees((current) => ({
                                ...current,
                                [employee.name]: false,
                              }))
                            }
                            aria-label={`Quitar a ${employee.name}`}
                            className="h-9 w-9 rounded-full bg-white/[0.06] text-white/45 hover:bg-white/[0.1] hover:text-white"
                          >
                            ×
                          </Button>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <SurfaceCard className="rounded-[1.4rem] border-0 bg-white/[0.03]">
                    <CardContent className="p-4">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-white/35">
                        Dejá un mensaje
                      </p>
                      <Textarea
                        value={ticketMessage}
                        onChange={(event) =>
                          setTicketMessage(event.target.value)
                        }
                        rows={7}
                        placeholder="Escribí un mensaje para acompañar el ticket"
                        className="mt-3 resize-none rounded-[1rem] border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-white/25 focus-visible:ring-primary"
                      />
                    </CardContent>
                  </SurfaceCard>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                    <SurfaceCard className="rounded-[1.4rem] border-0 bg-white/[0.03]">
                      <CardContent className="p-4">
                        <p className="text-[11px] uppercase tracking-[0.18em] text-white/35">
                          Tickets a enviar
                        </p>
                        <div className="mt-3 flex items-end gap-3">
                          <p className="text-3xl font-bold text-white">
                            {selectedTicketCount}
                          </p>
                          <p className="pb-1 text-sm text-white/45">
                            tickets individuales
                          </p>
                        </div>
                      </CardContent>
                    </SurfaceCard>

                    <SurfaceCard className="rounded-[1.4rem] border-0 bg-white/[0.03]">
                      <CardContent className="p-4">
                        <p className="text-[11px] uppercase tracking-[0.18em] text-white/35">
                          Créditos comprometidos
                        </p>
                        <div className="mt-3 flex items-end gap-3">
                          <p className="text-3xl font-bold text-white">
                            {ticketCreditsTotal}
                          </p>
                          <p className="pb-1 text-sm text-white/45">
                            Créditos totales
                          </p>
                        </div>
                      </CardContent>
                    </SurfaceCard>
                  </div>

                  <Button
                    type="button"
                    onClick={() => setSelectedExperience(null)}
                    className="w-full rounded-[1.2rem] bg-primary px-5 py-3 text-sm font-bold text-black hover:bg-primary/90"
                  >
                    Confirmar envío de tickets
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
