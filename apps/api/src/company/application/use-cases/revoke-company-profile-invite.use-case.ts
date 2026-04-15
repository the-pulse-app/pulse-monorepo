import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserProfileStatus, UserProfileType } from '@prisma/client';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';

@Injectable()
export class RevokeCompanyProfileInviteUseCase {
  constructor(private readonly profileRepository: ProfileRepositoryInterface) {}

  async execute(params: {
    profileId: string;
    companyId: string;
    inviteType: 'employee' | 'employer';
  }) {
    const targetType =
      params.inviteType === 'employer'
        ? UserProfileType.employer
        : UserProfileType.customer;
    const profile = await this.profileRepository.findById(params.profileId);

    if (!profile || profile.companyId !== params.companyId) {
      throw new NotFoundException('No encontramos la invitación');
    }

    if (profile.type !== targetType) {
      throw new BadRequestException(
        'La invitación no coincide con el tipo esperado',
      );
    }

    if (profile.userId || profile.claimedAt || profile.status !== 'pending') {
      throw new BadRequestException('La invitación ya no está pendiente');
    }

    return this.profileRepository.update(profile.id, {
      status: UserProfileStatus.deleted,
      unassignedAt: new Date(),
    });
  }
}
