import { Injectable, ConflictException } from '@nestjs/common';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { CreateProfileDto } from '@/profile/presentation/dtos/create-profile.dto';
import { UserProfile, UserProfileStatus } from '@prisma/client';
import {
  buildProfileCreateData,
  ProfilePersistenceOptions,
} from '@/profile/application/profile-persistence.utils';
import { ProfileLifecycleEmailService } from '@/profile/application/services/profile-lifecycle-email.service';

@Injectable()
export class CreateProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepositoryInterface,
    private readonly profileLifecycleEmailService: ProfileLifecycleEmailService,
  ) {}

  async execute(
    userId: string,
    data: CreateProfileDto,
    options?: ProfilePersistenceOptions,
  ): Promise<UserProfile> {
    const existingProfile = await this.profileRepository.find({
      userId,
      type: data.type,
    });

    if (existingProfile) {
      throw new ConflictException('La persona usuaria ya tiene un perfil');
    }

    // Create new profile
    const profile = await this.profileRepository.create({
      user: { connect: { id: userId } },
      status: UserProfileStatus.active,
      ...buildProfileCreateData(data, options),
    });

    await this.profileLifecycleEmailService.sendWelcomeForProfile(profile);

    return profile;
  }
}
