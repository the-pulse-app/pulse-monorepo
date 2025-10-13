import { useState, useEffect } from 'react';
import {
  useScheduleAdminControllerCreateSchedule,
  useScheduleAdminControllerGetSchedulesByActivityId,
  useScheduleAdminControllerUpdateSchedule,
  useScheduleAdminControllerDeleteSchedule,
} from '@pulse/api-client/react';
// Define a simplified type for the API response
interface ApiScheduleResponse {
  id: string;
  activityId: string;
  type: 'single' | 'multiple' | 'recurring';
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
}
import { type ScheduleData } from '@/components/ScheduleBuilder';

interface UseScheduleIntegrationProps {
  activityId?: string;
  setValue: any; // Simplified for now
  watch: any; // Simplified for now
}

// Convert API response to local ScheduleData format
function convertApiScheduleToScheduleData(
  apiSchedule: ApiScheduleResponse,
): ScheduleData {
  const scheduleData: ScheduleData = {
    type: apiSchedule.type as 'multiple' | 'recurring',
    name: apiSchedule.name as string | undefined,
    description: apiSchedule.description as string | undefined,
  };

  // Handle occurrences for multiple type
  if (apiSchedule.occurrences && Array.isArray(apiSchedule.occurrences)) {
    scheduleData.occurrences = (apiSchedule.occurrences as any[]).map(
      (occurrence: any) => ({
        startDate: new Date(occurrence.startDate),
        endDate: new Date(occurrence.endDate),
        maxOccupancy: occurrence.maxOccupancy || 20,
      }),
    );
  }

  // Handle recurrence data
  if (apiSchedule.recurrencePattern) {
    scheduleData.recurrencePattern = apiSchedule.recurrencePattern as
      | 'daily'
      | 'weekly'
      | 'monthly';
  }
  if (apiSchedule.recurrenceStart) {
    scheduleData.recurrenceStart = new Date(
      apiSchedule.recurrenceStart as string,
    );
  }
  if (apiSchedule.recurrenceEnd) {
    scheduleData.recurrenceEnd = new Date(apiSchedule.recurrenceEnd as string);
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
  const [showScheduleBuilder, setShowScheduleBuilder] = useState(false);

  // API hooks
  const createScheduleMutation = useScheduleAdminControllerCreateSchedule();
  const updateScheduleMutation = useScheduleAdminControllerUpdateSchedule();
  const deleteScheduleMutation = useScheduleAdminControllerDeleteSchedule();
  const { data: existingSchedules, refetch: refetchSchedules } =
    useScheduleAdminControllerGetSchedulesByActivityId(
      { activityId: activityId || '' },
      {
        query: { enabled: !!activityId, queryKey: ['schedules', activityId] },
      },
    );

  // Initialize scheduleData from existing API data
  useEffect(() => {
    if (
      existingSchedules?.schedules &&
      existingSchedules.schedules.length > 0
    ) {
      // Use the first schedule (assuming one schedule per activity for now)
      const apiSchedule = existingSchedules.schedules[0];
      const convertedSchedule = convertApiScheduleToScheduleData(apiSchedule);
      setScheduleData(convertedSchedule);
    } else {
      // No existing schedule found, reset to null
      setScheduleData(null);
    }
  }, [existingSchedules]);

  // Get current form dates
  const currentStartDate = watch('startDate');
  const currentEndDate = watch('endDate');

  // Calculate date range from schedule data
  const calculateScheduleDateRange = (data: ScheduleData) => {
    let scheduleStartDate: Date | undefined;
    let scheduleEndDate: Date | undefined;

    if (
      data.type === 'multiple' &&
      data.occurrences &&
      data.occurrences.length > 0
    ) {
      // For multiple occurrences, find the earliest start and latest end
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
      // For recurring patterns, use the recurrence date range
      scheduleStartDate = data.recurrenceStart;
      scheduleEndDate = data.recurrenceEnd;
    }

    return { scheduleStartDate, scheduleEndDate };
  };

  // Handle schedule save
  const handleScheduleSave = async (data: ScheduleData) => {
    setScheduleData(data);
    setShowScheduleBuilder(false);

    // Update form's start and end dates based on schedule data
    const { scheduleStartDate, scheduleEndDate } =
      calculateScheduleDateRange(data);

    if (scheduleStartDate) {
      setValue('startDate', scheduleStartDate);
    }
    if (scheduleEndDate) {
      setValue('endDate', scheduleEndDate);
    }

    // If we have an activityId, save to the API
    if (activityId) {
      try {
        if (
          existingSchedules?.schedules &&
          existingSchedules.schedules.length > 0
        ) {
          // Update existing schedule
          const existingScheduleId = existingSchedules.schedules[0].id;
          await updateScheduleForActivity(existingScheduleId, data);
        } else {
          // Create new schedule
          await createScheduleForActivity(activityId, data);
        }
      } catch (error) {
        console.error('Error saving schedule:', error);
        // Optionally show error to user
      }
    }
  };

  // Handle schedule removal
  const handleScheduleRemove = async () => {
    if (scheduleData && activityId && existingSchedules?.schedules?.[0]?.id) {
      try {
        await deleteScheduleMutation.mutateAsync({
          id: existingSchedules.schedules[0].id,
        });
        setScheduleData(null);
        await refetchSchedules();
      } catch (error) {
        console.error('Error deleting schedule:', error);
      }
    } else {
      // If no saved schedule yet, just clear the local state
      setScheduleData(null);
    }
  };

  // Create schedule after activity is created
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

      await createScheduleMutation.mutateAsync({ data: schedulePayload });
      await refetchSchedules();
    } catch (error) {
      console.error('Error creating schedule:', error);
      throw error;
    }
  };

  // Update existing schedule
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

      await updateScheduleMutation.mutateAsync({
        id: scheduleId,
        data: schedulePayload,
      });
      await refetchSchedules();
    } catch (error) {
      console.error('Error updating schedule:', error);
      throw error;
    }
  };

  // Get initial data for schedule builder
  const getScheduleBuilderInitialData = (): ScheduleData => {
    if (scheduleData) {
      return scheduleData;
    }

    // Create default data from current form values
    const startDate =
      currentStartDate instanceof Date ? currentStartDate : new Date();
    const endDate =
      currentEndDate instanceof Date
        ? currentEndDate
        : new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours later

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
    // State
    scheduleData,
    showScheduleBuilder,
    setShowScheduleBuilder,
    existingSchedules,

    // Handlers
    handleScheduleSave,
    handleScheduleRemove,
    createScheduleForActivity,
    updateScheduleForActivity,

    // Utilities
    getScheduleBuilderInitialData,
    isScheduleActive: !!scheduleData,

    // Loading states
    isCreatingSchedule: createScheduleMutation.isPending,
    isUpdatingSchedule: updateScheduleMutation.isPending,
    isDeletingSchedule: deleteScheduleMutation.isPending,
  };
}
