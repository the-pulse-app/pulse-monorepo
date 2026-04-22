import { Injectable } from '@nestjs/common';
import { Activity, ActivityStatus } from '@prisma/client';
import {
  ActivityValidationResult,
  ActivityUpdateValidationResult,
} from '@/activity/application/types/activity.types';
import { ActivityDuration } from '@/activity/domain/types/activity-duration.type';

@Injectable()
export class ActivityDomainService {
  /**
   * Validates if an activity can be created (business logic only)
   */
  validateActivityCreation(
    startDate: Date,
    endDate: Date,
    conflictingActivity?: Activity | null,
  ): ActivityValidationResult {
    // Validate dates relationship (business rule)
    if (startDate >= endDate) {
      return {
        canCreate: false,
        reason: 'Start date must be before end date',
      };
    }

    // Validate start date is not in the past (business rule)
    const now = new Date();
    if (startDate < now) {
      return {
        canCreate: false,
        reason: 'Start date cannot be in the past',
      };
    }

    if (conflictingActivity) {
      return {
        canCreate: false,
        reason: 'Ya existe otra actividad con ese nombre',
      };
    }

    return { canCreate: true };
  }

  /**
   * Validates if an activity can be updated
   */
  validateActivityUpdate(
    existingActivity: Activity | null,
    updateData: any,
    conflictingActivity?: Activity | null,
  ): ActivityUpdateValidationResult {
    if (!existingActivity) {
      return {
        canUpdate: false,
        reason: 'Activity not found',
      };
    }

    // If updating dates, validate them
    if (updateData.startDate || updateData.endDate) {
      const startDate = updateData.startDate || existingActivity.startDate;
      const endDate = updateData.endDate || existingActivity.endDate;

      if (startDate >= endDate) {
        return {
          canUpdate: false,
          reason: 'Start date must be before end date',
        };
      }
    }

    // Cannot update completed activities
    if (existingActivity.status === ActivityStatus.cancelled) {
      return {
        canUpdate: false,
        reason: 'Cannot update cancelled activities',
      };
    }

    if (conflictingActivity && conflictingActivity.id !== existingActivity.id) {
      return {
        canUpdate: false,
        reason: 'Ya existe otra actividad con ese nombre',
      };
    }

    return { canUpdate: true };
  }

  /**
   * Validates if an activity can be deleted
   */
  validateActivityDeletion(
    activity: Activity | null,
    hasSoldOrders = false,
  ): ActivityValidationResult {
    if (!activity) {
      return {
        canCreate: false,
        reason: 'Activity not found',
      };
    }

    // // Cannot delete completed activities
    // if (activity.status === ActivityStatus.active) {
    //   return {
    //     canCreate: false,
    //     reason: 'Cannot delete active activities',
    //   };
    // }

    // // Check if activity has started
    // const now = new Date();
    // if (activity.startDate <= now) {
    //   return {
    //     canCreate: false,
    //     reason: 'Cannot delete activities that have already started',
    //   };
    // }

    if (hasSoldOrders) {
      return {
        canCreate: false,
        reason: 'Cannot delete activity with sold orders',
      };
    }

    return { canCreate: true };
  }

  /**
   * Determines if an activity is upcoming
   */
  isUpcoming(activity: Activity): boolean {
    const now = new Date();
    return (
      activity.startDate > now && activity.status === ActivityStatus.active
    );
  }

  /**
   * Determines if an activity is active (currently happening)
   */
  isActive(activity: Activity): boolean {
    const now = new Date();
    return (
      activity.startDate <= now &&
      activity.endDate >= now &&
      activity.status === ActivityStatus.active
    );
  }

  /**
   * Calculates a rounded duration between two dates using hours or days.
   * Falls back to hours when the timespan is not an exact number of days.
   */
  calculateRoundedDuration(startDate: Date, endDate: Date): ActivityDuration {
    const diffMs = endDate.getTime() - startDate.getTime();

    if (diffMs <= 0) {
      return { value: 0, unit: 'hours' };
    }

    const DAY_IN_MS = 1000 * 60 * 60 * 24;
    if (diffMs % DAY_IN_MS === 0) {
      return { value: diffMs / DAY_IN_MS, unit: 'days' };
    }

    const HOUR_IN_MS = 1000 * 60 * 60;
    const roundedHours = Math.max(1, Math.round(diffMs / HOUR_IN_MS));

    return {
      value: roundedHours,
      unit: 'hours',
    };
  }
}
