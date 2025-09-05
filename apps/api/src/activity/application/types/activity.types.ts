import { ActivityWithRelations } from '@/activity/domain/interfaces/activity.repository-interface';

// Response types for use cases
export interface CreateActivityResponse {
  message: string;
  activity: ActivityWithRelations;
}

export interface FindActivityResponse {
  activity: ActivityWithRelations | null;
}

export interface FindActivitiesResponse {
  activities: ActivityWithRelations[];
}

export interface UpdateActivityResponse {
  message: string;
  activity: ActivityWithRelations;
}

export interface DeleteActivityResponse {
  message: string;
}

// Domain validation types
export interface ActivityValidationResult {
  canCreate: boolean;
  reason?: string;
}

export interface ActivityUpdateValidationResult {
  canUpdate: boolean;
  reason?: string;
}

// Activity status enum for type safety
export enum ActivityStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}
