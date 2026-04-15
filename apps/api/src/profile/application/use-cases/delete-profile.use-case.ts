import { Injectable, NotFoundException } from '@nestjs/common';
import { UserProfileStatus } from '@prisma/client';
import { AuthService } from '@/auth/auth.service';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';

@Injectable()
export class DeleteProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepositoryInterface,
    private readonly authService: AuthService,
  ) {}

  async execute(profileId: string): Promise<void> {
    const profile = await this.profileRepository.findById(profileId);

    if (!profile) {
      throw new NotFoundException(
        `No encontramos el perfil con ID ${profileId}`,
      );
    }

    if (!profile.userId) {
      throw new NotFoundException(
        'No podemos eliminar una invitación pendiente desde este flujo',
      );
    }

    if (profile.status !== UserProfileStatus.deleted) {
      await this.profileRepository.update(profile.id, {
        status: UserProfileStatus.deleted,
        updatedAt: new Date(),
      });
    }

    const remainingActiveProfiles = (
      await this.profileRepository.findAllByUserId(profile.userId)
    ).filter(
      (currentProfile) =>
        currentProfile.id !== profile.id &&
        currentProfile.status !== UserProfileStatus.deleted,
    );

    if (remainingActiveProfiles.length === 0) {
      await this.authService.deleteUser(profile.userId);
    }
  }
}
