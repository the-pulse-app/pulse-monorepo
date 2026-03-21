import { useLocation } from '@tanstack/react-router';
import { Flag, Gauge, Sparkles } from 'lucide-react';
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';

import { PageHeader } from '@/components/PageHeader';
import { CardContent } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  company,
  employeeCredits,
  experiences,
  moveKpis,
  recentActivity,
  trendData,
} from '@/lib/move';
import { EmployeeAvatar, StatusBadge, SurfaceCard } from './shared';

export function Move() {
  const location = useLocation();

  return (
    <div className="space-y-6">
      <PageHeader pathname={location.pathname} />

      <div className="space-y-8">
        <div className="grid gap-8 xl:grid-cols-[minmax(0,860px)_minmax(0,1fr)]">
          <SurfaceCard className="max-w-[860px]">
            <CardContent className="space-y-5 p-6">
              <div>
                <p className="text-sm font-medium text-white/60">
                  Créditos remanentes
                </p>
                <div className="mt-3 flex flex-col gap-4 xl:flex-row xl:items-end xl:gap-10">
                  <div className="flex items-end gap-3">
                    <p className="text-7xl font-black tracking-tight text-white">
                      {company.availableTickets}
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
                        {company.distributedTickets}
                      </p>
                      <p className="pb-1 text-xs font-medium text-[#8FDAFF]/60">
                        en la última carga
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 grid max-w-[720px] gap-3 sm:grid-cols-2">
                  {moveKpis.map((kpi) => (
                    <div
                      key={kpi.title}
                      className="relative overflow-hidden rounded-[1rem] border border-border bg-card px-4 py-[18px]"
                    >
                      <div
                        className={`absolute inset-x-0 top-0 h-[3px] ${
                          kpi.accent === 'lime'
                            ? 'bg-primary/60'
                            : kpi.accent === 'celeste'
                              ? 'bg-[#1a1a1a]'
                              : kpi.accent === 'orange'
                                ? 'bg-[#F26922]/50'
                                : 'bg-white/15'
                        }`}
                      />
                      <p className="font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-white/45">
                        {kpi.title}
                      </p>
                      {kpi.variant === 'ring' ? (
                        <div className="mt-3 flex items-center gap-4">
                          <div className="relative h-16 w-16 shrink-0">
                            <svg
                              viewBox="0 0 40 40"
                              className="h-16 w-16 -rotate-90"
                            >
                              <circle
                                cx="20"
                                cy="20"
                                r="16"
                                fill="none"
                                stroke="rgba(255,255,255,0.09)"
                                strokeWidth="3"
                              />
                              <circle
                                cx="20"
                                cy="20"
                                r="16"
                                fill="none"
                                stroke="#8FDAFF"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeDasharray={`${2 * Math.PI * 16}`}
                                strokeDashoffset={`${
                                  2 *
                                  Math.PI *
                                  16 *
                                  (1 - (kpi.progress ?? 0) / 100)
                                }`}
                              />
                            </svg>
                          </div>
                          <div>
                            <p
                              className={`text-[32px] font-bold leading-none ${kpi.valueClass}`}
                            >
                              {kpi.delta}
                            </p>
                            <p className="mt-2 text-sm font-medium text-white/55">
                              {kpi.progressLabel}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p
                            className={`mt-2.5 text-[32px] font-bold leading-none ${kpi.valueClass}`}
                          >
                            {kpi.value}
                          </p>
                          <div
                            className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[12px] font-semibold ${
                              kpi.deltaTone === 'up'
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-white/[0.06] text-white/45'
                            }`}
                          >
                            {kpi.delta}
                          </div>
                          <p className="mt-1.5 text-[11px] leading-[1.35] text-white/45">
                            {kpi.sub}
                          </p>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </SurfaceCard>

          <SurfaceCard className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Consumo de créditos
                  </p>
                  <p className="text-xs text-white/45">Durante el período</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-white/50">
                  <Gauge className="h-4 w-4 text-primary" />
                  +18% vs last month
                </div>
              </div>

              <div className="mt-3 flex items-center gap-4 text-[11px] text-white/45">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-6 rounded-full bg-primary" />
                  Período actual
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-6 rounded-full bg-[#F26922]" />
                  Mes anterior
                </div>
              </div>

              <div className="mt-3 -mx-1 overflow-x-auto pb-1">
                <div className="min-w-[620px] px-1">
                  <div className="h-[268px]">
                    <ChartContainer
                      config={{
                        credits: {
                          label: 'Créditos consumidos',
                          color: 'hsl(67 92% 56%)',
                        },
                        previousCredits: {
                          label: 'Mes anterior',
                          color: '#F26922',
                        },
                      }}
                      className="h-full w-full"
                    >
                      <LineChart
                        data={trendData}
                        margin={{ left: 0, right: 8, top: 10, bottom: 0 }}
                      >
                        <CartesianGrid
                          vertical={false}
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.12)"
                        />
                        <XAxis
                          dataKey="week"
                          tickLine={false}
                          axisLine={false}
                          tickMargin={10}
                          stroke="#8e8e8e"
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          tickMargin={8}
                          stroke="#8e8e8e"
                          width={28}
                        />
                        <ChartTooltip
                          cursor={false}
                          content={<ChartTooltipContent indicator="line" />}
                        />
                        <Line
                          type="monotone"
                          dataKey="previousCredits"
                          stroke="var(--color-previousCredits)"
                          strokeWidth={2}
                          strokeOpacity={0.9}
                          dot={false}
                          activeDot={{ r: 5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="credits"
                          stroke="var(--color-credits)"
                          strokeWidth={3}
                          dot={false}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ChartContainer>
                  </div>
                </div>
              </div>
            </CardContent>
          </SurfaceCard>
        </div>

        <div className="grid gap-8 xl:grid-cols-[0.92fr_1.08fr]">
          <SurfaceCard>
            <CardContent className="p-6">
              <div>
                <p className="text-sm font-semibold text-white">
                  Empleados a monitorear
                </p>
                <p className="text-xs text-white/45">
                  Saldo bajo o próximo vencimiento
                </p>
              </div>

              <div className="mt-5 space-y-3">
                {employeeCredits.map((employee) => (
                  <div
                    key={employee.name}
                    className="flex items-center gap-3 rounded-[1.35rem] bg-white/[0.03] p-3.5"
                  >
                    <EmployeeAvatar employee={employee} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-white">
                          {employee.name}
                        </p>
                        <StatusBadge status={employee.status} />
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-3 text-xs text-white/45">
                        <span>{employee.team}</span>
                        <span>{employee.lastActivity}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-white">
                        {employee.creditsLeft}
                      </p>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">
                        Créditos
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </SurfaceCard>

          <SurfaceCard>
            <CardContent className="p-6">
              <div>
                <p className="text-sm font-semibold text-white">
                  Actividad reciente
                </p>
                <p className="text-xs text-white/45">
                  Canjes, cargas y reintegros del programa
                </p>
              </div>

              <div className="mt-5 space-y-2">
                {recentActivity.map((item) => (
                  <div
                    key={`${item.label}-${item.detail}`}
                    className="flex items-center gap-4 rounded-[1.4rem] bg-white/[0.03] p-4"
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${
                        item.tone === 'load'
                          ? 'bg-primary/10 text-primary'
                          : item.tone === 'activity'
                            ? 'bg-sky-500/10 text-sky-400'
                            : 'bg-emerald-500/10 text-emerald-400'
                      }`}
                    >
                      <Flag className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {item.label}
                      </p>
                      <p className="truncate text-xs text-white/45">
                        {item.detail}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-semibold ${
                          item.tone === 'return'
                            ? 'text-emerald-400'
                            : item.tone === 'load'
                              ? 'text-primary'
                              : 'text-white'
                        }`}
                      >
                        {item.amount}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </SurfaceCard>
        </div>

        <SurfaceCard>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-white">
                  Próximos eventos
                </p>
                <p className="text-xs text-white/45">
                  Selección curada para impulsar el uso de Créditos
                </p>
              </div>
              <Sparkles className="h-4 w-4 text-primary" />
            </div>

            <div className="mt-4 -mx-1 overflow-x-auto pb-1">
              <div className="flex min-w-max gap-3 px-1">
                {experiences.slice(0, 6).map((experience) => (
                  <div
                    key={experience.id}
                    className="group w-[220px] flex-none overflow-hidden rounded-[1.4rem] bg-black/30"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden">
                      <img
                        src={experience.image}
                        alt={experience.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
                      <div className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/70 backdrop-blur-sm">
                        {experience.nextWindow}
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <p className="text-sm font-semibold text-white">
                          {experience.name}
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] text-white/55">
                          <span>{experience.location}</span>
                          <span>{experience.credits} Créditos</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </SurfaceCard>
      </div>
    </div>
  );
}
