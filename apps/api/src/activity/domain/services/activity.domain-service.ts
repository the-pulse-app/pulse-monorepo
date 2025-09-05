import { Injectable } from '@nestjs/common';
import { Activity } from '@prisma/client';
import {
  ActivityValidationResult,
  ActivityUpdateValidationResult,
  ActivityStatus,
} from '@/activity/application/types/activity.types';

@Injectable()
export class ActivityDomainService {
  /**
   * Validates if an activity can be created (business logic only)
   */
  validateActivityCreation(
    startDate: Date,
    endDate: Date,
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

    return { canCreate: true };
  }

  /**
   * Validates if an activity can be updated
   */
  validateActivityUpdate(
    existingActivity: Activity | null,
    updateData: any,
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
    if (existingActivity.status === ActivityStatus.COMPLETED) {
      return {
        canUpdate: false,
        reason: 'Cannot update completed activities',
      };
    }

    return { canUpdate: true };
  }

  /**
   * Validates if an activity can be deleted
   */
  validateActivityDeletion(
    activity: Activity | null,
  ): ActivityValidationResult {
    if (!activity) {
      return {
        canCreate: false,
        reason: 'Activity not found',
      };
    }

    // Cannot delete completed activities
    if (activity.status === ActivityStatus.COMPLETED) {
      return {
        canCreate: false,
        reason: 'Cannot delete completed activities',
      };
    }

    // Check if activity has started
    const now = new Date();
    if (activity.startDate <= now) {
      return {
        canCreate: false,
        reason: 'Cannot delete activities that have already started',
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
      activity.startDate > now && activity.status === ActivityStatus.PUBLISHED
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
      activity.status === ActivityStatus.PUBLISHED
    );
  }

  /**
   * Calculates activity duration in minutes
   */
  calculateDuration(activity: Activity): number {
    const diffMs = activity.endDate.getTime() - activity.startDate.getTime();
    return Math.floor(diffMs / (1000 * 60)); // Convert to minutes
  }
}
