import { UserProfile, UserProfileType } from '@prisma/client';

export interface RequestUser {
  id: string;
  email: string;
  appUserId: string;
  actorUserId: string;
  effectiveUserId: string;
  effectiveOrganizerId: string | null;
  isImpersonating: boolean;

  // Custom claims from JWT hook
  userRoles: UserProfileType[];
  profiles: any | null;
  hasOrganizer: boolean;
  hasCollaborator: boolean;
  hasAdmin: boolean;
  hasCustomer: boolean;
  hasAmbassador: boolean;
  hasEmployer: boolean;

  // Original Supabase metadata
  userMetadata: any;
  appMetadata: any;
}

declare global {
  namespace Express {
    interface Request {
      user?: RequestUser;
    }
  }
}
