import { Injectable, NotFoundException } from '@nestjs/common';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { UpdateProfileDto } from '@/profile/presentation/dtos/update-profile.dto';
import { UserProfile } from '@prisma/client';

@Injectable()
export class UpdateProfileUseCase {
  constructor(private readonly profileRepository: ProfileRepositoryInterface) {}

  async execute(
    profileId: string,
    data: UpdateProfileDto,
  ): Promise<UserProfile> {
    // Check if profile exists
    const existingProfile = await this.profileRepository.findById(profileId);

    if (!existingProfile) {
      throw new NotFoundException(`Profile with ID ${profileId} not found`);
    }

    // Update the profile
    return this.profileRepository.update(profileId, {
      ...(data.type && { type: data.type }),
      ...(data.name && { name: data.name }),
      ...(data.avatar !== undefined && { avatar: data.avatar }),
      ...(data.status && { status: data.status }),
      updatedAt: new Date(),
    });
  }
}
