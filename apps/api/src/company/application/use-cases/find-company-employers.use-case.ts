import { Injectable, NotFoundException } from '@nestjs/common';
import { CompanyRepositoryInterface } from '@/company/domain/interfaces/company.repository-interface';
import { UserSearchResponseDto } from '@/profile/presentation/dtos/user-search-response.dto';

@Injectable()
export class FindCompanyEmployersUseCase {
  constructor(private readonly companyRepository: CompanyRepositoryInterface) {}

  async execute(companyId: string): Promise<UserSearchResponseDto[]> {
    const company = await this.companyRepository.findById(companyId);

    if (!company) {
      throw new NotFoundException('No encontramos la empresa');
    }

    const profiles =
      await this.companyRepository.findEmployerProfiles(companyId);

    return profiles.map((profile: any) => ({
      profileId: profile.id,
      userId: profile.userId,
      email: profile.user?.email ?? '',
      name: profile.name,
      avatar: profile.avatar,
      type: profile.type,
      companyId: profile.companyId,
      unassignedAt: profile.unassignedAt ?? null,
    }));
  }
}
