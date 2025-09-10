import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { OrganizationDomainService } from '../../domain/services/organization.domain-service';
import { OrganizationRepositoryInterface } from '../../domain/interfaces/organization.repository-interface';
import { CreateOrganizationDto } from '../../presentation/dtos/create-organization.dto';
import { CreateOrganizationResponse } from '../types/organization.types';

@Injectable()
export class CreateOrganizationUseCase {
  constructor(
    private readonly organizationDomainService: OrganizationDomainService,
    private readonly organizationRepository: OrganizationRepositoryInterface,
  ) {}

  async execute(
    ownerId: string,
    createOrganizationDto: CreateOrganizationDto,
  ): Promise<CreateOrganizationResponse> {
    const {
      name,
      avatar,
      phone,
      contactEmail,
      website,
      address,
      description,
      socialLinks,
    } = createOrganizationDto;

    // Check if organization with same name exists
    const existingOrganization =
      await this.organizationRepository.findByName(name);

    // Check if owner already has an organization
    const existingOwnerOrganization =
      await this.organizationRepository.findByOwnerId(ownerId);
    if (existingOwnerOrganization) {
      throw new HttpException(
        'User already owns an organization',
        HttpStatus.CONFLICT,
      );
    }

    // Validate organization creation using domain service
    const { canCreate, reason } =
      this.organizationDomainService.validateOrganizationCreation(
        existingOrganization,
        ownerId,
      );

    if (!canCreate) {
      throw new HttpException(
        reason || 'Organization cannot be created',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validate social links if provided
    if (socialLinks) {
      const { isValid, reason: socialReason } =
        this.organizationDomainService.validateSocialLinks(socialLinks);
      if (!isValid) {
        throw new HttpException(
          socialReason || 'Invalid social links',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    console.log('Saving organization...');
    console.log({
      name,
      avatar,
      phone,
      contactEmail,
      website,
      address,
      description,
      socialLinks: socialLinks || {},
      owner: { connect: { id: ownerId } },
    });
    // Save organization
    const savedOrganization = await this.organizationRepository.save({
      name,
      avatar,
      phone,
      contactEmail,
      website,
      address,
      description,
      socialLinks: socialLinks || {},
      owner: { connect: { id: ownerId } },
    });

    return {
      message: 'Organization created successfully',
      organization: savedOrganization,
    };
  }
}
