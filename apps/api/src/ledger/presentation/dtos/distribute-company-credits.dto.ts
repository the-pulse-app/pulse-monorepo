import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { LedgerEntryResponseDto } from '@/ledger/presentation/dtos/ledger-response.dto';

export class CompanyCreditDistributionRecipientDto {
  @ApiProperty()
  @IsUUID()
  profileId: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  amount: number;
}

export class DistributeCompanyCreditsDto {
  @ApiProperty({
    type: [CompanyCreditDistributionRecipientDto],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CompanyCreditDistributionRecipientDto)
  recipients: CompanyCreditDistributionRecipientDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  message?: string;
}

export class CompanyCreditDistributionResponseDto {
  @ApiProperty()
  companyId: string;

  @ApiProperty()
  balance: number;

  @ApiProperty({
    type: [LedgerEntryResponseDto],
  })
  entries: LedgerEntryResponseDto[];
}
