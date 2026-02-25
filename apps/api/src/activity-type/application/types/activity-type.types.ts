import { ActivityType } from '@prisma/client';

export interface CreateActivityTypeResponse {
  message: string;
  activityType: ActivityType;
}

export interface UpdateActivityTypeResponse {
  message: string;
  activityType: ActivityType;
}
