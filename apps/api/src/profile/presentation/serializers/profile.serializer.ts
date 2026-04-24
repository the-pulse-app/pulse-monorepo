import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  UserProfile,
  UserProfileType,
  UserProfileStatus,
  DocumentType,
  GenderType,
  ProfileCompletionStatus,
} from '@prisma/client';

export class ProfileSerializer implements Partial<UserProfile> {
  @ApiProperty({
    description: 'The unique identifier of the profile',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  id: string;

  @ApiProperty({
    description: 'The ID of the auth user this profile belongs to',
    example: 'auth0|123456789',
    nullable: true,
  })
  userId: string | null;

  @ApiPropertyOptional({
    type: String,
    description: 'Normalized invite email used before the profile is claimed',
    nullable: true,
  })
  inviteEmail?: string | null;

  @ApiPropertyOptional({
    type: String,
    description: 'Auth user who created the invite profile',
    nullable: true,
  })
  invitedByUserId?: string | null;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    description: 'When the invite profile was claimed',
    nullable: true,
  })
  claimedAt?: Date | null;

  @ApiPropertyOptional({
    type: String,
    description: 'Stable logical ledger ID for Pulse MOVE accounting',
    example: 'b614ba10-f2f0-4d87-9a4c-2071c86c5d0f',
    nullable: true,
  })
  ledgerId?: string | null;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    description: 'When the profile was unassigned from its company',
    nullable: true,
  })
  unassignedAt?: Date | null;

  @ApiProperty({
    enum: UserProfileType,
    description: 'The type of profile',
    example: 'customer',
  })
  type: UserProfileType;

  @ApiProperty({
    enum: UserProfileStatus,
    description: 'The status of the profile',
    example: 'active',
  })
  status: UserProfileStatus;

  @ApiProperty({
    description: 'The name of the profile owner',
    example: 'John Doe',
  })
  name: string;

  @ApiPropertyOptional({
    type: String,
    description: 'First name of the profile owner',
    example: 'John',
    nullable: true,
  })
  firstName?: string | null;

  @ApiPropertyOptional({
    type: String,
    description: 'Last name of the profile owner',
    example: 'Doe',
    nullable: true,
  })
  lastName?: string | null;

  @ApiPropertyOptional({
    type: String,
    description: 'Avatar URL for the profile',
    example: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e',
    nullable: true,
  })
  avatar?: string | null;

  @ApiPropertyOptional({
    enum: DocumentType,
    description: 'Document type for onboarding profiles',
    nullable: true,
  })
  documentType?: DocumentType | null;

  @ApiPropertyOptional({
    type: String,
    description: 'Document number for onboarding profiles',
    example: '40495663',
    nullable: true,
  })
  documentNumber?: string | null;

  @ApiPropertyOptional({
    type: String,
    format: 'date',
    description: 'Birth date in YYYY-MM-DD format',
    example: '1997-12-18',
    nullable: true,
  })
  birthDate?: Date | null;

  @ApiPropertyOptional({
    enum: GenderType,
    description: 'Gender for onboarding profiles',
    nullable: true,
  })
  gender?: GenderType | null;

  @ApiPropertyOptional({
    type: String,
    description: 'Profile contact phone number',
    example: '+5491123456789',
    nullable: true,
  })
  phone?: string | null;

  @ApiPropertyOptional({
    type: String,
    description: 'Emergency contact full name',
    example: 'Jane Doe',
    nullable: true,
  })
  emergencyContactName?: string | null;

  @ApiPropertyOptional({
    type: String,
    description: 'Emergency contact relationship',
    example: 'Hermana',
    nullable: true,
  })
  emergencyContactRelationship?: string | null;

  @ApiPropertyOptional({
    type: String,
    description: 'Emergency contact phone number',
    example: '+5491123456789',
    nullable: true,
  })
  emergencyContactPhone?: string | null;

  @ApiProperty({
    enum: ProfileCompletionStatus,
    description: 'Whether the emergency contact step is pending or completed',
  })
  emergencyContactStatus: ProfileCompletionStatus;

  @ApiProperty({
    enum: ProfileCompletionStatus,
    description: 'Whether the medical certificate step is pending or completed',
  })
  medicalCertificateStatus: ProfileCompletionStatus;

  @ApiPropertyOptional({
    type: String,
    description: 'Stored path for the uploaded medical certificate',
    nullable: true,
  })
  medicalCertificatePath?: string | null;

  @ApiPropertyOptional({
    type: String,
    description: 'Public URL for the uploaded medical certificate',
    nullable: true,
  })
  medicalCertificateUrl?: string | null;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    description: 'When the medical certificate was uploaded',
    nullable: true,
  })
  medicalCertificateUploadedAt?: Date | null;

  @ApiPropertyOptional({
    type: String,
    description: 'Original filename for the uploaded medical certificate',
    nullable: true,
  })
  medicalCertificateOriginalName?: string | null;

  @ApiPropertyOptional({
    type: String,
    description: 'MIME type for the uploaded medical certificate',
    nullable: true,
  })
  medicalCertificateMimeType?: string | null;

  @ApiProperty({
    description: 'When the profile was created',
    example: '2024-03-14T12:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'When the profile was last updated',
    example: '2024-03-14T12:00:00Z',
  })
  updatedAt: Date;
}
