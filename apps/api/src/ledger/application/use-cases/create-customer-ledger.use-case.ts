import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserProfileType } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';

@Injectable()
export class CreateCustomerLedgerUseCase {
  constructor(private readonly profileRepository: ProfileRepositoryInterface) {}

  async execute(
    profileId: string,
  ): Promise<{ profileId: string; ledgerId: string }> {
    const profile = await this.profileRepository.findById(profileId);

    if (!profile) {
      throw new NotFoundException('No encontramos el perfil');
    }

    if (profile.type !== UserProfileType.customer) {
      throw new BadRequestException('El perfil tiene que ser de cliente');
    }

    if (profile.ledgerId) {
      if (profile.unassignedAt) {
        const reactivatedProfile = await this.profileRepository.update(
          profile.id,
          {
            unassignedAt: null,
          },
        );

        return {
          profileId: reactivatedProfile.id,
          ledgerId: reactivatedProfile.ledgerId!,
        };
      }

      return {
        profileId: profile.id,
        ledgerId: profile.ledgerId,
      };
    }

    const updatedProfile = await this.profileRepository.update(profile.id, {
      ledgerId: uuidv4(),
    });

    return {
      profileId: updatedProfile.id,
      ledgerId: updatedProfile.ledgerId!,
    };
  }
}
