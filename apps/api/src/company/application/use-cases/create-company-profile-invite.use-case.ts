import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import {
  UserProfile,
  UserProfileStatus,
  UserProfileType,
} from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
// import { CompanyEmailService } from '@/company/application/services/company-email.service';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { CompanyDomainService } from '@/company/domain/services/company.domain-service';
import { CreateCompanyProfileInviteDto } from '@/company/presentation/dtos/create-company-profile-invite.dto';
import { normalizeEmail } from '@/profile/application/profile-email.utils';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';

@Injectable()
export class CreateCompanyProfileInviteUseCase {
  constructor(
    private readonly companyRepository: CompanyRepositoryInterface,
    private readonly companyDomainService: CompanyDomainService,
    private readonly profileRepository: ProfileRepositoryInterface,
    // private readonly companyEmailService: CompanyEmailService,
  ) {}

  async execute(params: {
    companyId: string;
    invitedByUserId: string;
    inviteType: 'employee' | 'employer';
    data: CreateCompanyProfileInviteDto;
  }): Promise<UserProfile> {
    const company = await this.companyRepository.findById(params.companyId);
    this.companyDomainService.validateCompanyUpdate(company);

    // if (!company) {
    //   throw new BadRequestException('No encontramos la empresa');
    // }

    const email = normalizeEmail(params.data.email);
    const targetType =
      params.inviteType === 'employer'
        ? UserProfileType.employer
        : UserProfileType.customer;

    const existingPending = await this.profileRepository.find({
      inviteEmail: email,
      type: targetType,
      userId: null,
      claimedAt: null,
      status: UserProfileStatus.pending,
      unassignedAt: null,
    });

    if (existingPending) {
      // if (params.inviteType === 'employee') {
      //   await this.companyEmailService.sendEmployeeInvitation({
      //     company,
      //     email,
      //     profileId: existingPending.id,
      //   });
      // }

      return existingPending;
    }

    const existingClaimed = await this.profileRepository.findByEmailExact(
      email,
      targetType,
    );

    if (existingClaimed) {
      throw new ConflictException(
        'Ya existe un perfil activo para ese email y ese tipo de invitación',
      );
    }

    const displayName =
      params.data.name?.trim() ||
      [params.data.firstName?.trim(), params.data.lastName?.trim()]
        .filter(Boolean)
        .join(' ')
        .trim() ||
      email;

    if (!displayName) {
      throw new BadRequestException(
        'El nombre de la invitación es obligatorio',
      );
    }

    const profile = await this.profileRepository.create({
      inviteEmail: email,
      invitedByUserId: params.invitedByUserId,
      claimedAt: null,
      status: UserProfileStatus.pending,
      type: targetType,
      company: { connect: { id: params.companyId } },
      name: displayName,
      firstName: params.data.firstName?.trim() || null,
      lastName: params.data.lastName?.trim() || null,
      ...(params.inviteType === 'employee' ? { ledgerId: uuidv4() } : {}),
    });

    // if (params.inviteType === 'employee') {
    //   await this.companyEmailService.sendEmployeeInvitation({
    //     company,
    //     email,
    //     profileId: profile.id,
    //   });
    // }

    return profile;
  }
}
