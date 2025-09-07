import { Injectable } from '@nestjs/common';
import { User, UserId } from '@/user/domain/entities/user.entity';
import { User as PrismaUser, UserProfile } from '@prisma/client';

type PrismaUserWithProfile = PrismaUser & {
  profile?: UserProfile | null;
};

@Injectable()
export class UserPrismaMapper {
  toDomain(prismaUser: PrismaUserWithProfile): User {
    return new User(
      UserId.fromString(prismaUser.id),
      prismaUser.userType,
      prismaUser.auth,
      prismaUser.sessionManagement,
      prismaUser.permissions,
      prismaUser.googleId,
      prismaUser.appleId,
      prismaUser.createdAt,
      prismaUser.updatedAt,
    );
  }

  toPersistence(user: User): Omit<PrismaUser, 'createdAt' | 'updatedAt'> {
    return {
      id: user.getId().getValue(),
      userType: user.getUserType(),
      auth: user.getAuth(),
      sessionManagement: user.getSessionManagement(),
      permissions: user.getPermissions(),
      googleId: user.getGoogleId(),
      appleId: user.getAppleId(),
    };
  }
}
