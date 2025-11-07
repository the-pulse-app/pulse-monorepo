import { useState, useEffect } from 'react';
import {
  useScheduleAdminControllerCreateSchedule,
  useScheduleAdminControllerGetSchedulesByActivityId,
  useScheduleAdminControllerUpdateSchedule,
  useScheduleAdminControllerDeleteSchedule,
  useScheduleAdminControllerUpdateScheduleSlot,
  useScheduleAdminControllerDeleteScheduleSlot,
} from '@pulse/api-client/react';
import { type ScheduleData } from '@/components/ScheduleBuilder';

type ScheduleTypeApi = 'single' | 'multiple' | 'recurring';

type ApiScheduleSlotResponse = {
  id: string;
  scheduleId: string;
  startDate: string;
  endDate: string;
  maxOccupancy: number;
  availableOccupancy: number;
  isActive: boolean;
};

type ApiScheduleResponse = {
  id: string;
  activityId: string;
  type: ScheduleTypeApi;
  name?: any;
  description?: any;
  startDate?: any;
  endDate?: any;
  occurrences?: any;
  recurrencePattern?: any;
  recurrenceStart?: any;
  recurrenceEnd?: any;
  recurrenceConfig?: any;
  createdAt: string;
  updatedAt: string;
  slots?: ApiScheduleSlotResponse[];
};

export type ScheduleSlotSummary = ApiScheduleSlotResponse;

interface UseScheduleIntegrationProps {
  activityId?: string;
  setValue: (field: string, value: unknown) => void;
  watch: (field: string) => unknown;
}

function convertApiScheduleToScheduleData(
  apiSchedule: ApiScheduleResponse,
): ScheduleData {
  const scheduleData: ScheduleData = {
    type: apiSchedule.type as 'multiple' | 'recurring',
    name: apiSchedule.name as string | undefined,
    description: apiSchedule.description as string | undefined,
  };

  if (apiSchedule.occurrences && Array.isArray(apiSchedule.occurrences)) {
    scheduleData.occurrences = (apiSchedule.occurrences as any[]).map(
      (occurrence: any) => ({
        startDate: new Date(occurrence.startDate),
        endDate: new Date(occurrence.endDate),
        maxOccupancy: occurrence.maxOccupancy || 20,
      }),
    );
  }

  if (apiSchedule.recurrencePattern) {
    scheduleData.recurrencePattern = apiSchedule.recurrencePattern as
      | 'daily'
      | 'weekly'
      | 'monthly';
  }

  if (apiSchedule.recurrenceStart) {
    scheduleData.recurrenceStart = new Date(apiSchedule.recurrenceStart);
  }

  if (apiSchedule.recurrenceEnd) {
    scheduleData.recurrenceEnd = new Date(apiSchedule.recurrenceEnd);
  }

  if (apiSchedule.recurrenceConfig) {
    scheduleData.recurrenceConfig = apiSchedule.recurrenceConfig as any;
  }

  return scheduleData;
}

export function useScheduleIntegration({
  activityId,
  setValue,
  watch,
}: UseScheduleIntegrationProps) {
  const [scheduleData, setScheduleData] = useState<ScheduleData | null>(null);
  const [scheduleSlots, setScheduleSlots] = useState<ScheduleSlotSummary[]>([]);
  const [showScheduleBuilder, setShowScheduleBuilder] = useState(false);
  const [slotActionState, setSlotActionState] = useState<{
    togglingId: string | null;
    deletingId: string | null;
  }>({ togglingId: null, deletingId: null });

  const createScheduleMutation = useScheduleAdminControllerCreateSchedule();
  const updateScheduleMutation = useScheduleAdminControllerUpdateSchedule();
  const deleteScheduleMutation = useScheduleAdminControllerDeleteSchedule();
  const updateScheduleSlotMutation =
    useScheduleAdminControllerUpdateScheduleSlot();
  const deleteScheduleSlotMutation =
    useScheduleAdminControllerDeleteScheduleSlot();

  const { data: existingSchedules, refetch: refetchSchedules } =
    useScheduleAdminControllerGetSchedulesByActivityId(
      { activityId: activityId || '' },
      {
        query: {
          enabled: !!activityId,
          queryKey: ['schedules', activityId],
        },
      },
    );

  useEffect(() => {
    if (
      existingSchedules?.schedules &&
      existingSchedules.schedules.length > 0
    ) {
      const apiSchedule = existingSchedules.schedules[0];
      const convertedSchedule = convertApiScheduleToScheduleData(apiSchedule);
      setScheduleData(convertedSchedule);
      setScheduleSlots(apiSchedule.slots || []);
    } else {
      setScheduleData(null);
      setScheduleSlots([]);
    }
    setSlotActionState({ togglingId: null, deletingId: null });
  }, [existingSchedules]);

  const currentStartDate = watch('startDate');
  const currentEndDate = watch('endDate');

  const calculateScheduleDateRange = (data: ScheduleData) => {
    let scheduleStartDate: Date | undefined;
    let scheduleEndDate: Date | undefined;

    if (
      data.type === 'multiple' &&
      data.occurrences &&
      data.occurrences.length > 0
    ) {
      const sortedByStart = [...data.occurrences].sort(
        (a, b) => a.startDate.getTime() - b.startDate.getTime(),
      );
      const sortedByEnd = [...data.occurrences].sort(
        (a, b) => b.endDate.getTime() - a.endDate.getTime(),
      );
      scheduleStartDate = sortedByStart[0].startDate;
      scheduleEndDate = sortedByEnd[0].endDate;
    } else if (
      data.type === 'recurring' &&
      data.recurrenceStart &&
      data.recurrenceEnd
    ) {
      scheduleStartDate = data.recurrenceStart;
      scheduleEndDate = data.recurrenceEnd;
    }

    return { scheduleStartDate, scheduleEndDate };
  };

  const handleScheduleSave = async (data: ScheduleData) => {
    setScheduleData(data);
    setShowScheduleBuilder(false);

    const { scheduleStartDate, scheduleEndDate } =
      calculateScheduleDateRange(data);

    if (scheduleStartDate) {
      setValue('startDate', scheduleStartDate);
    }
    if (scheduleEndDate) {
      setValue('endDate', scheduleEndDate);
    }

    if (activityId) {
      try {
        if (
          existingSchedules?.schedules &&
          existingSchedules.schedules.length > 0
        ) {
          const existingScheduleId = existingSchedules.schedules[0].id;
          await updateScheduleForActivity(existingScheduleId, data);
        } else {
          await createScheduleForActivity(activityId, data);
        }
        await refetchSchedules();
      } catch (error) {
        console.error('Error saving schedule:', error);
      }
    }
  };

  const handleScheduleRemove = async () => {
    if (scheduleData && activityId && existingSchedules?.schedules?.[0]?.id) {
      try {
        await deleteScheduleMutation.mutateAsync({
          id: existingSchedules.schedules[0].id,
        });
        setScheduleData(null);
        setScheduleSlots([]);
        await refetchSchedules();
      } catch (error) {
        console.error('Error deleting schedule:', error);
      }
    } else {
      setScheduleData(null);
      setScheduleSlots([]);
    }
  };

  const createScheduleForActivity = async (
    activityId: string,
    data: ScheduleData,
  ) => {
    try {
      const schedulePayload = {
        activityId,
        type: data.type,
        name: data.name,
        description: data.description,
        occurrences: data.occurrences?.map((occ) => ({
          startDate: occ.startDate.toISOString(),
          endDate: occ.endDate.toISOString(),
          maxOccupancy: occ.maxOccupancy || 20,
        })),
        recurrencePattern: data.recurrencePattern,
        recurrenceStart: data.recurrenceStart?.toISOString(),
        recurrenceEnd: data.recurrenceEnd?.toISOString(),
        recurrenceConfig: data.recurrenceConfig
          ? {
              ...data.recurrenceConfig,
              daysOfWeek: data.recurrenceConfig.daysOfWeek?.map((day) =>
                day.toString(),
              ),
              endDate: data.recurrenceConfig.endDate?.toISOString(),
            }
          : undefined,
      };

      const response = await createScheduleMutation.mutateAsync({
        data: schedulePayload,
      });
      setScheduleSlots(response.slots || []);
    } catch (error) {
      console.error('Error creating schedule:', error);
      throw error;
    }
  };

  const updateScheduleForActivity = async (
    scheduleId: string,
    data: ScheduleData,
  ) => {
    try {
      const schedulePayload = {
        name: data.name,
        description: data.description,
        occurrences: data.occurrences?.map((occ) => ({
          startDate: occ.startDate.toISOString(),
          endDate: occ.endDate.toISOString(),
          maxOccupancy: occ.maxOccupancy || 20,
        })),
        recurrencePattern: data.recurrencePattern,
        recurrenceStart: data.recurrenceStart?.toISOString(),
        recurrenceEnd: data.recurrenceEnd?.toISOString(),
        recurrenceConfig: data.recurrenceConfig
          ? {
              ...data.recurrenceConfig,
              daysOfWeek: data.recurrenceConfig.daysOfWeek?.map((day) =>
                day.toString(),
              ),
              endDate: data.recurrenceConfig.endDate?.toISOString(),
            }
          : undefined,
      };

      const response = await updateScheduleMutation.mutateAsync({
        id: scheduleId,
        data: schedulePayload,
      });
      setScheduleSlots(response.slots || []);
    } catch (error) {
      console.error('Error updating schedule:', error);
      throw error;
    }
  };

  const handleSlotToggle = async (
    slotId: string,
    isActive: boolean,
  ): Promise<void> => {
    try {
      setSlotActionState((prev) => ({ ...prev, togglingId: slotId }));
      const response = await updateScheduleSlotMutation.mutateAsync({
        slotId,
        data: { isActive },
      });

      if (response.slot) {
        setScheduleSlots((prev) =>
          prev.map((slot) =>
            slot.id === slotId
              ? {
                  ...slot,
                  isActive: response.slot.isActive,
                  availableOccupancy: response.slot.availableOccupancy,
                  maxOccupancy: response.slot.maxOccupancy,
                }
              : slot,
          ),
        );
      }
      await refetchSchedules();
    } catch (error) {
      console.error('Error updating schedule slot:', error);
    } finally {
      setSlotActionState((prev) => ({ ...prev, togglingId: null }));
    }
  };

  const handleSlotDelete = async (slotId: string): Promise<void> => {
    try {
      setSlotActionState((prev) => ({ ...prev, deletingId: slotId }));
      await deleteScheduleSlotMutation.mutateAsync({ slotId });
      setScheduleSlots((prev) => prev.filter((slot) => slot.id !== slotId));
      await refetchSchedules();
    } catch (error) {
      console.error('Error deleting schedule slot:', error);
    } finally {
      setSlotActionState((prev) => ({ ...prev, deletingId: null }));
    }
  };

  const getScheduleBuilderInitialData = (): ScheduleData => {
    if (scheduleData) {
      return scheduleData;
    }

    const startDate =
      currentStartDate instanceof Date ? currentStartDate : new Date();
    const endDate =
      currentEndDate instanceof Date
        ? currentEndDate
        : new Date(Date.now() + 2 * 60 * 60 * 1000);

    return {
      type: 'multiple',
      occurrences: [
        {
          startDate,
          endDate,
          maxOccupancy: 20,
        },
      ],
      recurrenceStart: startDate,
      recurrenceEnd: endDate,
    };
  };

  return {
    scheduleData,
    scheduleSlots,
    createScheduleForActivity,
    showScheduleBuilder,
    setShowScheduleBuilder,
    handleScheduleSave,
    handleScheduleRemove,
    getScheduleBuilderInitialData,
    isScheduleActive: !!scheduleData,
    isCreatingSchedule: createScheduleMutation.isPending,
    isUpdatingSchedule: updateScheduleMutation.isPending,
    isDeletingSchedule: deleteScheduleMutation.isPending,
    handleSlotToggle,
    handleSlotDelete,
    slotActionState,
  };
}
