import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserProfileType } from '@prisma/client';
import { AuthService } from '@/auth/auth.service';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';

@Injectable()
export class ResendCompanyProfileInviteUseCase {
  constructor(
    private readonly profileRepository: ProfileRepositoryInterface,
    private readonly authService: AuthService,
  ) {}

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

    if (!profile.inviteEmail || profile.userId || profile.claimedAt) {
      throw new BadRequestException('La invitación ya fue reclamada');
    }

    await this.authService.sendMagicLink(profile.inviteEmail);
    return { message: 'Invitación reenviada' };
  }
}
