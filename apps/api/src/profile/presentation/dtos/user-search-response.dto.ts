import { ApiProperty } from '@nestjs/swagger';

export class UserSearchResponseDto {
  @ApiProperty({ example: '0b6c7ee3-f3f2-464f-95b4-105d455412d8' })
  profileId: string;

  @ApiProperty({ example: 'a86f1651-e847-48d6-b8b8-c69cfdaa8ef3' })
  userId: string;

  @ApiProperty({ example: 'user@email.com' })
  email: string;

  @ApiProperty({ example: 'Lorenzo Thomas Guido', nullable: true })
  name: string | null;

  @ApiProperty({
    example:
      'https://your-project.supabase.co/storage/v1/object/public/avatars/user-avatar.jpg',
    nullable: true,
  })
  avatar: string | null;
}
