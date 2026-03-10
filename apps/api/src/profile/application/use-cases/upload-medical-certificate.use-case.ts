import { Injectable, NotFoundException } from '@nestjs/common';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';
import { UploadsService } from '@/uploads/uploads.service';
import { ProfileCompletionStatus, UserProfile } from '@prisma/client';

interface UploadMedicalCertificateParams {
  profileId: string;
  file: Express.Multer.File;
}

@Injectable()
export class UploadMedicalCertificateUseCase {
  constructor(
    private readonly profileRepository: ProfileRepositoryInterface,
    private readonly uploadsService: UploadsService,
  ) {}

  async execute(
    params: UploadMedicalCertificateParams,
  ): Promise<{ message: string; profile: UserProfile }> {
    const profile = await this.profileRepository.findById(params.profileId);

    if (!profile) {
      throw new NotFoundException(
        `Profile with ID ${params.profileId} not found`,
      );
    }

    const uploadResult = await this.uploadsService.uploadPrivateDocument({
      buffer: params.file.buffer,
      mime: params.file.mimetype,
      filename: params.file.originalname || 'medical-certificate',
      pathPrefix: `profile-medical-certificates/${profile.id}`,
    });

    const updatedProfile = await this.profileRepository.update(profile.id, {
      medicalCertificateStatus: ProfileCompletionStatus.completed,
      medicalCertificatePath: uploadResult.path,
      medicalCertificateUrl: null,
      medicalCertificateUploadedAt: new Date(),
      medicalCertificateOriginalName:
        params.file.originalname || 'medical-certificate',
      medicalCertificateMimeType: params.file.mimetype,
      updatedAt: new Date(),
    });

    return {
      message: 'Medical certificate uploaded successfully',
      profile: updatedProfile,
    };
  }
}
