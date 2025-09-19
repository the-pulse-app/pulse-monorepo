import { Injectable, ConflictException } from '@nestjs/common';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { CreateProfileDto } from '@/profile/presentation/dtos/create-profile.dto';
import { UserProfile, UserProfileStatus } from '@prisma/client';

@Injectable()
export class CreateProfileUseCase {
  constructor(private readonly profileRepository: ProfileRepositoryInterface) {}

  async execute(userId: string, data: CreateProfileDto): Promise<UserProfile> {
    const existingProfile = await this.profileRepository.find({
      userId,
      type: data.type,
    });

    if (existingProfile) {
      throw new ConflictException('User already has a profile');
    }

    // Create new profile
    return this.profileRepository.create({
      user: { connect: { id: userId } },
      type: data.type,
      name: data.name,
      avatar: data.avatar,
      status: UserProfileStatus.active,
    });
  }
}
