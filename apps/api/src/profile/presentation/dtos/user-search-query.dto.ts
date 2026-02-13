import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';
import { UserProfileType } from '@prisma/client';

export class UserSearchQueryDto {
  @IsString()
  @MinLength(3, { message: 'email must be at least 3 characters' })
  email!: string;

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

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEnum(UserProfileType, {
    message: 'userType must be one of: customer, ambassador, organizer, collaborator, admin',
  })
  userType?: UserProfileType;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEnum(UserProfileType, {
    message: 'role must be one of: customer, ambassador, organizer, collaborator, admin',
  })
  role?: UserProfileType;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() === 'true' : value,
  )
  @IsBoolean()
  onlyAmbassadors?: boolean;
}
