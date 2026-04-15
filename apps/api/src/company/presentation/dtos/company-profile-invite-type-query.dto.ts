import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import {
  COMPANY_PROFILE_INVITE_TYPES,
  type CompanyProfileInviteType,
} from '@/company/presentation/dtos/create-company-profile-invite.dto';

export class CompanyProfileInviteTypeQueryDto {
  @ApiProperty({
    enum: COMPANY_PROFILE_INVITE_TYPES,
    example: 'employee',
  })
  @IsIn(COMPANY_PROFILE_INVITE_TYPES, {
    message: 'El tipo de invitación no es válido',
  })
  inviteType: CompanyProfileInviteType;
}
