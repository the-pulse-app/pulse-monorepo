import { PartialType } from '@nestjs/swagger';
import { CreateCompanyDto } from '@/company/presentation/dtos/create-company.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { UserProfileStatus } from '@prisma/client';

export class UpdateCompanyDto extends PartialType(CreateCompanyDto) {
  @ApiPropertyOptional({ enum: UserProfileStatus })
  @IsEnum(UserProfileStatus)
  @IsOptional()
  status?: UserProfileStatus;
}
