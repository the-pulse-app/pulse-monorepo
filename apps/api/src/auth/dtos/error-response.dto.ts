import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({
    description: 'Error message',
    type: 'string',
    example: 'Failed to get user',
  })
  message: string;

  @ApiProperty({
    description: 'Error type',
    type: 'string',
    example: 'Internal Server Error',
  })
  error: string;

  @ApiProperty({
    description: 'HTTP status code',
    type: 'number',
    example: 500,
  })
  statusCode: number;
}



