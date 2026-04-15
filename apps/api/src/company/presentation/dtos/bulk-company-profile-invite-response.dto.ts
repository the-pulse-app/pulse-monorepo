import { ApiProperty } from '@nestjs/swagger';

export class BulkCompanyProfileInviteRowResultDto {
  @ApiProperty({ example: 'persona@empresa.com' })
  email: string;

  @ApiProperty({ example: 'created' })
  outcome: 'created' | 'existing' | 'failed';

  @ApiProperty({
    example: '0b6c7ee3-f3f2-464f-95b4-105d455412d8',
    nullable: true,
  })
  profileId: string | null;

  @ApiProperty({ example: 'Invitación enviada', nullable: true })
  message: string | null;
}

export class BulkCompanyProfileInviteResponseDto {
  @ApiProperty({
    type: BulkCompanyProfileInviteRowResultDto,
    isArray: true,
  })
  results: BulkCompanyProfileInviteRowResultDto[];
}
