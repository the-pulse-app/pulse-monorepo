import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Company, UserProfileStatus } from '@prisma/client';

export class CompanySerializer implements Partial<Company> {
  @ApiProperty()
  id: string;

  @ApiProperty()
  ledgerId: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  legalName?: string | null;

  @ApiPropertyOptional()
  taxId?: string | null;

  @ApiPropertyOptional()
  industry?: string | null;

  @ApiPropertyOptional()
  employeeCount?: number | null;

  @ApiProperty({ enum: UserProfileStatus })
  status: UserProfileStatus;

  @ApiProperty()
  creditExpirationDaysDefault: number;

  @ApiProperty()
  lowBalanceThresholdPercent: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
