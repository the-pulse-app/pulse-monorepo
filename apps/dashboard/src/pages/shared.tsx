import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { EmployerEmployeeStatus } from '@/lib/employer-move';

type EmployeeAvatarModel = {
  name: string;
  avatar?: string | null;
};

export function SurfaceCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        'rounded-[1.8rem] border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02)),#0d0d0d] text-white shadow-none',
        className,
      )}
    >
      {children}
    </Card>
  );
}

export function EmployeeAvatar({
  employee,
  className,
}: {
  employee: EmployeeAvatarModel;
  className?: string;
}) {
  return (
    <Avatar className={cn('h-11 w-11', className)}>
      <AvatarImage src={employee.avatar ?? undefined} alt={employee.name} />
      <AvatarFallback className="bg-white/10 text-white">
        {employee.name
          .split(' ')
          .map((part) => part[0])
          .join('')
          .slice(0, 2)
          .toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: EmployerEmployeeStatus;
  className?: string;
}) {
  return (
    <Badge
      className={cn(
        'rounded-full border-0 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em]',
        status === 'Healthy' && 'bg-primary/10 text-primary',
        status === 'Low' && 'bg-amber-500/10 text-amber-400',
        status === 'At risk' && 'bg-destructive/10 text-destructive',
        className,
      )}
    >
      {status}
    </Badge>
  );
}
