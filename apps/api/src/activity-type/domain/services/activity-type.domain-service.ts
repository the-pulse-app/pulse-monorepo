import { Injectable } from '@nestjs/common';
import { ActivityType } from '@prisma/client';

@Injectable()
export class ActivityTypeDomainService {
  validateActivityTypeCreation(existingActivityType: ActivityType | null): {
    canCreate: boolean;
    reason?: string;
  } {
    if (existingActivityType) {
      return {
        canCreate: false,
        reason: 'Activity type with this name already exists',
      };
    }

    return { canCreate: true };
  }

  validateActivityTypeUpdate(
    currentActivityType: ActivityType,
    newName: string,
    existingActivityTypeWithName: ActivityType | null,
  ): {
    canUpdate: boolean;
    reason?: string;
  } {
    // If there's an existing activity type with the new name and it's not the current one
    if (
      existingActivityTypeWithName &&
      existingActivityTypeWithName.id !== currentActivityType.id
    ) {
      return {
        canUpdate: false,
        reason: 'Activity type with this name already exists',
      };
    }

    return { canUpdate: true };
  }
}
