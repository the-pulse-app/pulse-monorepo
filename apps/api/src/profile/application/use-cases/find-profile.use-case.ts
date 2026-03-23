import { Injectable, NotFoundException } from '@nestjs/common';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import {
  UserProfile,
  UserProfileStatus,
  UserProfileType,
} from '@prisma/client';

@Injectable()
export class FindProfileUseCase {
  constructor(private readonly profileRepository: ProfileRepositoryInterface) {}

  async execute(
    userId: string,
    allowedTypes?: UserProfileType[],
  ): Promise<UserProfile> {
    const profile = await this.profileRepository.find({
      userId,
      status: UserProfileStatus.active,
      ...(allowedTypes && { type: { in: allowedTypes } }),
    });

    if (!profile) {
      throw new NotFoundException(
        `No encontramos el perfil para el usuario ${userId}`,
      );
    }

    return profile;
  }
}
