import { useLocation } from '@tanstack/react-router';

import { PageHeader } from '@/components/PageHeader';
import { CardContent } from '@/components/ui/card';
import { employeeCredits, employeeGroups } from '@/lib/move';
import { EmployeeAvatar, StatusBadge, SurfaceCard } from './shared';

export function Employees() {
  const location = useLocation();

  return (
    <div className="space-y-6">
      <PageHeader pathname={location.pathname} />

      <div className="space-y-8">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {employeeGroups.map((group) => (
            <SurfaceCard key={group.area} className="rounded-[1.6rem]">
              <CardContent className="p-5">
                <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
                  {group.area}
                </p>
                <p className="mt-3 text-3xl font-semibold text-white">
                  {group.active}
                </p>
                <p className="mt-1 text-xs text-white/45">
                  colaboradores activos
                </p>
                <p className="mt-4 text-sm font-medium text-[#8FDAFF]">
                  {group.totalCredits} Créditos asignados
                </p>
              </CardContent>
            </SurfaceCard>
          ))}
        </div>

        <div className="grid gap-4">
          {employeeCredits.map((employee) => (
            <SurfaceCard key={employee.name} className="rounded-[1.5rem]">
              <CardContent className="flex items-center gap-4 p-4">
                <EmployeeAvatar employee={employee} className="h-14 w-14" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-base font-semibold text-white">
                        {employee.name}
                      </p>
                      <p className="text-sm text-white/45">{employee.team}</p>
                    </div>
                    <StatusBadge status={employee.status} />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 text-sm text-white/45">
                    <span>{employee.lastActivity}</span>
                    <span className="font-medium text-[#8FDAFF]">
                      {employee.creditsLeft} Créditos disponibles
                    </span>
                  </div>
                </div>
              </CardContent>
            </SurfaceCard>
          ))}
        </div>
      </div>
    </div>
  );
}
