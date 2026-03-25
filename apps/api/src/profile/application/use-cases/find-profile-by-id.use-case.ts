import { Injectable, NotFoundException } from '@nestjs/common';
import { ProfileRepositoryInterface } from '@/profile/domain/interfaces/profile.repository-interface';

@Injectable()
export class FindProfileByIdUseCase {
  constructor(private readonly profileRepository: ProfileRepositoryInterface) {}

  async execute(profileId: string) {
    const profile = await this.profileRepository.findById(profileId);

    if (!profile) {
      throw new NotFoundException(
        `No encontramos el perfil con ID ${profileId}`,
      );
    }

    return profile;
  }
}
