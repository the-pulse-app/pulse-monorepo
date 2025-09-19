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

  async execute(userId: string): Promise<UserProfile> {
    const profile = await this.profileRepository.find({
      userId,
      status: UserProfileStatus.active,
      type: { in: [UserProfileType.customer, UserProfileType.ambassador] },
    });

    if (!profile) {
      throw new NotFoundException(`Profile not found for user ${userId}`);
    }

    return profile;
  }
}
