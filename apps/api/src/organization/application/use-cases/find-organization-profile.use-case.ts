import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrganizationRepositoryInterface } from '@/organization/domain/interfaces/organization.repository-interface';
import { ReviewRepositoryInterface } from '@/reviews/domain/interfaces/review-repository.interface';
import { OrganizationProfileResponseDto } from '@/organization/presentation/dtos/organization-profile-response.dto';

@Injectable()
export class FindOrganizationProfileUseCase {
  constructor(
    private readonly organizationRepository: OrganizationRepositoryInterface,
    private readonly reviewRepository: ReviewRepositoryInterface,
  ) {}

  async execute(id: string): Promise<OrganizationProfileResponseDto> {
    const organization =
      await this.organizationRepository.findByIdWithCategory(id);

    if (!organization) {
      throw new HttpException(
        'No encontramos la organización',
        HttpStatus.NOT_FOUND,
      );
    }

    const aggregations = await this.reviewRepository.getAggregationsByOrganizer(
      {
        organizerId: organization.id,
      },
    );

    return {
      id: organization.id,
      name: organization.name,
      ownerId: organization.ownerId,
      avatar: organization.avatar ?? null,
      address: organization.address ?? null,
      description: organization.description ?? null,
      socialLinks:
        (organization.socialLinks as Record<string, string> | null) ?? null,
      favoriteCategory: organization.favoriteCategory
        ? {
            id: organization.favoriteCategory.id,
            name: organization.favoriteCategory.name,
          }
        : null,
      rating: {
        average: aggregations.averageRating,
        count: aggregations.reviewsCount,
      },
    };
  }
}
