import { Button } from '@/components/ui/button';

interface ScheduleButtonProps {
  hasSchedule: boolean;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

export function ScheduleButton({
  hasSchedule,
  onClick,
  disabled = false,
  className = '',
}: ScheduleButtonProps) {
  return (
    <div className={className}>
      <Button
        type="button"
        variant="outline"
        onClick={onClick}
        disabled={disabled}
        className="w-full border-dashed border-muted-foreground/50 text-muted-foreground hover:text-foreground hover:border-muted-foreground"
      >
        {hasSchedule ? 'Editar Horarios' : '+ Agregar mas horarios'}
      </Button>
    </div>
  );
}
