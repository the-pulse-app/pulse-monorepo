import React from 'react';
import DropdownFilter from '../ui/DropdownFilter';
import { useQuery } from '@tanstack/react-query';
import {
  activityTypeControllerFindAllActivityTypes,
  getActivityTypeControllerFindAllActivityTypesQueryKey,
} from '@pulse/api-client/react';

interface ActivityTypeFilterProps {
  selectedActivityTypes: string[];
  onActivityTypesChange: (activityTypes: string[]) => void;
}

export default function ActivityTypeFilter({
  selectedActivityTypes,
  onActivityTypesChange,
}: ActivityTypeFilterProps) {
  const { data: activityTypesData, isPending } = useQuery({
    queryKey: getActivityTypeControllerFindAllActivityTypesQueryKey(),
    queryFn: () => activityTypeControllerFindAllActivityTypes(),
  });

  const options =
    activityTypesData?.activityTypes?.map((activityType) => ({
      id: activityType.id,
      label: activityType.name,
    })) || [];

  return (
    <DropdownFilter
      label="Actividades"
      options={options}
      selectedOptions={selectedActivityTypes}
      onSelectionChange={onActivityTypesChange}
      loading={isPending}
    />
  );
}
