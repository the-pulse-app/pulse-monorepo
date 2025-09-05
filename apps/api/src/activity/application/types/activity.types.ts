import { Activity } from '@prisma/client';

// Response types for use cases
export interface CreateActivityResponse {
  message: string;
  activity: Activity;
}

export interface FindActivityResponse {
  activity: Activity | null;
}

export interface FindActivitiesResponse {
  activities: Activity[];
}

export interface UpdateActivityResponse {
  message: string;
  activity: Activity;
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
