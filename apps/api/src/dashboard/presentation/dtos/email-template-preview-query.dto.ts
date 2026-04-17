import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class EmailTemplatePreviewQueryDto {
  @ApiPropertyOptional({
    description: 'Optional preview scenario id',
    example: 'credits',
  })
  @IsOptional()
  @IsString()
  scenarioId?: string;
}
