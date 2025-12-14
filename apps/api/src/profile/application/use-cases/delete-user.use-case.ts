import { Injectable, NotFoundException } from '@nestjs/common';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { AuthService } from '@/auth/auth.service';
import { UserProfileStatus } from '@prisma/client';

@Injectable()
export class DeleteUserUseCase {
  constructor(
    private readonly profileRepository: ProfileRepositoryInterface,
    private readonly authService: AuthService,
  ) {}

  async execute(userId: string): Promise<void> {
    const userProfiles = await this.profileRepository.findAllByUserId(userId);

    if (userProfiles.length === 0) {
      throw new NotFoundException(
        `No profiles found for user with ID ${userId}`,
      );
    }

    const activeProfiles = userProfiles.filter(
      (profile) => profile.status !== UserProfileStatus.deleted,
    );

    const currentProfile = activeProfiles[0];

    if (activeProfiles.length > 1) {
      await this.profileRepository.update(currentProfile.id, {
        status: UserProfileStatus.deleted,
        updatedAt: new Date(),
      });
      return;
    }

    await this.profileRepository.update(currentProfile.id, {
      status: UserProfileStatus.deleted,
      updatedAt: new Date(),
    });
    await this.authService.deleteUser(userId);
  }
}
