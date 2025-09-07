import { ApiProperty } from '@nestjs/swagger';
import { UserType } from '@prisma/client';

export class UserResponseDto {
  @ApiProperty({ description: 'User ID' })
  id: string;

  @ApiProperty({ description: 'User type', enum: UserType })
  userType: UserType;

  @ApiProperty({ description: 'Auth information', required: false })
  auth?: string | null;

  @ApiProperty({ description: 'Session management info', required: false })
  sessionManagement?: string | null;

  @ApiProperty({ description: 'User permissions', required: false })
  permissions?: string | null;

  @ApiProperty({ description: 'Google ID', required: false })
  googleId?: string | null;

  @ApiProperty({ description: 'Apple ID', required: false })
  appleId?: string | null;

  @ApiProperty({ description: 'Creation date' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt: Date;
}
