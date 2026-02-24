import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';
import { type ScheduleData } from './ScheduleBuilder';

interface ScheduleDisplayProps {
  scheduleData: ScheduleData;
  onRemove: () => void;
  isRemoving?: boolean;
  disabled?: boolean;
}

export function ScheduleDisplay({
  scheduleData,
  onRemove,
  isRemoving = false,
  disabled = false,
}: ScheduleDisplayProps) {
  const weeklyTimeRanges = Array.isArray(
    scheduleData.recurrenceConfig?.weeklyTimeRanges,
  )
    ? scheduleData.recurrenceConfig?.weeklyTimeRanges
        ?.filter(
          (range) =>
            range &&
            typeof range.dayOfWeek === 'number' &&
            !!range.startTime &&
            !!range.endTime,
        )
        .sort((a, b) =>
          a.dayOfWeek === b.dayOfWeek
            ? a.startTime.localeCompare(b.startTime)
            : a.dayOfWeek - b.dayOfWeek,
        )
    : [];

  const weeklyRangesLabel =
    weeklyTimeRanges.length > 0
      ? weeklyTimeRanges
          .reduce((acc, range) => {
            const day = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][
              range.dayOfWeek
            ];
            const current = acc.get(day) || [];
            current.push(`${range.startTime}-${range.endTime}`);
            acc.set(day, current);
            return acc;
          }, new Map<string, string[]>())
          .entries()
      : null;

  return (
    <div className="space-y-3 p-4 bg-muted/50 rounded-lg border">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-medium">Horarios Configurados</h4>
          <p className="text-sm text-muted-foreground">
            {scheduleData.type === 'multiple'
              ? `${scheduleData.occurrences?.length || 0} fechas específicas`
              : `Patrón ${scheduleData.recurrencePattern}`}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onRemove}
          disabled={disabled || isRemoving}
        >
          <X className="h-4 w-4 mr-2" />
          {isRemoving ? 'Removiendo...' : 'Remover'}
        </Button>
      </div>

      {scheduleData.type === 'multiple' && scheduleData.occurrences && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Fechas:</Label>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {scheduleData.occurrences.map((occurrence, index) => (
              <div key={index} className="text-sm text-muted-foreground">
                {occurrence.startDate.toLocaleDateString('es-ES')} de{' '}
                {occurrence.startDate.toLocaleTimeString('es-ES', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}{' '}
                a{' '}
                {occurrence.endDate.toLocaleTimeString('es-ES', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {scheduleData.type === 'recurring' && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Configuración:</Label>
          <div className="text-sm text-muted-foreground space-y-1">
            <div>
              Patrón:{' '}
              {scheduleData.recurrencePattern === 'daily'
                ? 'Diario'
                : scheduleData.recurrencePattern === 'weekly'
                  ? 'Semanal'
                  : 'Mensual'}
            </div>
            {weeklyTimeRanges.length > 0 ? (
              <div>
                Horarios:{' '}
                {Array.from(weeklyRangesLabel || [])
                  .map(([day, ranges]) => `${day}: ${ranges.join(', ')}`)
                  .join(' | ')}
              </div>
            ) : (
              <div>
                Horario: {scheduleData.recurrenceConfig?.startTime} -{' '}
                {scheduleData.recurrenceConfig?.endTime}
              </div>
            )}
            <div>
              Desde: {scheduleData.recurrenceStart?.toLocaleDateString('es-ES')}{' '}
              hasta {scheduleData.recurrenceEnd?.toLocaleDateString('es-ES')}
            </div>
            {scheduleData.recurrencePattern === 'weekly' &&
              scheduleData.recurrenceConfig?.daysOfWeek && (
                <div>
                  Días:{' '}
                  {scheduleData.recurrenceConfig.daysOfWeek
                    .map(
                      (day) =>
                        ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][day],
                    )
                    .join(', ')}
                </div>
              )}
            {scheduleData.recurrencePattern === 'daily' &&
              scheduleData.recurrenceConfig?.interval && (
                <div>Cada {scheduleData.recurrenceConfig.interval} día(s)</div>
              )}
            {scheduleData.recurrencePattern === 'monthly' &&
              scheduleData.recurrenceConfig?.dayOfMonth && (
                <div>
                  Día {scheduleData.recurrenceConfig.dayOfMonth} de cada mes
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
