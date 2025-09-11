import { Injectable } from '@nestjs/common';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { UserProfile, UserProfileStatus } from '@prisma/client';

@Injectable()
export class GetUserProfilesUseCase {
  constructor(private readonly profileRepository: ProfileRepositoryInterface) {}

  async execute(userId: string): Promise<UserProfile[]> {
    // Get all profiles for the user
    const allProfiles = await this.profileRepository.findAllByUserId(userId);

    // Filter to only return active profiles
    const activeProfiles = allProfiles.filter(
      (profile) =>
        profile.status === UserProfileStatus.active ||
        profile.status === UserProfileStatus.pending,
    );

    return activeProfiles;
  }

  async executeAll(userId: string): Promise<UserProfile[]> {
    // Get all profiles regardless of status
    return this.profileRepository.findAllByUserId(userId);
  }
}
