import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateAmbassadorCodeRequestDto {
  @ApiProperty({
    description: 'Whether the code is active',
    required: false,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAmbassadorCodeResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Ambassador code updated successfully',
  })
  message: string;
}
