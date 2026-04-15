import { Injectable, NotFoundException } from '@nestjs/common';
import { ClaimInviteProfileUseCase } from '@/profile/application/use-cases/claim-invite-profile.use-case';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import {
  UserProfile,
  UserProfileStatus,
  UserProfileType,
} from '@prisma/client';

@Injectable()
export class FindProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepositoryInterface,
    private readonly claimInviteProfileUseCase: ClaimInviteProfileUseCase,
  ) {}

  async execute(
    userId: string,
    allowedTypes?: UserProfileType[],
    email?: string,
  ): Promise<UserProfile> {
    let profile = await this.profileRepository.find({
      userId,
      status: UserProfileStatus.active,
      ...(allowedTypes && { type: { in: allowedTypes } }),
    });

    if (!profile && email) {
      profile = await this.claimInviteProfileUseCase.execute({
        userId,
        email,
        allowedTypes,
      });
    }

    if (!profile) {
      throw new NotFoundException(
        `No encontramos el perfil para el usuario ${userId}`,
      );
    }

    return profile;
  }
}
