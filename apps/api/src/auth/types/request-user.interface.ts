import { UserType } from '@prisma/client';

export interface RequestUser {
  id: string; // Supabase user ID
  email: string;
  userType: UserType;
  appUserId: string; // Our app's user ID
}

declare global {
  namespace Express {
    interface Request {
      user?: RequestUser;
    }
  }
}
