import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class LocationDto {
  @ApiProperty({
    description: 'Location name',
    example: 'Central Park',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string | null;

  @ApiProperty({
    description: 'Location address',
    example: 'Central Park, New York, NY 10024, USA',
  })
  @IsString()
  @IsNotEmpty({ message: 'La dirección es obligatoria' })
  address: string;

  @ApiProperty({
    description: 'Latitude coordinate',
    example: 40.785091,
  })
  @IsNumber({}, { message: 'La latitud tiene que ser un número' })
  latitude: number;

  @ApiProperty({
    description: 'Longitude coordinate',
    example: -73.968285,
  })
  @IsNumber({}, { message: 'La longitud tiene que ser un número' })
  longitude: number;
}

export class LocationResponseDto extends LocationDto {
  @ApiProperty({
    description: 'Location ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Creation date',
    example: '2024-06-15T10:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2024-06-15T10:00:00.000Z',
  })
  updatedAt: Date;
}
