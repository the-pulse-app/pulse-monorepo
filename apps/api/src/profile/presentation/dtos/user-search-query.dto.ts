import { Type } from 'class-transformer';
import { UserProfileType } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class UserSearchQueryDto {
  @IsOptional()
  @IsEnum(UserProfileType)
  type?: UserProfileType;

  @IsOptional()
  @IsUUID()
  excludeCompanyId?: string;

  @IsOptional()
  @IsString()
  @MinLength(2, {
    message: 'La búsqueda tiene que tener al menos 2 caracteres',
  })
  query?: string;

  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'El email tiene que tener al menos 2 caracteres' })
  email?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;
}
