import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { OrganizationDomainService } from '../../domain/services/organization.domain-service';
import { OrganizationRepositoryInterface } from '../../domain/interfaces/organization.repository-interface';
import { UpdateOrganizationDto } from '../../presentation/dtos/update-organization.dto';
import { UpdateOrganizationResponse } from '../types/organization.types';

@Injectable()
export class UpdateOrganizationUseCase {
  constructor(
    private readonly organizationDomainService: OrganizationDomainService,
    private readonly organizationRepository: OrganizationRepositoryInterface,
  ) {}

  async execute(
    id: string,
    ownerId: string,
    updateOrganizationDto: UpdateOrganizationDto,
  ): Promise<UpdateOrganizationResponse> {
    const organization = await this.organizationRepository.findById(id);
    if (!organization) {
      throw new HttpException('Organization not found', HttpStatus.NOT_FOUND);
    }

    // Verify ownership
    if (organization.ownerId !== ownerId) {
      throw new HttpException(
        'You can only update your own organization',
        HttpStatus.FORBIDDEN,
      );
    }

    // Validate organization update using domain service
    const { canUpdate, reason } =
      this.organizationDomainService.validateOrganizationUpdate(
        organization,
        updateOrganizationDto,
      );

    if (!canUpdate) {
      throw new HttpException(
        reason || 'Organization cannot be updated',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validate social links if provided
    if (updateOrganizationDto.socialLinks) {
      const { isValid, reason: socialReason } =
        this.organizationDomainService.validateSocialLinks(
          updateOrganizationDto.socialLinks,
        );
      if (!isValid) {
        throw new HttpException(
          socialReason || 'Invalid social links',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    // Check if name is being changed and if it conflicts with existing organization
    if (
      updateOrganizationDto.name &&
      updateOrganizationDto.name !== organization.name
    ) {
      const existingOrganization = await this.organizationRepository.findByName(
        updateOrganizationDto.name,
      );
      if (existingOrganization && existingOrganization.id !== id) {
        throw new HttpException(
          'An organization with this name already exists',
          HttpStatus.CONFLICT,
        );
      }
    }

    const sanitizedUpdateDto = {
      ...updateOrganizationDto,
      bankTransferInstructionsMarkdown:
        updateOrganizationDto.bankTransferInstructionsMarkdown === undefined
          ? undefined
          : this.organizationDomainService.normalizeMarkdown(
              updateOrganizationDto.bankTransferInstructionsMarkdown,
            ),
    };

    // Update organization
    const updatedOrganization = await this.organizationRepository.update(
      id,
      sanitizedUpdateDto,
    );

    return {
      message: 'Organization updated successfully',
      organization: updatedOrganization,
    };
  }
}
