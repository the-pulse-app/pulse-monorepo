import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  UserProfile,
  UserProfileStatus,
  UserProfileType,
} from '@prisma/client';
import { ProfileLifecycleEmailService } from '@/profile/application/services/profile-lifecycle-email.service';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { normalizeEmail } from '@/profile/application/profile-email.utils';

@Injectable()
export class ClaimInviteProfileUseCase {
  constructor(
    private readonly profileRepository: ProfileRepositoryInterface,
    private readonly profileLifecycleEmailService: ProfileLifecycleEmailService,
  ) {}

  async execute(params: {
    userId: string;
    email: string;
    allowedTypes?: UserProfileType[];
  }): Promise<UserProfile | null> {
    const normalizedEmail = normalizeEmail(params.email);

    const invites = await this.profileRepository.findMany({
      inviteEmail: normalizedEmail,
      userId: null,
      claimedAt: null,
      status: UserProfileStatus.pending,
      unassignedAt: null,
      ...(params.allowedTypes?.length
        ? { type: { in: params.allowedTypes } }
        : {}),
    });

    if (invites.length === 0) {
      return null;
    }

    if (invites.length > 1) {
      throw new ConflictException(
        'Encontramos más de una invitación pendiente para este email. Resolvelo desde operaciones antes de continuar.',
      );
    }

    const invite = invites[0];
    const claimed = await this.profileRepository.claimPendingInvite({
      profileId: invite.id,
      userId: params.userId,
    });

    if (!claimed) {
      throw new InternalServerErrorException(
        'No pudimos reclamar la invitación',
      );
    }

    if (claimed.userId && claimed.userId !== params.userId) {
      throw new ConflictException(
        'La invitación ya fue reclamada por otra persona usuaria',
      );
    }

    if (claimed.userId === params.userId) {
      await this.profileLifecycleEmailService.sendWelcomeForProfile(claimed);
      return claimed;
    }

    throw new InternalServerErrorException(
      'La invitación quedó en un estado inesperado',
    );
  }
}
