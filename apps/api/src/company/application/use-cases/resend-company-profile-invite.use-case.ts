import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserProfileType } from '@prisma/client';
// import { CompanyEmailService } from '@/company/application/services/company-email.service';
// import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';

@Injectable()
export class ResendCompanyProfileInviteUseCase {
  constructor(
    private readonly profileRepository: ProfileRepositoryInterface,
    // private readonly companyRepository: CompanyRepositoryInterface,
    // private readonly companyEmailService: CompanyEmailService,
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

    // if (params.inviteType === 'employee') {
    //   const company = await this.companyRepository.findById(params.companyId);

    //   if (company) {
    //     await this.companyEmailService.sendEmployeeInvitation({
    //       company,
    //       email: profile.inviteEmail,
    //       profileId: profile.id,
    //     });
    //   }
    // }

    return { message: 'Invitación reenviada' };
  }
}
