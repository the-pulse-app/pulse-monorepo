import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsBoolean,
  IsOptional,
  IsUUID,
  IsEnum,
  ValidateNested,
  IsArray,
  ArrayMaxSize,
  IsUrl,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ActivityStatus } from '@prisma/client';
import { LocationDto, LocationResponseDto } from './location.dto';
import { ActivityDuration } from '@/activity/domain/types/activity-duration.type';

export class CreateActivityRequestDto {
  @ApiProperty({
    description: 'Organizer ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsOptional({ message: 'El ID del organizador es obligatorio' })
  @IsUUID(4, { message: 'El ID del organizador tiene que ser un UUID válido' })
  organizerId?: string;

  @ApiProperty({
    description: 'Category ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty({ message: 'El ID de la categoría es obligatorio' })
  @IsUUID(4, { message: 'El ID de la categoría tiene que ser un UUID válido' })
  categoryId: string;

  @ApiProperty({
    description: 'Activity Type ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsString()
  @IsOptional()
  @IsUUID(4, {
    message: 'El ID del tipo de actividad tiene que ser un UUID válido',
  })
  activityTypeId?: string;

  @ApiProperty({
    description: 'Activity title',
    example: 'Maratón de Buenos Aires 2024',
  })
  @IsString()
  @IsNotEmpty({ message: 'El título es obligatorio' })
  title: string;

  @ApiProperty({
    description: 'Activity date',
    example: '2024-06-15T10:00:00.000Z',
  })
  @IsDateString(
    {},
    { message: 'La fecha de la actividad tiene que ser una fecha ISO válida' },
  )
  @IsNotEmpty({ message: 'La fecha de la actividad es obligatoria' })
  date: Date;

  @ApiProperty({
    description: 'Activity description',
    example: 'Join us for an amazing outdoor adventure!',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Activity banner image URL',
    example: 'https://example.com/activity-banner.jpg',
    required: false,
  })
  @IsString()
  @IsOptional()
  banner?: string;

  @ApiProperty({
    description: 'Activity gallery image URLs (max 8)',
    type: String,
    example: [
      'https://example.com/activity-image-1.jpg',
      'https://example.com/activity-image-2.jpg',
    ],
    required: false,
    isArray: true,
    maxItems: 8,
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8, { message: 'Como máximo podés enviar 8 imágenes' })
  @IsUrl(
    {},
    { each: true, message: 'Cada imagen tiene que ser una URL válida' },
  )
  images?: string[];

  @ApiProperty({
    description: 'Activity location',
    type: LocationDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => LocationDto)
  @IsOptional()
  location?: LocationDto;

  @ApiProperty({
    description: 'Location name for display in the app',
    example: 'Parque Central',
    required: false,
  })
  @IsString()
  @IsOptional()
  locationName?: string;

  @ApiProperty({
    description: 'Activity start date and time',
    example: '2024-06-15T10:00:00.000Z',
  })
  @IsDateString(
    {},
    { message: 'La fecha de inicio tiene que ser una fecha ISO válida' },
  )
  @IsNotEmpty({ message: 'La fecha de inicio es obligatoria' })
  startDate: Date;

  @ApiProperty({
    description: 'Activity end date and time',
    example: '2024-06-15T18:00:00.000Z',
  })
  @IsDateString(
    {},
    { message: 'La fecha de fin tiene que ser una fecha ISO válida' },
  )
  @IsNotEmpty({ message: 'La fecha de fin es obligatoria' })
  endDate: Date;

  @ApiProperty({
    description: 'Whether the activity requires documentation',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  requiresDocumentation?: boolean;

  @ApiProperty({
    description: 'Required items for the activity',
    type: String,
    isArray: true,
    example: ['Passport', 'Medical certificate', 'Sports shoes'],
    required: false,
  })
  @IsOptional()
  requiredItems?: string[];

  @ApiProperty({
    description: 'Items included in the activity',
    type: String,
    isArray: true,
    example: ['Transportation', 'Meals', 'Equipment rental'],
    required: false,
  })
  @IsOptional()
  includedItems?: string[];

  @ApiProperty({
    description: 'Activity status',
    example: 'draft',
    enum: ['draft', 'paused', 'cancelled', 'active'],
  })
  @IsEnum(ActivityStatus, {
    message:
      'El estado tiene que ser uno de estos valores: draft, paused, cancelled, active',
  })
  @IsNotEmpty({ message: 'El estado es obligatorio' })
  status: ActivityStatus;

  @ApiProperty({
    description: 'Activity badge',
    example: 'featured',
    required: false,
  })
  @IsString()
  @IsOptional()
  badge?: string;

  @ApiProperty({
    description: 'Whether the activity is highlighted',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  highlighted?: boolean;

  @ApiProperty({
    description: 'Whether the activity is hidden from public discovery lists',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isHidden?: boolean;
}

export class CreateActivityResponseDto {
  @ApiProperty({ description: 'Success message' })
  message: string;

  @ApiProperty({
    description: 'Created activity data',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      organizerId: '123e4567-e89b-12d3-a456-426614174000',
      categoryId: '123e4567-e89b-12d3-a456-426614174000',
      date: '2024-06-15T10:00:00.000Z',
      description: 'Join us for an amazing outdoor adventure!',
      banner: 'https://example.com/activity-banner.jpg',
      location: 'Central Park, New York',
      startDate: '2024-06-15T10:00:00.000Z',
      endDate: '2024-06-15T18:00:00.000Z',
      duration: { value: 8, unit: 'hours' },
      requiresDocumentation: false,
      status: 'draft',
      badge: 'featured',
      isHidden: false,
      createdAt: '2023-12-01T10:00:00.000Z',
      updatedAt: '2023-12-01T10:00:00.000Z',
    },
  })
  activity: {
    id: string;
    organizerId: string;
    categoryId: string;
    date: Date;
    description: string | null;
    banner: string | null;
    images: string[];
    location: LocationResponseDto | null;
    startDate: Date;
    endDate: Date;
    duration: ActivityDuration | null;
    requiresDocumentation: boolean;
    status: string;
    badge: string | null;
    isHidden: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
}
