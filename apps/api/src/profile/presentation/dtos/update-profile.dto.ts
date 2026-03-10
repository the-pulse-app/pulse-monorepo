import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  UserProfileType,
  UserProfileStatus,
  DocumentType,
  GenderType,
  ProfileCompletionStatus,
} from '@prisma/client';

export class UpdateProfileDto {
  @ApiProperty({
    enum: ['customer', 'ambassador', 'organizer', 'owner', 'admin'],
    description: 'The type of profile',
    example: 'customer',
    required: false,
  })
  @IsEnum(['customer', 'ambassador', 'organizer', 'owner', 'admin'] as const, {
    message:
      'Type must be either customer, ambassador, organizer, owner, or admin',
  })
  @IsOptional()
  type?: UserProfileType;

  @ApiPropertyOptional({
    description: 'The name of the profile owner',
    example: 'John Doe',
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: 'First name of the profile owner',
    example: 'John',
  })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiPropertyOptional({
    description: 'Last name of the profile owner',
    example: 'Doe',
  })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiPropertyOptional({
    description: 'Avatar URL for the profile (Unsplash placeholder)',
    example: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e',
  })
  @IsString()
  @IsOptional()
  avatar?: string;

  @ApiPropertyOptional({
    enum: DocumentType,
    description: 'Document type for onboarding profiles',
    example: DocumentType.dni,
  })
  @IsEnum(DocumentType)
  @IsOptional()
  documentType?: DocumentType;

  @ApiPropertyOptional({
    description: 'Document number for onboarding profiles',
    example: '40495663',
  })
  @IsString()
  @IsOptional()
  documentNumber?: string;

  @ApiPropertyOptional({
    description: 'Birth date in YYYY-MM-DD format',
    example: '1997-12-18',
  })
  @IsDateString()
  @IsOptional()
  birthDate?: string;

  @ApiPropertyOptional({
    enum: GenderType,
    description: 'Gender for onboarding profiles',
    example: GenderType.male,
  })
  @IsEnum(GenderType)
  @IsOptional()
  gender?: GenderType;

  @ApiPropertyOptional({
    description: 'Emergency contact full name',
    example: 'Jane Doe',
  })
  @IsString()
  @IsOptional()
  emergencyContactName?: string;

  @ApiPropertyOptional({
    description: 'Emergency contact relationship',
    example: 'Hermana',
  })
  @IsString()
  @IsOptional()
  emergencyContactRelationship?: string;

  @ApiPropertyOptional({
    description: 'Emergency contact phone number',
    example: '+5491123456789',
  })
  @IsString()
  @IsOptional()
  emergencyContactPhone?: string;

  @ApiPropertyOptional({
    enum: ProfileCompletionStatus,
    description: 'Whether the emergency contact step is pending or completed',
    example: ProfileCompletionStatus.pending,
  })
  @IsEnum(ProfileCompletionStatus)
  @IsOptional()
  emergencyContactStatus?: ProfileCompletionStatus;

  @ApiPropertyOptional({
    enum: ProfileCompletionStatus,
    description: 'Whether the medical certificate step is pending or completed',
    example: ProfileCompletionStatus.pending,
  })
  @IsEnum(ProfileCompletionStatus)
  @IsOptional()
  medicalCertificateStatus?: ProfileCompletionStatus;

  @ApiPropertyOptional({
    description: 'Stored path for the uploaded medical certificate',
    example: 'profile-medical-certificates/123/certificate.pdf',
  })
  @IsString()
  @IsOptional()
  medicalCertificatePath?: string;

  @ApiPropertyOptional({
    description: 'Public URL for the uploaded medical certificate',
    example: 'https://example.com/certificate.pdf',
  })
  @IsString()
  @IsOptional()
  medicalCertificateUrl?: string;

  @ApiPropertyOptional({
    description: 'When the medical certificate was uploaded',
    example: '2026-03-06T12:00:00.000Z',
  })
  @IsDateString()
  @IsOptional()
  medicalCertificateUploadedAt?: string;

  @ApiPropertyOptional({
    description: 'Original filename for the uploaded medical certificate',
    example: 'certificado-medico.pdf',
  })
  @IsString()
  @IsOptional()
  medicalCertificateOriginalName?: string;

  @ApiPropertyOptional({
    description: 'MIME type for the uploaded medical certificate',
    example: 'application/pdf',
  })
  @IsString()
  @IsOptional()
  medicalCertificateMimeType?: string;

  @ApiProperty({
    enum: ['active', 'inactive', 'pending', 'suspended'],
    description: 'The status of the profile',
    example: 'active',
    required: false,
  })
  @IsEnum(['active', 'inactive', 'pending', 'suspended'] as const, {
    message: 'Status must be either active, inactive, pending, or suspended',
  })
  @IsOptional()
  status?: UserProfileStatus;
}
