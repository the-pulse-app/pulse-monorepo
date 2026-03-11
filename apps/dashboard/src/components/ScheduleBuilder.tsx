import { useState } from 'react';
import {
  useForm,
  Controller,
  useFieldArray,
  type FieldErrors,
} from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { Plus, X, Calendar, Clock, Repeat } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Using Prisma enum values directly
export type ScheduleType = 'multiple' | 'recurring';
export type RecurrencePattern = 'daily' | 'weekly' | 'monthly';

export interface ScheduleOccurrence {
  startDate: Date;
  endDate: Date;
  maxOccupancy: number;
}

export interface RecurrenceConfig {
  weeklyTimeRanges?: WeeklyTimeRange[];
  interval?: number;
  daysOfWeek?: number[];
  dayOfMonth?: number;
  weekOfMonth?: number;
  dayOfWeek?: number;
  startTime?: string;
  endTime?: string;
  maxOccurrences?: number;
  endDate?: Date;
  maxOccupancy?: number;
}

export interface WeeklyTimeRange {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface ScheduleData {
  type: ScheduleType;
  name?: string;
  description?: string;

  // Multiple occurrences
  occurrences?: ScheduleOccurrence[];

  // Recurring pattern
  recurrencePattern?: RecurrencePattern;
  recurrenceStart?: Date;
  recurrenceEnd?: Date;
  recurrenceConfig?: RecurrenceConfig;
}

interface ScheduleBuilderProps {
  initialData?: ScheduleData;
  onSave: (data: ScheduleData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const DAYS_OF_WEEK = [
  { value: 0, label: 'Domingo' },
  { value: 1, label: 'Lunes' },
  { value: 2, label: 'Martes' },
  { value: 3, label: 'Miércoles' },
  { value: 4, label: 'Jueves' },
  { value: 5, label: 'Viernes' },
  { value: 6, label: 'Sábado' },
];

export function ScheduleBuilder({
  initialData,
  onSave,
  onCancel,
  isSubmitting,
}: ScheduleBuilderProps) {
  const [scheduleType, setScheduleType] = useState<ScheduleType>(
    initialData?.type || 'multiple',
  );

  const {
    control,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ScheduleData>({
    defaultValues: initialData || {
      type: 'multiple',
      name: '',
      description: '',
    },
  });

  const {
    fields: occurrenceFields,
    append: appendOccurrence,
    remove: removeOccurrence,
  } = useFieldArray({
    control,
    name: 'occurrences',
  });
  const {
    fields: weeklyTimeRangeFields,
    append: appendWeeklyTimeRange,
    remove: removeWeeklyTimeRange,
  } = useFieldArray({
    control,
    name: 'recurrenceConfig.weeklyTimeRanges',
  });

  const watchedRecurrencePattern = watch('recurrencePattern');
  const watchedWeeklyTimeRanges = watch('recurrenceConfig.weeklyTimeRanges');
  const weeklyTimeRangesErrorMessage =
    typeof errors.recurrenceConfig?.weeklyTimeRanges?.message === 'string'
      ? errors.recurrenceConfig.weeklyTimeRanges.message
      : undefined;
  const recurrencePatternErrorMessage =
    typeof errors.recurrencePattern?.message === 'string'
      ? errors.recurrencePattern.message
      : undefined;
  const recurrenceStartErrorMessage =
    typeof errors.recurrenceStart?.message === 'string'
      ? errors.recurrenceStart.message
      : undefined;
  const recurrenceEndErrorMessage =
    typeof errors.recurrenceEnd?.message === 'string'
      ? errors.recurrenceEnd.message
      : undefined;
  const recurrenceStartTimeErrorMessage =
    typeof errors.recurrenceConfig?.startTime?.message === 'string'
      ? errors.recurrenceConfig.startTime.message
      : undefined;
  const recurrenceEndTimeErrorMessage =
    typeof errors.recurrenceConfig?.endTime?.message === 'string'
      ? errors.recurrenceConfig.endTime.message
      : undefined;
  const recurrenceDayOfMonthErrorMessage =
    typeof errors.recurrenceConfig?.dayOfMonth?.message === 'string'
      ? errors.recurrenceConfig.dayOfMonth.message
      : undefined;

  const collectErrorMessages = (
    currentErrors: FieldErrors<ScheduleData>,
  ): string[] => {
    const messages = new Set<string>();

    const walk = (value: unknown) => {
      if (!value) {
        return;
      }

      if (Array.isArray(value)) {
        value.forEach(walk);
        return;
      }

      if (typeof value !== 'object') {
        return;
      }

      if (
        'message' in value &&
        typeof (value as { message?: unknown }).message === 'string'
      ) {
        messages.add((value as { message: string }).message);
      }

      Object.values(value).forEach(walk);
    };

    walk(currentErrors);
    return Array.from(messages);
  };

  const errorSummary = collectErrorMessages(errors);

  const onSubmit = (data: ScheduleData) => {
    if (data.recurrencePattern === 'weekly') {
      const validationError = validateWeeklyRanges(data);
      if (validationError) {
        setError('recurrenceConfig.weeklyTimeRanges', {
          type: 'manual',
          message: validationError,
        });
        return;
      }
    }

    clearErrors('recurrenceConfig.weeklyTimeRanges');
    onSave({ ...data, type: scheduleType });
  };

  const onInvalid = (formErrors: FieldErrors<ScheduleData>) => {
    console.warn('ScheduleBuilder validation blocked submit', {
      scheduleType,
      recurrencePattern: watchedRecurrencePattern,
      errors: formErrors,
    });
  };

  const addOccurrence = () => {
    const now = new Date();
    const endTime = new Date(now);
    endTime.setHours(now.getHours() + 2);

    appendOccurrence({
      startDate: now,
      endDate: endTime,
      maxOccupancy: 20, // Default max occupancy
    });
  };

  const addWeeklyTimeRange = (dayOfWeek?: number) => {
    appendWeeklyTimeRange({
      dayOfWeek:
        typeof dayOfWeek === 'number'
          ? dayOfWeek
          : typeof watchedWeeklyTimeRanges?.[0]?.dayOfWeek === 'number'
            ? watchedWeeklyTimeRanges[0].dayOfWeek
            : 1,
      startTime: '09:00',
      endTime: '10:00',
    });
  };

  const validateWeeklyRanges = (data: ScheduleData): string | null => {
    const ranges =
      data.recurrenceConfig?.weeklyTimeRanges?.filter(
        (range) => range && typeof range.dayOfWeek === 'number',
      ) || [];

    if (ranges.length === 0) {
      return 'Debes agregar al menos una franja horaria semanal';
    }

    for (const range of ranges) {
      if (!range.startTime || !range.endTime) {
        return 'Cada franja semanal debe tener hora de inicio y fin';
      }

      if (range.startTime >= range.endTime) {
        return 'La hora de inicio debe ser menor a la hora de fin en cada franja';
      }
    }

    const rangesByDay = new Map<number, WeeklyTimeRange[]>();
    for (const range of ranges) {
      const dayRanges = rangesByDay.get(range.dayOfWeek) || [];
      dayRanges.push(range);
      rangesByDay.set(range.dayOfWeek, dayRanges);
    }

    for (const [day, dayRanges] of rangesByDay.entries()) {
      const sorted = [...dayRanges].sort((a, b) =>
        a.startTime.localeCompare(b.startTime),
      );

      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i - 1].endTime > sorted[i].startTime) {
          return `Hay franjas horarias superpuestas para ${DAYS_OF_WEEK[day].label}`;
        }
      }
    }

    return null;
  };

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Configurar Horarios Complejos
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit, onInvalid)}
          className="space-y-6"
        >
          {errorSummary.length > 0 && (
            <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <p className="font-medium">
                Revisa la configuracion antes de guardar.
              </p>
              <ul className="mt-1 list-disc pl-5">
                {errorSummary.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            </div>
          )}
          {/* Schedule Type Selection */}
          <Tabs
            value={scheduleType}
            onValueChange={(value) => setScheduleType(value as ScheduleType)}
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="multiple" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Múltiples
              </TabsTrigger>
              <TabsTrigger
                value="recurring"
                className="flex items-center gap-2"
              >
                <Repeat className="h-4 w-4" />
                Recurrente
              </TabsTrigger>
            </TabsList>

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre del Horario (opcional)</Label>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      placeholder="Ej. Sesiones de Mañana"
                      disabled={isSubmitting}
                    />
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descripción (opcional)</Label>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      placeholder="Ej. Entrenamientos matutinos"
                      disabled={isSubmitting}
                    />
                  )}
                />
              </div>
            </div>

            {/* Multiple Occurrences */}
            <TabsContent value="multiple" className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">
                  Fechas y Horarios
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addOccurrence}
                  disabled={isSubmitting}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Fecha
                </Button>
              </div>

              {occurrenceFields.map((field, index) => (
                <Card key={field.id} className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium">Ocurrencia {index + 1}</h4>
                    {occurrenceFields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeOccurrence(index)}
                        disabled={isSubmitting}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="space-y-4">
                    {/* Start Date and Time */}
                    <div className="space-y-2">
                      <Label>Fecha y Hora de Inicio</Label>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <Controller
                            name={`occurrences.${index}.startDate`}
                            control={control}
                            rules={{
                              required: 'La fecha de inicio es requerida',
                            }}
                            render={({ field }) => (
                              <DatePicker
                                date={field.value}
                                onSelect={(date) => {
                                  if (date && field.value instanceof Date) {
                                    const newDate = new Date(date);
                                    newDate.setHours(
                                      field.value.getHours(),
                                      field.value.getMinutes(),
                                      0,
                                    );
                                    field.onChange(newDate);
                                  } else if (date) {
                                    const newDate = new Date(date);
                                    newDate.setHours(9, 0, 0);
                                    field.onChange(newDate);
                                  }
                                }}
                                placeholder="Seleccionar fecha"
                                disabled={isSubmitting}
                              />
                            )}
                          />
                        </div>
                        <div className="w-32">
                          <Controller
                            name={`occurrences.${index}.startDate`}
                            control={control}
                            render={({ field }) => (
                              <Input
                                type="time"
                                value={
                                  field.value && field.value instanceof Date
                                    ? field.value.toLocaleTimeString('en-GB', {
                                        hour12: false,
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })
                                    : '09:00'
                                }
                                onChange={(e) => {
                                  const [hours, minutes] = e.target.value
                                    .split(':')
                                    .map(Number);
                                  if (field.value instanceof Date) {
                                    const newDate = new Date(field.value);
                                    newDate.setHours(hours, minutes, 0);
                                    field.onChange(newDate);
                                  } else {
                                    const newDate = new Date();
                                    newDate.setHours(hours, minutes, 0);
                                    field.onChange(newDate);
                                  }
                                }}
                                disabled={isSubmitting}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>

                    {/* End Date and Time */}
                    <div className="space-y-2">
                      <Label>Fecha y Hora de Fin</Label>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <Controller
                            name={`occurrences.${index}.endDate`}
                            control={control}
                            rules={{ required: 'La fecha de fin es requerida' }}
                            render={({ field }) => (
                              <DatePicker
                                date={field.value}
                                onSelect={(date) => {
                                  if (date && field.value instanceof Date) {
                                    const newDate = new Date(date);
                                    newDate.setHours(
                                      field.value.getHours(),
                                      field.value.getMinutes(),
                                      0,
                                    );
                                    field.onChange(newDate);
                                  } else if (date) {
                                    const newDate = new Date(date);
                                    newDate.setHours(18, 0, 0);
                                    field.onChange(newDate);
                                  }
                                }}
                                placeholder="Seleccionar fecha"
                                disabled={isSubmitting}
                              />
                            )}
                          />
                        </div>
                        <div className="w-32">
                          <Controller
                            name={`occurrences.${index}.endDate`}
                            control={control}
                            render={({ field }) => (
                              <Input
                                type="time"
                                value={
                                  field.value && field.value instanceof Date
                                    ? field.value.toLocaleTimeString('en-GB', {
                                        hour12: false,
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })
                                    : '18:00'
                                }
                                onChange={(e) => {
                                  const [hours, minutes] = e.target.value
                                    .split(':')
                                    .map(Number);
                                  if (field.value instanceof Date) {
                                    const newDate = new Date(field.value);
                                    newDate.setHours(hours, minutes, 0);
                                    field.onChange(newDate);
                                  } else {
                                    const newDate = new Date();
                                    newDate.setHours(hours, minutes, 0);
                                    field.onChange(newDate);
                                  }
                                }}
                                disabled={isSubmitting}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Max Occupancy */}
                    <div className="space-y-2">
                      <Label>Capacidad Máxima</Label>
                      <Controller
                        name={`occurrences.${index}.maxOccupancy`}
                        control={control}
                        rules={{
                          required: 'La capacidad máxima es requerida',
                          min: {
                            value: 1,
                            message: 'La capacidad debe ser al menos 1',
                          },
                          max: {
                            value: 10000,
                            message: 'La capacidad no puede exceder 10000',
                          },
                        }}
                        render={({ field }) => (
                          <Input
                            type="number"
                            min="1"
                            max="10000"
                            placeholder="Ej: 20"
                            value={field.value || ''}
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value) || 1)
                            }
                            disabled={isSubmitting}
                          />
                        )}
                      />
                      {errors.occurrences?.[index]?.maxOccupancy && (
                        <p className="text-sm text-red-500">
                          {errors.occurrences[index]?.maxOccupancy?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              ))}

              {occurrenceFields.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay fechas configuradas</p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addOccurrence}
                    className="mt-4"
                    disabled={isSubmitting}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Agregar Primera Fecha
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* Recurring Pattern */}
            <TabsContent value="recurring" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Patrón de Recurrencia</Label>
                  <Controller
                    name="recurrencePattern"
                    control={control}
                    rules={{
                      required: 'El patrón de recurrencia es requerido',
                    }}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={isSubmitting}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar patrón" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Diario</SelectItem>
                          <SelectItem value="weekly">Semanal</SelectItem>
                          <SelectItem value="monthly">Mensual</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {recurrencePatternErrorMessage && (
                    <p className="text-sm text-red-500">
                      {recurrencePatternErrorMessage}
                    </p>
                  )}
                </div>
              </div>

              {/* Date Range for Recurrence */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Fecha de Inicio</Label>
                  <Controller
                    name="recurrenceStart"
                    control={control}
                    rules={{ required: 'La fecha de inicio es requerida' }}
                    render={({ field }) => (
                      <DatePicker
                        date={field.value}
                        onSelect={field.onChange}
                        placeholder="Seleccionar"
                        disabled={isSubmitting}
                      />
                    )}
                  />
                  {recurrenceStartErrorMessage && (
                    <p className="text-sm text-red-500">
                      {recurrenceStartErrorMessage}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Fecha de Fin</Label>
                  <Controller
                    name="recurrenceEnd"
                    control={control}
                    rules={{ required: 'La fecha de fin es requerida' }}
                    render={({ field }) => (
                      <DatePicker
                        date={field.value}
                        onSelect={field.onChange}
                        placeholder="Seleccionar"
                        disabled={isSubmitting}
                      />
                    )}
                  />
                  {recurrenceEndErrorMessage && (
                    <p className="text-sm text-red-500">
                      {recurrenceEndErrorMessage}
                    </p>
                  )}
                </div>
              </div>

              {/* Time Range */}
              {watchedRecurrencePattern !== 'weekly' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Hora de Inicio</Label>
                    <Controller
                      name="recurrenceConfig.startTime"
                      control={control}
                      rules={{ required: 'La hora de inicio es requerida' }}
                      render={({ field }) => (
                        <Input {...field} type="time" disabled={isSubmitting} />
                      )}
                    />
                    {recurrenceStartTimeErrorMessage && (
                      <p className="text-sm text-red-500">
                        {recurrenceStartTimeErrorMessage}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Hora de Fin</Label>
                    <Controller
                      name="recurrenceConfig.endTime"
                      control={control}
                      rules={{ required: 'La hora de fin es requerida' }}
                      render={({ field }) => (
                        <Input {...field} type="time" disabled={isSubmitting} />
                      )}
                    />
                    {recurrenceEndTimeErrorMessage && (
                      <p className="text-sm text-red-500">
                        {recurrenceEndTimeErrorMessage}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Max Occupancy */}
              <div className="space-y-2">
                <Label>Capacidad Máxima por Ocurrencia</Label>
                <Controller
                  name="recurrenceConfig.maxOccupancy"
                  control={control}
                  rules={{
                    required: 'La capacidad máxima es requerida',
                    min: {
                      value: 1,
                      message: 'La capacidad debe ser al menos 1',
                    },
                    max: {
                      value: 10000,
                      message: 'La capacidad no puede exceder 10000',
                    },
                  }}
                  render={({ field }) => (
                    <Input
                      type="number"
                      min="1"
                      max="10000"
                      placeholder="Ej: 20"
                      value={field.value || ''}
                      onChange={(e) =>
                        field.onChange(parseInt(e.target.value) || 1)
                      }
                      disabled={isSubmitting}
                    />
                  )}
                />
                {errors.recurrenceConfig?.maxOccupancy && (
                  <p className="text-sm text-red-500">
                    {errors.recurrenceConfig.maxOccupancy.message}
                  </p>
                )}
              </div>

              {/* Pattern-specific configuration */}
              {watchedRecurrencePattern === 'daily' && (
                <div className="space-y-2">
                  <Label>Intervalo (cada N días)</Label>
                  <Controller
                    name="recurrenceConfig.interval"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        type="number"
                        min="1"
                        max="365"
                        placeholder="1"
                        disabled={isSubmitting}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value) || 1)
                        }
                      />
                    )}
                  />
                </div>
              )}

              {watchedRecurrencePattern === 'weekly' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Franjas Horarias Semanales</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addWeeklyTimeRange()}
                      disabled={isSubmitting}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Agregar Franja
                    </Button>
                  </div>

                  {weeklyTimeRangeFields.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      Agrega al menos una franja por día (ej. Lunes 09:00-11:00)
                    </p>
                  )}

                  <div className="space-y-2">
                    {weeklyTimeRangeFields.map((field, index) => (
                      <div
                        key={field.id}
                        className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end"
                      >
                        <Controller
                          name={`recurrenceConfig.weeklyTimeRanges.${index}.dayOfWeek`}
                          control={control}
                          render={({ field: dayField }) => (
                            <div className="space-y-1">
                              <Label className="text-xs">Día</Label>
                              <Select
                                value={String(dayField.value)}
                                onValueChange={(value) =>
                                  dayField.onChange(Number(value))
                                }
                                disabled={isSubmitting}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Día" />
                                </SelectTrigger>
                                <SelectContent>
                                  {DAYS_OF_WEEK.map((day) => (
                                    <SelectItem
                                      key={day.value}
                                      value={String(day.value)}
                                    >
                                      {day.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}
                        />

                        <Controller
                          name={`recurrenceConfig.weeklyTimeRanges.${index}.startTime`}
                          control={control}
                          rules={{ required: 'Hora de inicio requerida' }}
                          render={({ field: timeField }) => (
                            <div className="space-y-1">
                              <Label className="text-xs">Hora de Inicio</Label>
                              <Input
                                {...timeField}
                                type="time"
                                disabled={isSubmitting}
                              />
                            </div>
                          )}
                        />

                        <Controller
                          name={`recurrenceConfig.weeklyTimeRanges.${index}.endTime`}
                          control={control}
                          rules={{
                            required: 'Hora de fin requerida',
                            validate: (value) => {
                              const startTime =
                                watchedWeeklyTimeRanges?.[index]?.startTime;
                              if (!startTime || !value) {
                                return true;
                              }
                              return (
                                value > startTime ||
                                'La hora de fin debe ser mayor que la de inicio'
                              );
                            },
                          }}
                          render={({ field: timeField }) => (
                            <div className="space-y-1">
                              <Label className="text-xs">Hora de Fin</Label>
                              <Input
                                {...timeField}
                                type="time"
                                disabled={isSubmitting}
                              />
                            </div>
                          )}
                        />

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeWeeklyTimeRange(index)}
                          disabled={isSubmitting}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  {weeklyTimeRangesErrorMessage && (
                    <p className="text-sm text-red-500">
                      {weeklyTimeRangesErrorMessage}
                    </p>
                  )}
                </div>
              )}

              {watchedRecurrencePattern === 'monthly' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Día del Mes</Label>
                    <Controller
                      name="recurrenceConfig.dayOfMonth"
                      control={control}
                      rules={{
                        validate: (value) => {
                          if (
                            watchedRecurrencePattern !== 'monthly' ||
                            value === undefined
                          ) {
                            return 'El dia del mes es requerido';
                          }

                          return (
                            (value >= 1 && value <= 31) ||
                            'El dia del mes debe estar entre 1 y 31'
                          );
                        },
                      }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          type="number"
                          min="1"
                          max="31"
                          placeholder="15"
                          disabled={isSubmitting}
                          onChange={(e) =>
                            field.onChange(
                              parseInt(e.target.value) || undefined,
                            )
                          }
                        />
                      )}
                    />
                    {recurrenceDayOfMonthErrorMessage && (
                      <p className="text-sm text-red-500">
                        {recurrenceDayOfMonthErrorMessage}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Max Occurrences */}
              <div className="space-y-2">
                <Label>Máximo de Ocurrencias (opcional)</Label>
                <Controller
                  name="recurrenceConfig.maxOccurrences"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="number"
                      min="1"
                      placeholder="Sin límite"
                      disabled={isSubmitting}
                      onChange={(e) =>
                        field.onChange(parseInt(e.target.value) || undefined)
                      }
                    />
                  )}
                />
              </div>
            </TabsContent>
          </Tabs>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                'Guardar Horarios'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
