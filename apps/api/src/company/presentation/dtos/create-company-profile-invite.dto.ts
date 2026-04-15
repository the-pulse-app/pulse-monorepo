import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString } from 'class-validator';

export const COMPANY_PROFILE_INVITE_TYPES = ['employee', 'employer'] as const;
export type CompanyProfileInviteType =
  (typeof COMPANY_PROFILE_INVITE_TYPES)[number];

export class CreateCompanyProfileInviteDto {
  @ApiProperty({
    description: 'Tipo de invitación',
    enum: COMPANY_PROFILE_INVITE_TYPES,
    example: 'employee',
  })
  @IsIn(COMPANY_PROFILE_INVITE_TYPES, {
    message: 'El tipo de invitación no es válido',
  })
  inviteType: CompanyProfileInviteType;

  @ApiProperty({
    description: 'Email de la persona invitada',
    example: 'persona@empresa.com',
  })
  @IsEmail({}, { message: 'Ingresá un email válido' })
  email: string;

  @ApiPropertyOptional({
    description: 'Nombre visible para bootstrap del perfil',
    example: 'María Pérez',
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: 'Nombre para bootstrap del perfil',
    example: 'María',
  })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiPropertyOptional({
    description: 'Apellido para bootstrap del perfil',
    example: 'Pérez',
  })
  @IsString()
  @IsOptional()
  lastName?: string;
}
