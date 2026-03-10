import { ApiProperty } from '@nestjs/swagger';
import { ProfileSerializer } from '@/profile/presentation/serializers/profile.serializer';

export class ProfileMedicalCertificateUploadResponseDto {
  @ApiProperty({
    description: 'Upload result message',
    example: 'Medical certificate uploaded successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Updated profile after certificate upload',
    type: ProfileSerializer,
  })
  profile: ProfileSerializer;
}
