import { UserProfile, UserProfileType } from '@prisma/client';

export interface RequestUser {
  id: string; // Supabase user ID
  email: string;
  userType: UserProfileType;
  appUserId: string; // Our app's user ID
  profiles: UserProfile[];
  profileCount: number;
  userRole: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: RequestUser;
    }
  }
}
