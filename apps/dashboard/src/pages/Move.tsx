import {
  useActivityControllerFindUpcomingActivities,
  type LedgerEntryResponseDto,
} from '@pulse/api-client/react';
import { useLocation } from '@tanstack/react-router';
import { useMemo } from 'react';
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
  formatEntryDate,
  formatLedgerEntryAmount,
  formatLedgerEntryLabel,
  getExperienceCredits,
} from '@/lib/employer-move';
import { trendData as fallbackTrendData } from '@/lib/move';
import { useMoveProgramData } from '@/hooks/useMoveProgramData';
import { EmployeeAvatar, StatusBadge, SurfaceCard } from './shared';

type TrendPoint = {
  week: string;
  credits: number;
  previousCredits: number;
};

function startOfWeek(date: Date) {
  const copy = new Date(date);
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function buildConsumptionTrend(
  entries: LedgerEntryResponseDto[],
): TrendPoint[] {
  const now = new Date();
  const currentWeekStart = startOfWeek(now);
  const weeks = Array.from({ length: 8 }, (_, index) => {
    const weekStart = new Date(currentWeekStart);
    weekStart.setDate(currentWeekStart.getDate() - (7 - index) * 7);
    const previousWeekStart = new Date(weekStart);
    previousWeekStart.setFullYear(previousWeekStart.getFullYear() - 1);
    return { weekStart, previousWeekStart, label: `W${index + 1}` };
  });

  const current = new Array(8).fill(0);
  const previous = new Array(8).fill(0);

  entries.forEach((entry) => {
    if (entry.type !== 'redemption') {
      return;
    }

    const createdAt = new Date(entry.createdAt);
    weeks.forEach((week, index) => {
      const weekEnd = new Date(week.weekStart);
      weekEnd.setDate(week.weekStart.getDate() + 7);

      const previousEnd = new Date(week.previousWeekStart);
      previousEnd.setDate(week.previousWeekStart.getDate() + 7);

      if (createdAt >= week.weekStart && createdAt < weekEnd) {
        current[index] += entry.amount;
      }

      if (createdAt >= week.previousWeekStart && createdAt < previousEnd) {
        previous[index] += entry.amount;
      }
    });
  });

  const built = weeks.map((week, index) => ({
    week: week.label,
    credits: current[index],
    previousCredits: previous[index],
  }));

  const hasData = built.some(
    (item) => item.credits > 0 || item.previousCredits > 0,
  );

  return hasData ? built : fallbackTrendData;
}

export function Move() {
  const location = useLocation();
  const { companyNamesById, entries, employees, isAdmin, isPending, ledger } =
    useMoveProgramData();
  const upcomingQuery = useActivityControllerFindUpcomingActivities(undefined, {
    query: {
      staleTime: 1000 * 60 * 2,
    },
  });
  const recentEntries = entries.slice(0, 5);
  const upcomingActivities = upcomingQuery.data?.activities ?? [];
  const chartData = useMemo(() => buildConsumptionTrend(entries), [entries]);

  const distributedCredits = entries
    .filter((entry) => entry.type === 'grant')
    .reduce((total, entry) => total + entry.amount, 0);

  const redemptionEntries = entries.filter(
    (entry) => entry.type === 'redemption',
  );
  const redemptionsThisMonth = redemptionEntries.filter((entry) => {
    const createdAt = new Date(entry.createdAt);
    const now = new Date();
    return (
      createdAt.getMonth() === now.getMonth() &&
      createdAt.getFullYear() === now.getFullYear()
    );
  });

  const activeEmployeesThisMonth = employees.filter((employee) =>
    employee.lastActivityAt
      ? (() => {
          const activityDate = new Date(employee.lastActivityAt);
          const now = new Date();
          return (
            activityDate.getMonth() === now.getMonth() &&
            activityDate.getFullYear() === now.getFullYear()
          );
        })()
      : false,
  );

  const activityRate = employees.length
    ? Math.round((activeEmployeesThisMonth.length / employees.length) * 100)
    : 0;

  const monitoredEmployees = [...employees]
    .sort((left, right) => {
      const severity = { 'At risk': 0, Low: 1, Healthy: 2 } as const;
      const severityGap = severity[left.status] - severity[right.status];
      if (severityGap !== 0) return severityGap;
      return left.balance - right.balance;
    })
    .slice(0, 4);

  const recentActivity = recentEntries.map((entry) => {
    const employee = employees.find((item) => item.id === entry.profileId);
    const companyLabel = entry.companyId
      ? (companyNamesById[entry.companyId] ?? 'Empresa')
      : 'Empresa';
    return {
      id: entry.id,
      label: employee?.name ?? companyLabel,
      sublabel: isAdmin && employee ? companyLabel : null,
      detail: formatLedgerEntryLabel(entry),
      amount: formatLedgerEntryAmount(entry, 'company'),
      tone:
        entry.type === 'grant'
          ? 'load'
          : entry.type === 'expiration_return' ||
              entry.type === 'manual_adjustment'
            ? 'return'
            : 'activity',
    };
  });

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

                <div className="mt-8 grid max-w-[720px] gap-3 sm:grid-cols-2">
                  <div className="relative overflow-hidden rounded-[1rem] border border-border bg-card px-4 py-[18px]">
                    <div className="absolute inset-x-0 top-0 h-[3px] bg-primary/60" />
                    <p className="font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-white/45">
                      Experiencias vividas
                    </p>
                    <p className="mt-2.5 text-[32px] font-bold leading-none text-primary">
                      {redemptionEntries.length}
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-1 text-[12px] font-semibold text-emerald-400">
                      +{redemptionsThisMonth.length}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-[1.35] text-white/45">
                      {redemptionsThisMonth.length} canjes confirmados este mes
                    </p>
                  </div>

                  <div className="relative overflow-hidden rounded-[1rem] border border-border bg-card px-4 py-[18px]">
                    <div className="absolute inset-x-0 top-0 h-[3px] bg-[#1a1a1a]" />
                    <p className="font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-white/45">
                      Empleados activos este mes
                    </p>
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
                              2 * Math.PI * 16 * (1 - activityRate / 100)
                            }`}
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="text-[32px] font-bold leading-none text-[#8FDAFF]">
                          {activityRate}%
                        </p>
                        <p className="mt-2 text-sm font-medium text-white/55">
                          {activeEmployeesThisMonth.length} / {employees.length}
                        </p>
                      </div>
                    </div>
                  </div>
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
                  Actividad reciente
                </div>
              </div>

              <div className="mt-3 flex items-center gap-4 text-[11px] text-white/45">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-6 rounded-full bg-primary" />
                  Período actual
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-6 rounded-full bg-[#F26922]" />
                  Año anterior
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
                          label: 'Período de referencia',
                          color: '#F26922',
                        },
                      }}
                      className="h-full w-full"
                    >
                      <LineChart
                        data={chartData}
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
                {isPending ? (
                  Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-16 rounded-[1.35rem] bg-white/[0.03]"
                    />
                  ))
                ) : monitoredEmployees.length ? (
                  monitoredEmployees.map((employee) => (
                    <div
                      key={employee.id}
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
                          <span>
                            {isAdmin
                              ? employee.companyName || employee.email
                              : employee.email}
                          </span>
                          <span>{employee.lastActivity}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-white">
                          {employee.balance}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">
                          Créditos
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-white/45">
                    No hay empleados para monitorear todavía.
                  </p>
                )}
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
                {isPending ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-16 rounded-[1.4rem] bg-white/[0.03]"
                    />
                  ))
                ) : recentActivity.length ? (
                  recentActivity.map((item) => (
                    <div
                      key={item.id}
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
                          {item.sublabel
                            ? `${item.sublabel} · ${item.detail}`
                            : item.detail}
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
                  ))
                ) : (
                  <p className="text-sm text-white/45">
                    Todavía no hay actividad reciente en el programa.
                  </p>
                )}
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
                {upcomingQuery.isPending
                  ? Array.from({ length: 6 }).map((_, index) => (
                      <div
                        key={index}
                        className="h-[280px] w-[220px] flex-none rounded-[1.4rem] bg-white/[0.03]"
                      />
                    ))
                  : upcomingActivities.slice(0, 6).map((activity) => {
                      const image = activity.banner || activity.images[0] || '';
                      const eventDate = new Date(activity.startDate);
                      const dateLabel = eventDate
                        .toLocaleDateString('es-AR', {
                          day: '2-digit',
                          month: 'short',
                        })
                        .toUpperCase();
                      const credits = getExperienceCredits(activity);

                      return (
                        <div
                          key={activity.id}
                          className="group w-[220px] flex-none overflow-hidden rounded-[1.4rem] bg-black/30"
                        >
                          <div className="relative aspect-[4/5] overflow-hidden">
                            {image ? (
                              <img
                                src={image}
                                alt={activity.title}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className="h-full w-full bg-[linear-gradient(180deg,#17202b,#0d0d0d)]" />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
                            <div className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/70 backdrop-blur-sm">
                              {dateLabel}
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 p-3">
                              <p className="text-sm font-semibold text-white">
                                {activity.title}
                              </p>
                              <div className="mt-1 flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] text-white/55">
                                <span>
                                  {activity.locationName ||
                                    activity.location?.name ||
                                    'Ubicación por confirmar'}
                                </span>
                                <span>
                                  {credits !== null
                                    ? `${credits} Créditos`
                                    : 'Sin precio'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
              </div>
            </div>
          </CardContent>
        </SurfaceCard>
      </div>
    </div>
  );
}
