import { SetMetadata } from '@nestjs/common';
import { UserProfileType } from '@prisma/client';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserProfileType[]) =>
  SetMetadata(ROLES_KEY, roles);
