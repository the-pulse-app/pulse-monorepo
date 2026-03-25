import { Injectable, NotFoundException } from '@nestjs/common';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { UpdateProfileDto } from '@/profile/presentation/dtos/update-profile.dto';
import { UserProfile } from '@prisma/client';
import {
  buildProfileUpdateData,
  ProfilePersistenceOptions,
} from '@/profile/application/profile-persistence.utils';

@Injectable()
export class UpdateProfileUseCase {
  constructor(private readonly profileRepository: ProfileRepositoryInterface) {}

  async execute(
    profileId: string,
    data: UpdateProfileDto,
    options?: ProfilePersistenceOptions,
  ): Promise<UserProfile> {
    // Check if profile exists
    const existingProfile = await this.profileRepository.findById(profileId);

    if (!existingProfile) {
      throw new NotFoundException(
        `No encontramos el perfil con ID ${profileId}`,
      );
    }

    // Update the profile
    return this.profileRepository.update(
      profileId,
      buildProfileUpdateData(existingProfile, data, options),
    );
  }
}
