import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';

type StatusType = 'llenandose' | 'activo' | 'pocas-inscripciones' | 'completado' | 'cancelado';

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

const statusConfig = {
  'llenandose': {
    label: 'Llenándose',
    className: 'bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-100/80'
  },
  'activo': {
    label: 'Activo',
    className: 'bg-green-100 text-green-800 border-green-200 hover:bg-green-100/80'
  },
  'pocas-inscripciones': {
    label: 'Pocas Inscripciones',
    className: 'bg-red-100 text-red-800 border-red-200 hover:bg-red-100/80'
  },
  'completado': {
    label: 'Completado',
    className: 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100/80'
  },
  'cancelado': {
    label: 'Cancelado',
    className: 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-100/80'
  }
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge
      variant="outline"
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  );
}