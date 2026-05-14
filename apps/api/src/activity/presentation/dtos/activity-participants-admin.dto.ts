import { ApiProperty } from '@nestjs/swagger';
import {
  DocumentType,
  GenderType,
  ProfileCompletionStatus,
} from '@prisma/client';

export class ActivityParticipantSummaryDto {
  @ApiProperty({
    description: 'User profile ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User name',
    example: 'John Doe',
    nullable: true,
  })
  name: string | null;

  @ApiProperty({
    description: 'User avatar URL',
    example: 'https://example.com/avatar.jpg',
    nullable: true,
  })
  avatar: string | null;

  @ApiProperty({
    description: 'User email',
    example: 'john@example.com',
    nullable: true,
  })
  email: string | null;

  @ApiProperty({ description: 'First name', nullable: true })
  firstName: string | null;

  @ApiProperty({ description: 'Last name', nullable: true })
  lastName: string | null;

  @ApiProperty({ description: 'Phone number', nullable: true })
  phone: string | null;

  @ApiProperty({ enum: DocumentType, nullable: true })
  documentType: DocumentType | null;

  @ApiProperty({ description: 'Document number', nullable: true })
  documentNumber: string | null;

  @ApiProperty({ description: 'Legacy DNI value', nullable: true })
  dni: string | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  birthDate: Date | null;

  @ApiProperty({ enum: GenderType, nullable: true })
  gender: GenderType | null;

  @ApiProperty({ description: 'Emergency contact name', nullable: true })
  emergencyContactName: string | null;

  @ApiProperty({
    description: 'Emergency contact relationship',
    nullable: true,
  })
  emergencyContactRelationship: string | null;

  @ApiProperty({ description: 'Emergency contact phone', nullable: true })
  emergencyContactPhone: string | null;

  @ApiProperty({ enum: ProfileCompletionStatus, nullable: true })
  emergencyContactStatus: ProfileCompletionStatus | null;

  @ApiProperty({ enum: ProfileCompletionStatus, nullable: true })
  medicalCertificateStatus: ProfileCompletionStatus | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  medicalCertificateUploadedAt: Date | null;

  @ApiProperty({
    description: 'Number of approved orders for the activity',
    example: 3,
  })
  orderCount: number;

  @ApiProperty({
    description: 'Total spent in approved orders (cents)',
    example: 25000,
  })
  totalSpent: number;

  @ApiProperty({
    description: 'Most recent approved order date',
    example: '2024-01-15T10:00:00.000Z',
    nullable: true,
  })
  lastOrderDate: Date | null;
}

export class ActivityParticipantsAdminResponseDto {
  @ApiProperty({
    description: 'Activity ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  activityId: string;

  @ApiProperty({
    description: 'Total number of unique participants',
    example: 20,
  })
  totalParticipants: number;

  @ApiProperty({
    description: 'List of participant summaries',
    type: [ActivityParticipantSummaryDto],
  })
  participants: ActivityParticipantSummaryDto[];
}
